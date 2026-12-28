# -*- coding: utf-8 -*-
# File: sodautu.py
# Màn hình "Sổ Đầu Tư — Quản Lý Danh Mục" theo docs/1.sodautu_quanlydanhmuc.md
# Route/CRUD dùng chung và nghiệp vụ các kênh còn lại nằm ở đây.
# Nghiệp vụ và route riêng kênh Cổ phiếu nằm ở kdt_cophieu.py.
# Nghiệp vụ riêng kênh Tiết kiệm nằm ở kdt_tietkiem.py.
# Dữ liệu: Supabase — bảng investment_transactions + stock_market_prices
#
# Chạy:  .\WPy64-3.13.12.0\python\python.exe sodautu.py
#         -> http://127.0.0.1:5000

from __future__ import annotations

import datetime as dt
import os
import sys
import uuid

sys.stdout.reconfigure(encoding="utf-8", errors="replace")
sys.stderr.reconfigure(encoding="utf-8", errors="replace")

from flask import Blueprint, Flask, jsonify, render_template, request

import kdt_cophieu
import kdt_tietkiem
import phanquyen
from db_connection import supabase

bp = Blueprint("sodautu", __name__)

BANG = kdt_cophieu.BANG
BANG_GIA = kdt_cophieu.BANG_GIA

KENH = ["Cổ phiếu", "Tiết kiệm", "Chứng chỉ quỹ", "Tự động sinh lời", "Tiền mặt"]

MUC_DICH_KENH = {
    "Đầu Tư Cổ Phiếu": "Cổ phiếu",
    "Gửi Tiết Kiệm": "Tiết kiệm",
    "Chứng Chỉ Quỹ": "Chứng chỉ quỹ",
    "Tự Động Sinh Lời": "Tự động sinh lời",
}

HANH_DONG = {
    "Cổ phiếu": list(kdt_cophieu.HANH_DONG),
    "Tiết kiệm": list(kdt_tietkiem.HANH_DONG),
    "Chứng chỉ quỹ": ["Mua", "Bán", "Nhận lãi"],
    "Tự động sinh lời": ["Nạp tiền", "Rút tiền", "Nhận lãi", "Tái đầu tư"],
    "Tiền mặt": ["Nạp tiền", "Rút tiền", "Tái đầu tư"],
}

BANG_DONG_TIEN = kdt_cophieu.BANG_DONG_TIEN
NGUON_GOC_TU_CO_PHIEU = kdt_cophieu.NGUON_GOC_TU_CO_PHIEU

PHI_MAC_DINH = {
    ("Cổ phiếu", act): phi for act, phi in kdt_cophieu.PHI_MAC_DINH.items()
}
PHI_MAC_DINH_KHAC = kdt_cophieu.PHI_MAC_DINH_KHAC

COT_SO = (
    "quantity", "unit_price", "fee_pct", "fee_amount", "ref_price",
    "interest_rate", "actual_interest", "total_amount",
)

# --- Dò cột tuỳ chọn (chỉ dò 1 lần) ---
_co_use_cash: bool | None = None


def co_use_cash() -> bool:
    """Cột use_cash có tồn tại không (xem db/them_cot_use_cash.sql)."""
    global _co_use_cash
    if _co_use_cash is None:
        try:
            supabase.table(BANG).select("use_cash").limit(1).execute()
            _co_use_cash = True
        except Exception:
            _co_use_cash = False
    return _co_use_cash


def co_actual_interest() -> bool:
    """Cột actual_interest có tồn tại không (xem db/them_cot_actual_interest.sql)."""
    return kdt_tietkiem.co_actual_interest(supabase)


def co_due_date() -> bool:
    """Cột due_date có tồn tại không (xem db/them_cot_due_date.sql)."""
    return kdt_tietkiem.co_due_date(supabase)


def co_settlement_status() -> bool:
    """Cột settlement_status có tồn tại không (xem db/them_cot_settlement_status.sql)."""
    return kdt_tietkiem.co_settlement_status(supabase)


def co_settlement_date() -> bool:
    """Cột settlement_date có tồn tại không (xem db/them_cot_settlement_date.sql)."""
    return kdt_tietkiem.co_settlement_date(supabase)


