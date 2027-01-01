# -*- coding: utf-8 -*-
# File: kdt_cophieu.py
# Nghiệp vụ và route riêng kênh đầu tư Cổ phiếu của Sổ Đầu Tư.
# Các route /sodautu/... vẫn giữ nguyên URL/endpoint: route báo cáo lỗ lãi
# và bảng giá được đăng ký vào blueprint chung qua dang_ky_route();
# route /api/data, /api/records dùng chung vẫn nằm ở sodautu.py.
# Module này giữ phần riêng của Cổ phiếu:
#   - Danh sách hành động, phí mặc định, mô tả/hiệu suất giao dịch
#   - Kiểm tra số lượng cổ phiếu đang nắm giữ và số dư kênh Cổ phiếu
#   - Đồng bộ Rút tiền Cổ phiếu sang Nguồn tiền (tạo/cập nhật/xóa)
#   - Đọc/ghi bảng giá stock_market_prices, gọi nguồn giá ngoài, báo cáo lỗ lãi
# Dữ liệu: Supabase — investment_transactions, stock_market_prices,
#          cash_flow_transactions.

from __future__ import annotations

import datetime as dt
import uuid

from flask import jsonify, render_template, request

import phanquyen
import price_source

BANG = "investment_transactions"
BANG_GIA = "stock_market_prices"
BANG_DONG_TIEN = "cash_flow_transactions"

KENH = "Cổ phiếu"
HANH_DONG = ["Mua", "Bán", "Cổ tức", "Rút tiền"]
PHI_MAC_DINH = {"Mua": 0.15, "Bán": 0.25}
PHI_MAC_DINH_KHAC = 0.50

NGUON_GOC_TU_CO_PHIEU = "Từ Cổ Phiếu"

KhongLayDuocGia = price_source.KhongLayDuocGia


# --------------------------------------------------------------------------
# Định dạng số / chuỗi
# --------------------------------------------------------------------------
def _tien(x) -> str:
    return f"{float(x):,.0f}".replace(",", ".")


def _phan_tram(x) -> str:
    return f"{float(x):.2f}".rstrip("0").rstrip(".").replace(".", ",")


def _gop(*phan) -> str:
    return " · ".join(str(p).strip() for p in phan if p not in (None, "", "None"))


def _so(v):
    if v in (None, ""):
        return None
    try:
        return float(v)
    except (TypeError, ValueError):
        return None


# --------------------------------------------------------------------------
# Nhận diện / chuẩn hoá giao dịch Cổ phiếu
# --------------------------------------------------------------------------
def la_rut_tien_co_phieu(row: dict | None) -> bool:
    if not row:
        return False
    return (
        (row.get("category") or "").strip() == KENH
        and (row.get("action") or "").strip() == "Rút tiền"
    )


def chuan_hoa_doc(row: dict) -> dict:
    """Chuẩn hoá dữ liệu đọc từ DB cho riêng kênh Cổ phiếu."""
    ket_qua = dict(row)
    if (ket_qua.get("category") or "").strip() == KENH:
        # Cổ phiếu: "Nhận lãi" chính là cổ tức -> hiển thị thành hành động "Cổ tức".
        if (ket_qua.get("action") or "").strip() == "Nhận lãi":
            ket_qua["action"] = "Cổ tức"
            mo_ta = ket_qua.get("detail_summary") or ""
            if mo_ta.startswith("Nhận lãi"):
                ket_qua["detail_summary"] = "Cổ tức tiền mặt" + mo_ta[len("Nhận lãi"):]
    return ket_qua


def tao_mo_ta(row: dict) -> str | None:
    """Mô tả giao dịch Cổ phiếu; trả None nếu không phải kênh Cổ phiếu."""
    if (row.get("category") or "").strip() != KENH:
        return None
    act = (row.get("action") or "").strip()

    if act == "Rút tiền":
        return _gop(f"Rút tiền {_tien(row['total_amount'] or 0)} ₫", NGUON_GOC_TU_CO_PHIEU)

    if act in ("Mua", "Bán"):
        return _gop(
            f"{act} {_tien(row['quantity'] or 0)} CP",
            f"giá {_tien(row['unit_price'] or 0)} ₫",
            f"phí {_phan_tram(row['fee_pct'] or 0)}% ({_tien(row['fee_amount'] or 0)} ₫)",
        )

    if act in ("Nhận lãi", "Cổ tức"):
        so_luong = _so(row.get("quantity")) or 0
        if so_luong > 0 and not (_so(row.get("total_amount")) or 0):
            return _gop(f"Cổ tức cổ phiếu {_tien(so_luong)} CP")
        return _gop("Cổ tức tiền mặt", f"{_tien(row['total_amount'] or 0)} ₫")

    return _gop(act, row.get("asset"))