# --------------------------------------------------------------------------
# Định dạng số kiểu Việt Nam
# --------------------------------------------------------------------------
def _tien(x) -> str:
    return f"{float(x):,.0f}".replace(",", ".")


def _phan_tram(x) -> str:
    return f"{float(x):.2f}".rstrip("0").rstrip(".").replace(".", ",")


def _gop(*phan) -> str:
    return " · ".join(str(p).strip() for p in phan if p not in (None, "", "None"))


# --------------------------------------------------------------------------
# Đọc / chuẩn hoá dữ liệu
# --------------------------------------------------------------------------
def _so(v):
    if v in (None, ""):
        return None
    try:
        return float(v)
    except (TypeError, ValueError):
        return None


def _so_nguyen(v):
    s = _so(v)
    return None if s is None else int(s)


def _chuan_hoa_doc(row: dict) -> dict:
    """Chuyển numeric Decimal -> float để JSON trả về được."""
    ket_qua = dict(row)
    for cot in COT_SO:
        if cot not in ket_qua:
            continue
        so = _so(ket_qua[cot])
        ket_qua[cot] = so if cot in ("ref_price", "actual_interest") else (so or 0.0)
    if not co_use_cash():
        ket_qua["use_cash"] = False
    return kdt_cophieu.chuan_hoa_doc(ket_qua)


def loai_bo_giao_dich_dau_tu_dong_bo_hien_co() -> int:
    """Xóa dòng đầu tư giả được tạo trước đó từ Rút tiền Nguồn tiền."""
    return kdt_cophieu.loai_bo_giao_dich_dau_tu_dong_bo_hien_co(supabase)


def doc_giao_dich() -> list[dict]:
    q = phanquyen.loc_chu(supabase.table(BANG).select("*"), BANG)
    res = (
        q
        .order("tx_date", desc=True)
        .order("created_at", desc=True)
        .execute()
    )
    rows = res.data or []
    ket_qua = [_chuan_hoa_doc(r) for r in rows]
    return kdt_cophieu.danh_dau_dong_sinh_tu_rut_co_phieu(rows, ket_qua)


def doc_so_du_nguon_tien(loai_tru_ma: str | None = None) -> float:
    """Số tiền còn lại của Nguồn tiền = tổng Nạp tiền − tổng Rút tiền kênh Tiền mặt."""
    q = phanquyen.loc_chu(
        supabase.table(BANG).select("id,category,action,total_amount"), BANG
    )
    res = q.eq("category", "Tiền mặt").execute()
    nap = 0.0
    rut = 0.0
    for row in res.data or []:
        if loai_tru_ma and str(row.get("id") or "") == str(loai_tru_ma):
            continue
        act = (row.get("action") or "").strip()
        amount = _so(row.get("total_amount")) or 0.0
        if act == "Nạp tiền":
            nap += amount
        elif act == "Rút tiền":
            rut += amount
    return nap - rut


def doc_so_du_tien_mat_theo_kenh(loai_tru_ma: str | None = None) -> dict[str, float]:
    """Tính số tiền mặt riêng của từng kênh đầu tư từ chính Sổ đầu tư.

    - Tiền nguồn tiền rút cho kênh đích: đọc các dòng Tiền mặt / Rút tiền
      theo `cash_purpose` (tránh metadata mồ côi trong cash_flow_transactions).
    - Giảm số dư kênh Cổ phiếu theo từng dòng Cổ phiếu / Rút tiền.
    - Giảm theo giao dịch dùng tiền mặt khi có cột `use_cash`.
    """
    so_du = {kenh: 0.0 for kenh in MUC_DICH_KENH.values()}

    try:
        co_cash = co_use_cash()
        cot = "id,category,action,total_amount,cash_source,cash_purpose"
        if co_cash:
            cot += ",use_cash"
        res = phanquyen.loc_chu(supabase.table(BANG).select(cot), BANG).execute()
        for row in res.data or []:
            if loai_tru_ma and str(row.get("id") or "") == str(loai_tru_ma):
                continue
            kenh = (row.get("category") or "").strip()
            act = (row.get("action") or "").strip()
            if kenh == "Tiền mặt" and act == "Rút tiền":
                muc_dich = (
                    row.get("cash_purpose") or row.get("cash_source") or ""
                ).strip()
                kenh_dich = MUC_DICH_KENH.get(muc_dich)
                if kenh_dich:
                    so_du[kenh_dich] += float(row.get("total_amount") or 0)
                continue
            if kenh not in so_du:
                continue
            if kdt_cophieu.la_rut_tien_co_phieu(row):
                so_du[kenh] = max(
                    0.0,
                    so_du[kenh] - float(row.get("total_amount") or 0),
                )
                continue
            if not co_cash or not bool(row.get("use_cash")):
                continue
            if act in ("Mua", "Gửi mới", "Nạp tiền", "Tái đầu tư"):
                so_du[kenh] = max(
                    0.0,
                    so_du[kenh] - float(row.get("total_amount") or 0),
                )
    except Exception:
        pass

    return so_du


def doc_bang_gia() -> dict:
    return kdt_cophieu.doc_bang_gia(supabase)


# --------------------------------------------------------------------------
# Chuẩn bị 1 dòng để ghi xuống DB (tính phí, tổng tiền, mô tả, hiệu suất)
# --------------------------------------------------------------------------
def _tao_mo_ta(row: dict) -> str:
    mo_ta_co_phieu = kdt_cophieu.tao_mo_ta(row)
    if mo_ta_co_phieu is not None:
        return mo_ta_co_phieu

    mo_ta_tiet_kiem = kdt_tietkiem.tao_mo_ta(row)
    if mo_ta_tiet_kiem is not None:
        return mo_ta_tiet_kiem

    cat, act = row["category"], row["action"]

    if cat == "Chứng chỉ quỹ" and act in ("Mua", "Bán"):
        return _gop(
            f"{act} {_tien(row['quantity'] or 0)} CCQ",
            f"giá {_tien(row['unit_price'] or 0)} ₫",
            f"phí {_phan_tram(row['fee_pct'] or 0)}% ({_tien(row['fee_amount'] or 0)} ₫)",
        )

    if act == "Nhận lãi":
        return _gop("Nhận lãi", f"{_tien(row['total_amount'] or 0)} ₫", row.get("institution_name"))

    if cat == "Tự động sinh lời":
        return _gop(
            row.get("institution_name"),
            f"{_phan_tram(row['interest_rate'])}%/năm" if row.get("interest_rate") else None,
            row.get("interest_cycle"),
            row.get("liquidity_type"),
        )

    if cat == "Tiền mặt":
        return _gop(
            f"{act} {_tien(row['total_amount'] or 0)} ₫",
            row.get("cash_source"),
            row.get("cash_purpose"),
        )

    return _gop(act, row.get("asset"))


def _tao_hieu_suat(row: dict) -> str | None:
    hieu_suat_co_phieu = kdt_cophieu.tao_hieu_suat(row)
    if hieu_suat_co_phieu is not None:
        return hieu_suat_co_phieu

    hieu_suat_tiet_kiem = kdt_tietkiem.tao_hieu_suat(row)
    if hieu_suat_tiet_kiem is not None:
        return hieu_suat_tiet_kiem

    cat, act = row["category"], row["action"]
    if cat == "Chứng chỉ quỹ" and act in ("Mua", "Bán"):
        gia = row.get("unit_price") or 0
        gia_von = row.get("ref_price") or 0
        if gia > 0 and gia_von > 0:
            pct = (gia_von - gia) / gia * 100
            return f"{pct:+.1f}%".replace(".", ",")
    if row.get("interest_rate"):
        return f"{_phan_tram(row['interest_rate'])}%/năm"
    return None