def tao_hieu_suat(row: dict) -> str | None:
    """Hiệu suất hiển thị cho giao dịch Cổ phiếu; trả None nếu không phù hợp."""
    if (row.get("category") or "").strip() != KENH:
        return None
    act = (row.get("action") or "").strip()
    if act not in ("Mua", "Bán"):
        return None
    gia = row.get("unit_price") or 0
    gia_von = row.get("ref_price") or 0
    if gia > 0 and gia_von > 0:
        pct = (gia_von - gia) / gia * 100
        return f"{pct:+.1f}%".replace(".", ",")
    return None


def chuan_bi_ghi(
    row: dict,
    d: dict,
    supabase,
    *,
    co_use_cash_flag: bool,
    doc_so_du_kenh,
    ma_loai_tru: str = "",
) -> dict:
    """Điền các trường nghiệp vụ Cổ phiếu vào `row` đã chuẩn hoá chung."""
    act = (d.get("action") or "").strip()

    if act in ("Mua", "Bán"):
        qty = _so(d.get("quantity")) or 0
        gia = _so(d.get("unit_price")) or 0
        if qty <= 0 or gia <= 0:
            raise ValueError("Số lượng và giá phải lớn hơn 0.")

        phi = _so(d.get("fee_pct"))
        if phi is None:
            phi = PHI_MAC_DINH.get(act, PHI_MAC_DINH_KHAC)

        phi_tien = round(qty * gia * phi / 100)
        if act == "Mua":
            tong = round(qty * gia + phi_tien)
        else:
            tong = max(0, round(qty * gia - phi_tien))

        row.update(
            quantity=qty,
            unit_price=gia,
            fee_pct=phi,
            fee_amount=phi_tien,
            ref_price=_so(d.get("ref_price")),
            total_amount=tong,
        )
        return row

    if act == "Rút tiền":
        tong = _so(d.get("total_amount")) or 0
        if tong <= 0:
            raise ValueError("Số tiền rút phải lớn hơn 0.")
        so_du_kenh = doc_so_du_kenh(ma_loai_tru).get(KENH, 0.0)
        if tong > so_du_kenh:
            raise ValueError(
                f"Số tiền rút vượt số tiền mặt còn lại của kênh Cổ phiếu "
                f"{_tien(so_du_kenh)} ₫."
            )
        row.update(
            total_amount=round(tong, 2),
            cash_source=NGUON_GOC_TU_CO_PHIEU,
            cash_purpose="Nạp vào Nguồn tiền",
        )
        if co_use_cash_flag:
            row["use_cash"] = False
        return row

    if act == "Cổ tức":
        # Cổ tức tiền mặt (total_amount) hoặc cổ tức bằng cổ phiếu (quantity).
        qty = _so(d.get("quantity")) or 0
        tong = _so(d.get("total_amount")) or 0
        if qty <= 0 and tong <= 0:
            raise ValueError("Nhập số tiền cổ tức hoặc số lượng cổ phiếu được nhận.")
        if tong > 0:
            row["total_amount"] = tong
        else:
            row.update(quantity=qty, total_amount=0.0)
        return row

    row["total_amount"] = _so(d.get("total_amount")) or 0
    return row