def chuan_bi_ghi(d: dict, ma_loai_tru: str = "") -> dict:
    """Chuẩn hoá payload từ UI thành 1 dòng của investment_transactions."""
    cat = (d.get("category") or "").strip()
    act = (d.get("action") or "").strip()

    if cat not in KENH:
        raise ValueError("Loại đầu tư không hợp lệ.")
    if act not in HANH_DONG[cat]:
        raise ValueError("Hành động không hợp lệ với kênh đã chọn.")

    la_rut_co_phieu = kdt_cophieu.la_rut_tien_co_phieu({"category": cat, "action": act})
    asset = (d.get("asset") or "").strip() or ("Tiền mặt" if la_rut_co_phieu else "")
    if not asset:
        raise ValueError("Chưa nhập mã / tên tài sản.")

    ngay = (d.get("tx_date") or "").strip() or dt.date.today().isoformat()
    try:
        ngay_chuan = dt.date.fromisoformat(ngay).isoformat()
    except ValueError as e:
        raise ValueError("Ngày giao dịch không đúng định dạng YYYY-MM-DD.") from e

    row = {
        "id": (d.get("id") or "").strip() or str(uuid.uuid4()),
        "tx_date": ngay_chuan,
        "category": cat,
        # DB chỉ nhận 'Nhận lãi': cổ tức cổ phiếu lưu cùng nhóm này,
        # phân biệt bằng quantity (cổ tức cổ phiếu) và total_amount (tiền mặt).
        "action": "Nhận lãi" if act == "Cổ tức" else act,
        "asset": asset,
        "quantity": None,
        "unit_price": None,
        "fee_pct": None,
        "fee_amount": None,
        "ref_price": None,
        "institution_name": None,
        "term_months": None,
        "interest_rate": None,
        "renewal_type": None,
        "interest_cycle": None,
        "liquidity_type": None,
        "cash_source": None,
        "cash_purpose": None,
        "total_amount": 0.0,
        "yield_text": (d.get("yield_text") or "").strip() or None,
        "note": (d.get("note") or "").strip() or None,
        "linked_expense_id": d.get("linked_expense_id") or None,
        "updated_at": dt.datetime.now().isoformat(timespec="seconds"),
    }
    if co_use_cash():
        row["use_cash"] = bool(d.get("use_cash"))
    tiet_kiem_co = {
        "co_actual_interest_flag": co_actual_interest(),
        "co_due_date_flag": co_due_date(),
        "co_settlement_status_flag": co_settlement_status(),
        "co_settlement_date_flag": co_settlement_date(),
    }
    kdt_tietkiem.gan_truong_tuy_chon_mac_dinh(row, **tiet_kiem_co)

    # --- Nhóm Cổ phiếu ---
    if cat == "Cổ phiếu":
        kdt_cophieu.chuan_bi_ghi(
            row,
            d,
            supabase,
            co_use_cash_flag=co_use_cash(),
            doc_so_du_kenh=doc_so_du_tien_mat_theo_kenh,
            ma_loai_tru=ma_loai_tru,
        )

    # --- Nhóm Chứng chỉ quỹ ---
    elif cat == "Chứng chỉ quỹ":
        if act in ("Mua", "Bán"):
            qty = _so(d.get("quantity")) or 0
            gia = _so(d.get("unit_price")) or 0
            if qty <= 0 or gia <= 0:
                raise ValueError("Số lượng và giá phải lớn hơn 0.")

            phi = _so(d.get("fee_pct"))
            if phi is None:
                phi = PHI_MAC_DINH_KHAC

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
        else:  # Nhận lãi (lãi quỹ)
            row["total_amount"] = _so(d.get("total_amount")) or 0

    # --- Nhóm Tiết kiệm: amount do người dùng nhập ---
    elif cat == "Tiết kiệm":
        kdt_tietkiem.chuan_bi_ghi(row, d, **tiet_kiem_co)

    # --- Nhóm Tự động sinh lời ---
    elif cat == "Tự động sinh lời":
        row.update(
            institution_name=(d.get("institution_name") or "").strip() or None,
            interest_rate=_so(d.get("interest_rate")),
            interest_cycle=(d.get("interest_cycle") or "").strip() or None,
            liquidity_type=(d.get("liquidity_type") or "").strip() or None,
            total_amount=_so(d.get("total_amount")) or 0,
        )

    # --- Nhóm Tiền mặt ---
    else:
        tong = _so(d.get("total_amount")) or 0
        if act == "Rút tiền":
            if tong <= 0:
                raise ValueError("Số tiền rút phải lớn hơn 0.")
            try:
                so_du_nguon_tien = doc_so_du_nguon_tien(ma_loai_tru)
            except Exception as e:
                raise RuntimeError(
                    "Không kiểm tra được số tiền còn lại của Nguồn tiền."
                ) from e
            if tong > so_du_nguon_tien:
                raise ValueError(
                    "Số tiền rút vượt số tiền đã nạp. Số tiền còn lại là "
                    f"{_tien(so_du_nguon_tien)} ₫."
                )
        elif act == "Nạp tiền" and ma_loai_tru:
            try:
                so_du_nguon_tien = doc_so_du_nguon_tien(ma_loai_tru)
            except Exception as e:
                raise RuntimeError(
                    "Không kiểm tra được số tiền còn lại của Nguồn tiền."
                ) from e
            if so_du_nguon_tien + tong < 0:
                raise ValueError(
                    "Không thể giảm số tiền nạp vì Nguồn tiền sẽ bị âm "
                    f"(số dư sau thay đổi: {_tien(so_du_nguon_tien + tong)} ₫). "
                    "Hãy giảm hoặc xóa khoản rút trước."
                )
        row.update(
            cash_source=(d.get("cash_source") or "").strip() or None,
            cash_purpose=(d.get("cash_purpose") or "").strip() or None,
            total_amount=tong,
        )

    if not row["yield_text"]:
        row["yield_text"] = _tao_hieu_suat(row)
    row["detail_summary"] = _tao_mo_ta(row)

    if cat == "Cổ phiếu" and act == "Bán":
        kdt_cophieu.kiem_tra_ton_co_phieu(supabase, row, ma_loai_tru)

    dung_tien_mat = bool(row.get("use_cash")) if co_use_cash() else False
    if dung_tien_mat and cat in MUC_DICH_KENH.values():
        so_du = doc_so_du_tien_mat_theo_kenh(ma_loai_tru)
        so_du_kenh = so_du.get(cat, 0.0)
        so_giao_dich = float(row.get("total_amount") or 0)
        if so_giao_dich > so_du_kenh:
            raise ValueError(
                f"Số tiền dùng tiền mặt của kênh {cat} vượt số dư riêng còn lại "
                f"{_tien(so_du_kenh)} ₫."
            )

    return row


# --------------------------------------------------------------------------
# Đồng bộ Rút tiền Cổ phiếu sang menu Nguồn tiền (Nạp tiền · Từ Cổ Phiếu)
# Nghiệp vụ chính nằm ở kdt_cophieu.py; các hàm dưới đây giữ tên gọi cũ.
# --------------------------------------------------------------------------
def _tao_dong_nguon_tien_cho_rut_co_phieu(row_a: dict) -> str:
    """Tạo dòng Nạp tiền vào Nguồn tiền mang nguồn gốc 'Từ Cổ Phiếu'."""
    return kdt_cophieu.tao_dong_nguon_tien_cho_rut_co_phieu(
        row_a, supabase, co_use_cash()
    )


def _cap_nhat_dong_nguon_tien_cho_rut_co_phieu(ma: str, row_a: dict) -> None:
    kdt_cophieu.cap_nhat_dong_nguon_tien_cho_rut_co_phieu(ma, row_a, supabase)


def _xoa_dong_nguon_tien_cho_rut_co_phieu(ma: str) -> None:
    kdt_cophieu.xoa_dong_nguon_tien_cho_rut_co_phieu(ma, supabase)


def _la_dong_tien_mat_sinh_tu_rut_co_phieu(ma: str) -> bool:
    """Dòng Tiền mặt có phải bản đồng bộ của Rút tiền Cổ phiếu không."""
    return kdt_cophieu.la_dong_tien_mat_sinh_tu_rut_co_phieu(ma, supabase)


def _la_rut_tien_co_phieu(row: dict | None) -> bool:
    return kdt_cophieu.la_rut_tien_co_phieu(row)


# --------------------------------------------------------------------------
# Routes
# --------------------------------------------------------------------------
_QUYEN_VAO_SO = [
    (code, "view") for code in phanquyen.MENU_KENH_DAU_TU
] + [("report-stock-pnl", "view")]


def _quyen_kenh_bat_ky(action: str) -> list[tuple[str, str]]:
    caps = [(code, action) for code in phanquyen.MENU_KENH_DAU_TU]
    return caps


def _tu_choi_kenh(danh_muc: str | None = None):
    return (
        jsonify(
            {
                "ok": False,
                "error": "Bạn không có quyền thao tác với kênh"
                + (f" {danh_muc}" if danh_muc else "")
                + ".",
            }
        ),
        403,
    )