def kiem_tra_ton_co_phieu(supabase, row: dict, ma_loai_tru: str = "") -> None:
    """Chặn bán vượt quá số cổ phiếu đang nắm giữ của mã."""
    ma = (row.get("asset") or "").strip().upper()
    so_ban_moi = _so(row.get("quantity")) or 0
    ma_ngoai_le = ma_loai_tru

    try:
        q = phanquyen.loc_chu(
            supabase.table(BANG).select(
                "id,category,asset,action,quantity,total_amount"
            ),
            BANG,
        )
        records = q.execute().data or []
    except Exception as e:
        raise ValueError("Không thể kiểm tra số lượng cổ phiếu đang nắm giữ.") from e

    mua_va_co_tuc = 0.0
    da_ban = 0.0
    for r in records:
        if (r.get("category") or "").strip() != KENH:
            continue
        if str(r.get("asset") or "").strip().upper() != ma:
            continue
        if ma_ngoai_le and str(r.get("id") or "") == ma_ngoai_le:
            continue

        action = (r.get("action") or "").strip()
        quantity = _so(r.get("quantity")) or 0
        total_amount = _so(r.get("total_amount")) or 0
        if action == "Mua":
            mua_va_co_tuc += quantity
        elif action in ("Cổ tức", "Nhận lãi") and quantity > 0 and total_amount == 0:
            mua_va_co_tuc += quantity
        elif action == "Bán":
            da_ban += quantity

    dang_nam_giu = max(0.0, mua_va_co_tuc - da_ban)
    if so_ban_moi > dang_nam_giu:
        raise ValueError(
            f"Số lượng bán {_tien(so_ban_moi)} CP vượt quá số lượng đang nắm giữ "
            f"{_tien(dang_nam_giu)} CP của mã {ma} "
            "(số mua + cổ tức bằng cổ phiếu - số đã bán)."
        )


# --------------------------------------------------------------------------
# Dọn dữ liệu cũ và đồng bộ Rút tiền Cổ phiếu sang Nguồn tiền
# --------------------------------------------------------------------------
def danh_dau_dong_sinh_tu_rut_co_phieu(
    rows: list[dict], da_chuan_hoa: list[dict]
) -> list[dict]:
    """Đánh dấu dòng Nạp tiền Nguồn tiền sinh từ Rút tiền Cổ phiếu."""
    lien_ket = {
        str(r.get("linked_cash_flow_id"))
        for r in rows
        if la_rut_tien_co_phieu(r) and r.get("linked_cash_flow_id")
    }
    for r, dong in zip(rows, da_chuan_hoa):
        if str(r.get("id") or "") in lien_ket:
            dong["tu_rut_co_phieu"] = True
    return da_chuan_hoa


def loai_bo_giao_dich_dau_tu_dong_bo_hien_co(supabase) -> int:
    """Xóa dòng đầu tư giả được tạo trước đó từ Rút tiền Nguồn tiền."""
    try:
        q = phanquyen.loc_chu(
            supabase.table(BANG).select(
                "id,category,action,linked_cash_flow_id,detail_summary,note"
            ),
            BANG,
        )
        res = q.execute()
        ids = [
            r.get("id")
            for r in (res.data or [])
            if r.get("id")
            and not (
                (r.get("category") or "").strip() == KENH
                and (r.get("action") or "").strip() == "Rút tiền"
            )
            and (
                r.get("linked_cash_flow_id")
                or "Đồng bộ từ Nguồn tiền" in str(r.get("detail_summary") or "")
                or "Đồng bộ từ Nguồn tiền" in str(r.get("note") or "")
            )
        ]
        if not ids:
            return 0
        q_xoa = phanquyen.loc_chu(supabase.table(BANG).delete(), BANG)
        q_xoa.in_("id", ids).execute()
        return len(ids)
    except Exception as e:
        print("Không dọn được dòng đầu tư đồng bộ cũ:", e)
        return 0


def tao_dong_nguon_tien_cho_rut_co_phieu(row_a: dict, supabase, co_use_cash_flag: bool) -> str:
    """Tạo dòng Nạp tiền vào Nguồn tiền mang nguồn gốc 'Từ Cổ Phiếu'.

    Trả về mã dòng Nguồn tiền vừa tạo (dùng làm linked_cash_flow_id cho
    dòng Rút tiền của Cổ phiếu).
    """
    ma = str(uuid.uuid4())
    now = dt.datetime.now().isoformat(timespec="seconds")
    so_tien = float(row_a.get("total_amount") or 0)
    ghi_chu = row_a.get("note")
    dong_tien_mat = {
        "id": ma,
        "tx_date": row_a["tx_date"],
        "category": "Tiền mặt",
        "action": "Nạp tiền",
        "asset": NGUON_GOC_TU_CO_PHIEU,
        "quantity": 0,
        "unit_price": 0,
        "fee_pct": 0,
        "fee_amount": 0,
        "ref_price": None,
        "institution_name": None,
        "term_months": None,
        "interest_rate": None,
        "renewal_type": None,
        "interest_cycle": None,
        "liquidity_type": None,
        "cash_source": NGUON_GOC_TU_CO_PHIEU,
        "cash_purpose": NGUON_GOC_TU_CO_PHIEU,
        "detail_summary": _gop("Nạp tiền", NGUON_GOC_TU_CO_PHIEU, ghi_chu)[:255],
        "total_amount": round(so_tien, 2),
        "yield_text": "—",
        "note": ghi_chu,
        "linked_expense_id": None,
        "updated_at": now,
    }
    if co_use_cash_flag:
        dong_tien_mat["use_cash"] = False
    dong_tien_mat = phanquyen.gan_chu(dong_tien_mat, BANG)

    supabase.table(BANG).insert(dong_tien_mat).execute()
    try:
        supabase.table(BANG_DONG_TIEN).insert(
            phanquyen.gan_chu(
                {
                    "id": ma,
                    "tx_date": row_a["tx_date"],
                    "flow_type": "inflow",
                    "source_category": "Tiền mặt",
                    "source_account": NGUON_GOC_TU_CO_PHIEU,
                    "action_label": "Nạp tiền",
                    "amount": round(so_tien, 2),
                    "note": ghi_chu,
                    "sync_to_expense": False,
                    "linked_investment_id": ma,
                    "linked_expense_id": None,
                    "updated_at": now,
                },
                BANG_DONG_TIEN,
            )
        ).execute()
    except Exception:
        phanquyen.loc_chu(supabase.table(BANG).delete(), BANG).eq(
            "id", ma
        ).execute()
        raise
    return ma


def cap_nhat_dong_nguon_tien_cho_rut_co_phieu(ma: str, row_a: dict, supabase) -> None:
    now = dt.datetime.now().isoformat(timespec="seconds")
    ghi_chu = row_a.get("note")
    so_tien = round(float(row_a.get("total_amount") or 0), 2)
    phanquyen.loc_chu(
        supabase.table(BANG).update(
            {
                "tx_date": row_a["tx_date"],
                "asset": NGUON_GOC_TU_CO_PHIEU,
                "cash_source": NGUON_GOC_TU_CO_PHIEU,
                "cash_purpose": NGUON_GOC_TU_CO_PHIEU,
                "detail_summary": _gop("Nạp tiền", NGUON_GOC_TU_CO_PHIEU, ghi_chu)[:255],
                "total_amount": so_tien,
                "note": ghi_chu,
                "updated_at": now,
            }
        ),
        BANG,
    ).eq("id", ma).execute()
    phanquyen.loc_chu(
        supabase.table(BANG_DONG_TIEN).update(
            {
                "tx_date": row_a["tx_date"],
                "source_account": NGUON_GOC_TU_CO_PHIEU,
                "amount": so_tien,
                "note": ghi_chu,
                "updated_at": now,
            }
        ),
        BANG_DONG_TIEN,
    ).eq("id", ma).execute()


def xoa_dong_nguon_tien_cho_rut_co_phieu(ma: str, supabase) -> None:
    if not ma:
        return
    try:
        phanquyen.loc_chu(
            supabase.table(BANG_DONG_TIEN).delete(), BANG_DONG_TIEN
        ).eq("id", ma).execute()
    except Exception as e:
        print("Không xóa được metadata Nguồn tiền của Rút tiền Cổ phiếu:", e)
    try:
        phanquyen.loc_chu(supabase.table(BANG).delete(), BANG).eq(
            "id", ma
        ).eq("category", "Tiền mặt").execute()
    except Exception as e:
        print("Không xóa được dòng Nguồn tiền của Rút tiền Cổ phiếu:", e)


def chuan_bi_them_moi(row: dict, supabase, co_use_cash_flag: bool) -> str | None:
    """Nếu dòng mới là Rút tiền Cổ phiếu, tạo dòng Nguồn tiền và gắn liên kết."""
    if not la_rut_tien_co_phieu(row):
        return None
    ma_nguon = tao_dong_nguon_tien_cho_rut_co_phieu(row, supabase, co_use_cash_flag)
    row["linked_cash_flow_id"] = ma_nguon
    return ma_nguon


def chuan_bi_dong_bo_sua(
    cu_row: dict,
    row: dict,
    supabase,
    co_use_cash_flag: bool,
) -> dict:
    """Chuẩn bị liên kết Nguồn tiền khi sửa giao dịch Cổ phiếu."""
    cu_rut = la_rut_tien_co_phieu(cu_row)
    moi_rut = la_rut_tien_co_phieu(row)
    ma_nguon_cu = str(cu_row.get("linked_cash_flow_id") or "") if cu_rut else ""
    ma_nguon_moi = None
    if moi_rut and not ma_nguon_cu:
        ma_nguon_moi = tao_dong_nguon_tien_cho_rut_co_phieu(row, supabase, co_use_cash_flag)
        row["linked_cash_flow_id"] = ma_nguon_moi
    elif not moi_rut and cu_rut and ma_nguon_cu:
        row["linked_cash_flow_id"] = None
    return {
        "cu_rut": cu_rut,
        "moi_rut": moi_rut,
        "ma_nguon_cu": ma_nguon_cu,
        "ma_nguon_moi": ma_nguon_moi,
    }