@bp.route("/")
@phanquyen.yeu_cau_mot_trong(_quyen_kenh_bat_ky("view"))
def trang_chu():
    return render_template("sodautu.html")


@bp.route("/api/data")
@phanquyen.yeu_cau_mot_trong(_QUYEN_VAO_SO)
def api_data():
    try:
        loai_bo_giao_dich_dau_tu_dong_bo_hien_co()
        cho_phep = set(phanquyen.danh_muc_duoc_xem())
        # Báo cáo lời lỗ Cổ phiếu dùng chung API này để đọc giao dịch cổ phiếu.
        if phanquyen.co_quyen("report-stock-pnl", "view"):
            cho_phep.add("Cổ phiếu")
        records = [
            r for r in doc_giao_dich() if (r.get("category") or "") in cho_phep
        ]
        return jsonify(
            {
                "ok": True,
                "records": records,
                "prices": doc_bang_gia(),
                "meta": {
                    "kenh": KENH,
                    "hanh_dong": HANH_DONG,
                    "phi_mac_dinh": {
                        "Cổ phiếu": dict(kdt_cophieu.PHI_MAC_DINH),
                        "Chứng chỉ quỹ": {"Mua": 0.5, "Bán": 0.5},
                    },
                    "co_use_cash": co_use_cash(),
                    "co_actual_interest": co_actual_interest(),
                    "co_due_date": co_due_date(),
                    "co_settlement_status": co_settlement_status(),
                    "co_settlement_date": co_settlement_date(),
                    "channel_cash_balances": doc_so_du_tien_mat_theo_kenh(),
                    "nguon_gia": kdt_cophieu.thong_tin_nguon_gia(),
                },
            }
        )
    except Exception as e:
        return jsonify({"ok": False, "error": f"Không đọc được dữ liệu: {e}"}), 500


@bp.route("/api/records", methods=["POST"])
@phanquyen.yeu_cau_mot_trong(_quyen_kenh_bat_ky("create"))
def api_them():
    ma_nguon = None
    try:
        row = chuan_bi_ghi(request.get_json(silent=True) or {})
        if not phanquyen.co_quyen_kenh(row.get("category") or "", "create"):
            return _tu_choi_kenh(row.get("category"))
        row = phanquyen.gan_chu(row, BANG)
        ma_nguon = kdt_cophieu.chuan_bi_them_moi(row, supabase, co_use_cash())
        try:
            res = supabase.table(BANG).insert(row).execute()
        except Exception:
            kdt_cophieu.hoan_tac_dong_bo_sua({"ma_nguon_moi": ma_nguon}, supabase)
            raise
        return jsonify({"ok": True, "record": _chuan_hoa_doc(res.data[0])})
    except ValueError as e:
        return jsonify({"ok": False, "error": str(e)}), 400
    except Exception as e:
        return jsonify({"ok": False, "error": f"Không lưu được: {e}"}), 500


@bp.route("/api/records/<ma>", methods=["PATCH", "PUT"])
@phanquyen.yeu_cau_mot_trong(_quyen_kenh_bat_ky("edit"))
def api_sua(ma: str):
    try:
        cu = (
            phanquyen.loc_chu(supabase.table(BANG).select("*"), BANG)
            .eq("id", ma)
            .execute()
            .data
            or []
        )
        if not cu or not phanquyen.la_chu(cu[0], BANG):
            return jsonify({"ok": False, "error": "Không tìm thấy giao dịch."}), 404
        cu_row = cu[0]
        if not phanquyen.co_quyen_kenh(cu_row.get("category") or "", "edit"):
            return _tu_choi_kenh(cu_row.get("category"))
        if cu_row.get("linked_expense_id"):
            return jsonify({
                "ok": False,
                "error": "Giao dịch này đồng bộ từ Quản lý chi tiêu, chỉ sửa được tại menu Chi tiêu.",
            }), 400
        if _la_dong_tien_mat_sinh_tu_rut_co_phieu(ma):
            return jsonify({
                "ok": False,
                "error": "Giao dịch này sinh từ Rút tiền Cổ phiếu, chỉ sửa được tại menu Cổ phiếu.",
            }), 400
        payload = request.get_json(silent=True) or {}
        payload["id"] = ma
        row = chuan_bi_ghi(payload, ma_loai_tru=ma)
        if not phanquyen.co_quyen_kenh(row.get("category") or "", "edit"):
            return _tu_choi_kenh(row.get("category"))
        row.pop("id", None)

        ctx = kdt_cophieu.chuan_bi_dong_bo_sua(cu_row, row, supabase, co_use_cash())

        try:
            res = (
                phanquyen.loc_chu(supabase.table(BANG).update(row), BANG)
                .eq("id", ma)
                .execute()
            )
        except Exception:
            kdt_cophieu.hoan_tac_dong_bo_sua(ctx, supabase)
            raise
        if not res.data:
            kdt_cophieu.hoan_tac_dong_bo_sua(ctx, supabase)
            return jsonify({"ok": False, "error": "Không tìm thấy giao dịch."}), 404

        kdt_cophieu.hoan_tat_dong_bo_sua(ctx, row, supabase)
        return jsonify({"ok": True, "record": _chuan_hoa_doc(res.data[0])})
    except ValueError as e:
        return jsonify({"ok": False, "error": str(e)}), 400
    except Exception as e:
        return jsonify({"ok": False, "error": f"Không cập nhật được: {e}"}), 500