def hoan_tac_dong_bo_sua(ctx: dict, supabase) -> None:
    """Xóa dòng Nguồn tiền vừa tạo nếu cập nhật giao dịch thất bại."""
    ma_nguon_moi = ctx.get("ma_nguon_moi")
    if ma_nguon_moi:
        xoa_dong_nguon_tien_cho_rut_co_phieu(ma_nguon_moi, supabase)


def hoan_tat_dong_bo_sua(ctx: dict, row: dict, supabase) -> None:
    """Cập nhật/xóa dòng Nguồn tiền cũ sau khi sửa giao dịch thành công."""
    ma_nguon_cu = ctx.get("ma_nguon_cu")
    if ctx.get("moi_rut") and ma_nguon_cu:
        cap_nhat_dong_nguon_tien_cho_rut_co_phieu(ma_nguon_cu, row, supabase)
    elif ctx.get("cu_rut") and not ctx.get("moi_rut") and ma_nguon_cu:
        xoa_dong_nguon_tien_cho_rut_co_phieu(ma_nguon_cu, supabase)


def don_dong_bo_khi_xoa(cu_row: dict, supabase) -> None:
    """Xóa dòng Nguồn tiền đi kèm khi xóa giao dịch Rút tiền Cổ phiếu."""
    if la_rut_tien_co_phieu(cu_row):
        xoa_dong_nguon_tien_cho_rut_co_phieu(
            str(cu_row.get("linked_cash_flow_id") or ""), supabase
        )


def la_dong_tien_mat_sinh_tu_rut_co_phieu(ma: str, supabase) -> bool:
    """Dòng Tiền mặt có phải bản đồng bộ của Rút tiền Cổ phiếu không."""
    try:
        q = phanquyen.loc_chu(
            supabase.table(BANG).select("id"), BANG
        )
        res = (
            q.eq("linked_cash_flow_id", ma)
            .eq("category", KENH)
            .eq("action", "Rút tiền")
            .limit(1)
            .execute()
        )
        return bool(res.data)
    except Exception:
        return False


# --------------------------------------------------------------------------
# Bảng giá cổ phiếu (stock_market_prices)
# --------------------------------------------------------------------------
def doc_bang_gia(supabase) -> dict:
    res = supabase.table(BANG_GIA).select("*").execute()
    return {
        r["ticker"]: {
            "current_price": _so(r.get("current_price")) or 0.0,
            "price_source": r.get("price_source") or "Thủ công",
            "updated_at": r.get("updated_at"),
        }
        for r in (res.data or [])
    }


def danh_sach_ma_co_phieu(records: list[dict]) -> list[str]:
    return sorted(
        {
            str(r.get("asset") or "").strip().upper()
            for r in records
            if (r.get("category") or "").strip() == KENH
        }
        - {""}
    )


def lay_gia_chi_tiet(ma_cp: list[str]):
    return price_source.lay_gia_chi_tiet(ma_cp)


def thong_tin_nguon_gia() -> dict:
    return price_source.thong_tin_nguon()


def luu_gia_thi_truong(supabase, gia: dict, nguon: dict) -> None:
    if not gia:
        return
    now = dt.datetime.now().isoformat(timespec="seconds")
    dong = [
        {
            "ticker": ma,
            "current_price": round(g, 2),
            "price_source": nguon.get(ma, "Tự động"),
            "updated_at": now,
        }
        for ma, g in gia.items()
    ]
    supabase.table(BANG_GIA).upsert(dong, on_conflict="ticker").execute()


def luu_gia_thu_cong(supabase, ma: str, gia: float) -> None:
    supabase.table(BANG_GIA).upsert(
        [
            {
                "ticker": ma,
                "current_price": round(gia, 2),
                "price_source": "Thủ công",
                "updated_at": dt.datetime.now().isoformat(timespec="seconds"),
            }
        ],
        on_conflict="ticker",
    ).execute()


# --------------------------------------------------------------------------
# Route riêng kênh Cổ phiếu (đăng ký vào blueprint Sổ đầu tư)
# --------------------------------------------------------------------------
def dang_ky_route(
    bp,
    *,
    lay_supabase,
    doc_giao_dich,
    doc_bang_gia,
) -> None:
    """Khai báo route báo cáo/bảng giá Cổ phiếu, giữ nguyên URL /sodautu/..."""

    _QUYEN_GIA_VIEW = [
        ("report-stock-pnl", "view"),
        ("report-asset-stats", "view"),
        ("invest-stocks", "view"),
    ]
    _QUYEN_GIA_EDIT = [
        ("report-stock-pnl", "edit"),
        ("report-asset-stats", "edit"),
        ("invest-stocks", "edit"),
    ]

    @phanquyen.yeu_cau_quyen("report-stock-pnl", "view")
    def bao_cao_loi_lo():
        """Báo cáo lời lỗ cổ phiếu (docs/2.baocaoloilocophieu.md)."""
        return render_template(
            "baocaoloilocophieu.html", embed=request.args.get("embed") == "1"
        )

    @phanquyen.yeu_cau_mot_trong(_QUYEN_GIA_EDIT)
    def api_lam_moi_gia():
        try:
            ma_cp = danh_sach_ma_co_phieu(doc_giao_dich())
            if not ma_cp:
                return jsonify({"ok": False, "error": "Chưa có mã cổ phiếu nào để cập nhật."}), 400

            try:
                gia, gia_hom_qua, loi, nguon = lay_gia_chi_tiet(ma_cp)
            except KhongLayDuocGia as e:
                return jsonify({"ok": False, "error": str(e), "prices": doc_bang_gia()})

            luu_gia_thi_truong(lay_supabase(), gia, nguon)

            return jsonify(
                {
                    "ok": bool(gia),
                    "cập_nhật": list(gia),
                    "lỗi": loi,
                    "prices": doc_bang_gia(),
                    "previous_prices": gia_hom_qua,
                }
            )
        except Exception as e:
            return jsonify({"ok": False, "error": f"Không cập nhật được giá: {e}"}), 500

    @phanquyen.yeu_cau_mot_trong(_QUYEN_GIA_VIEW)
    def api_gia_phien_truoc():
        try:
            ma_cp = danh_sach_ma_co_phieu(doc_giao_dich())
            if not ma_cp:
                return jsonify({"ok": True, "prices": {}, "lỗi": {}})

            _, gia_hom_qua, loi, _ = lay_gia_chi_tiet(ma_cp)
            for ma in ma_cp:
                if ma not in gia_hom_qua and ma not in loi:
                    loi[ma] = "Không có dữ liệu giá đóng cửa phiên trước."
            return jsonify({"ok": True, "prices": gia_hom_qua, "lỗi": loi})
        except Exception as e:
            return jsonify({"ok": False, "error": f"Không lấy được giá phiên trước: {e}"}), 500

    @phanquyen.yeu_cau_mot_trong(_QUYEN_GIA_EDIT)
    def api_gia_thu_cong():
        """Nhập giá thủ công cho 1 mã (dùng khi chưa cấu hình được vnstock)."""
        try:
            d = request.get_json(silent=True) or {}
            ma = (d.get("ticker") or "").strip().upper()
            gia = _so(d.get("current_price"))
            if not ma or gia is None or gia < 0:
                return jsonify({"ok": False, "error": "Mã cổ phiếu hoặc giá không hợp lệ."}), 400
            luu_gia_thu_cong(lay_supabase(), ma, gia)
            return jsonify({"ok": True, "prices": doc_bang_gia()})
        except Exception as e:
            return jsonify({"ok": False, "error": f"Không lưu được giá: {e}"}), 500

    bp.add_url_rule(
        "/bao-cao-loi-lo",
        endpoint="bao_cao_loi_lo",
        view_func=bao_cao_loi_lo,
    )
    bp.add_url_rule(
        "/api/prices/refresh",
        endpoint="api_lam_moi_gia",
        view_func=api_lam_moi_gia,
        methods=["POST"],
    )
    bp.add_url_rule(
        "/api/prices/previous",
        endpoint="api_gia_phien_truoc",
        view_func=api_gia_phien_truoc,
    )
    bp.add_url_rule(
        "/api/prices",
        endpoint="api_gia_thu_cong",
        view_func=api_gia_thu_cong,
        methods=["PUT", "POST"],
    )