@bp.route("/api/records/<ma>", methods=["DELETE"])
@phanquyen.yeu_cau_mot_trong(_quyen_kenh_bat_ky("delete"))
def api_xoa(ma: str):
    try:
        cu = (
            phanquyen.loc_chu(supabase.table(BANG).select("*"), BANG)
            .eq("id", ma)
            .execute()
            .data
            or []
        )
        if not cu or not phanquyen.la_chu(cu[0], BANG):
            return jsonify({"ok": False, "error": "Không tìm thấy giao dịch."}), 404
        if not phanquyen.co_quyen_kenh(cu[0].get("category") or "", "delete"):
            return _tu_choi_kenh(cu[0].get("category"))
        if cu and cu[0].get("linked_expense_id"):
            return jsonify({
                "ok": False,
                "error": "Giao dịch này đồng bộ từ Quản lý chi tiêu, chỉ xóa được tại menu Chi tiêu.",
            }), 400
        if _la_dong_tien_mat_sinh_tu_rut_co_phieu(ma):
            return jsonify({
                "ok": False,
                "error": "Giao dịch này sinh từ Rút tiền Cổ phiếu, chỉ xóa được tại menu Cổ phiếu.",
            }), 400
        res = (
            phanquyen.loc_chu(supabase.table(BANG).delete(), BANG)
            .eq("id", ma)
            .execute()
        )
        if not res.data:
            return jsonify({"ok": False, "error": "Không tìm thấy giao dịch."}), 404
        if cu:
            kdt_cophieu.don_dong_bo_khi_xoa(cu[0], supabase)
        return jsonify({"ok": True})
    except Exception as e:
        return jsonify({"ok": False, "error": f"Không xóa được: {e}"}), 500


# Các route riêng kênh Cổ phiếu (/bao-cao-loi-lo, /api/prices...) do
# kdt_cophieu.py khai báo vào blueprint này để giữ nguyên URL/endpoint.
kdt_cophieu.dang_ky_route(
    bp,
    lay_supabase=lambda: supabase,
    doc_giao_dich=lambda: doc_giao_dich(),
    doc_bang_gia=lambda: doc_bang_gia(),
)

# Route riêng kênh Tiết kiệm (/api/records/<ma>/actual-interest) do
# kdt_tietkiem.py khai báo vào blueprint này để giữ nguyên URL/endpoint.
kdt_tietkiem.dang_ky_route(
    bp,
    lay_supabase=lambda: supabase,
    kiem_tra_co_actual_interest=lambda: co_actual_interest(),
    chuan_hoa_doc=lambda row: _chuan_hoa_doc(row),
)


def tao_app() -> Flask:
    """Tạo Flask app riêng để chạy độc lập màn hình này."""
    app = Flask(__name__)
    app.json.ensure_ascii = False
    app.register_blueprint(bp)
    return app


if __name__ == "__main__":
    cong = int(os.getenv("PORT") or 5000)
    print(f"Mở http://127.0.0.1:{cong} trên trình duyệt")
    tao_app().run(host="127.0.0.1", port=cong, debug=False)
