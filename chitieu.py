# -*- coding: utf-8 -*-
# File: chitieu.py
# Màn hình "Quản Lý Chi Tiêu" theo docs/3.quanlychitieu.md
# Dữ liệu: Supabase — expense_transactions + expense_monthly_budgets
#          đồng bộ hai chiều với investment_transactions (kênh Tiền mặt)
#
# Chạy:  .\WPy64-3.13.12.0\python\python.exe app.py
#         -> http://127.0.0.1:5000/sodautu/chi-tieu/

from __future__ import annotations

import datetime as dt
import re
import sys
import uuid

sys.stdout.reconfigure(encoding="utf-8", errors="replace")
sys.stderr.reconfigure(encoding="utf-8", errors="replace")

from flask import Blueprint, jsonify, render_template, request

import phanquyen
from db_connection import supabase

bp = Blueprint("chitieu", __name__)

BANG = "expense_transactions"
BANG_NGAN_SACH = "expense_monthly_budgets"
BANG_CAU_HINH = "expense_reference_data"
BANG_DAU_TU = "investment_transactions"
BANG_BO_QUA = "cross_ledger_sync_dismissals"

NGAN_SACH_MAC_DINH = 25_000_000
DANH_MUC_RUT_NGUON = "Rút tiền về Nguồn tiền"
NGUON_VI_TIEN_MAT = "Ví tiền mặt"
NGUON_TAI_KHOAN_NGAN_HANG = "Tài khoản ngân hàng"

MUC_DICH_CHI_TIEU_TIEN_MAT = "Chi tiêu - Tiền Mặt"
MUC_DICH_CHI_TIEU_TAI_KHOAN_NH = "Chi Tiêu - Tài Khoản NH"
MUC_DICH_CHI_TIEU_CU = "Chi tiêu"
MUC_DICH_CHI_TIEU = (
    MUC_DICH_CHI_TIEU_TIEN_MAT,
    MUC_DICH_CHI_TIEU_TAI_KHOAN_NH,
    MUC_DICH_CHI_TIEU_CU,
)


def _la_muc_dich_chi_tieu(purpose: str | None) -> bool:
    return (purpose or "").strip() in MUC_DICH_CHI_TIEU


def _nguon_chi_tieu(purpose: str | None) -> str:
    if (purpose or "").strip() == MUC_DICH_CHI_TIEU_TAI_KHOAN_NH:
        return NGUON_TAI_KHOAN_NGAN_HANG
    return NGUON_VI_TIEN_MAT

# --------------------------------------------------------------------------
# Chuẩn hoá dữ liệu
# --------------------------------------------------------------------------
def _so(v):
    if v in (None, ""):
        return 0.0
    try:
        return float(v)
    except (TypeError, ValueError):
        return 0.0


def _chuan_hoa(row: dict) -> dict:
    ket_qua = dict(row)
    ket_qua["amount"] = _so(ket_qua.get("amount"))
    return ket_qua


def doc_chi_tieu() -> list[dict]:
    q = phanquyen.loc_chu(supabase.table(BANG).select("*"), BANG)
    res = (
        q
        .order("tx_date", desc=True)
        .order("created_at", desc=True)
        .execute()
    )
    return [_chuan_hoa(r) for r in (res.data or [])]


def doc_ngan_sach() -> dict[str, float]:
    q = phanquyen.loc_chu(
        supabase.table(BANG_NGAN_SACH).select("*"), BANG_NGAN_SACH
    )
    res = q.execute()
    return {
        r["budget_month"]: _so(r.get("limit_amount"))
        for r in (res.data or [])
        if r.get("budget_month")
    }


def doc_cau_hinh() -> dict:
    res = (
        supabase.table(BANG_CAU_HINH)
        .select("option_type,option_value,default_group,record_type")
        .order("sort_order")
        .order("option_value")
        .execute()
    )
    rows = res.data or []
    nhom = [r["option_value"] for r in rows if r.get("option_type") == "group"]
    danh_muc = [
        {
            "name": r["option_value"],
            "default_group": r.get("default_group"),
            "record_type": r.get("record_type"),
        }
        for r in rows
        if r.get("option_type") == "category"
    ]
    if any(r["default_group"] not in nhom for r in danh_muc):
        raise RuntimeError("Có danh mục chưa được gán phân nhóm mặc định hợp lệ.")
    return {
        "danh_muc": danh_muc,
        "nhom": nhom,
        "nguon_tien": [
            r["option_value"] for r in rows if r.get("option_type") == "payment_source"
        ],
        "nhom_mac_dinh": {r["name"]: r["default_group"] for r in danh_muc},
    }


def _thang_cua_dong(r: dict) -> str:
    return str(r.get("tx_date") or "").strip()[:7].replace("/", "-")


def _chuan_hoa_thang(thang: str | None) -> str | None:
    if not thang:
        return None
    gia_tri = str(thang).strip()[:7].replace("/", "-")
    return gia_tri or None


def _doc_dong_so_du() -> list[dict]:
    q = phanquyen.loc_chu(
        supabase.table(BANG).select(
            "id,tx_date,record_type,category,payment_source,amount"
        ),
        BANG,
    )
    res = q.execute()
    return res.data or []


def _tinh_so_du_tu_dong(
    rows: list[dict],
    nguon: str,
    loai_tru_ma: str | None = None,
    thang: str | None = None,
) -> float:
    """Số dư (có thể âm) của một nguồn tiền xét trên các bản ghi Chi tiêu.

    - Ví tiền mặt: Nạp tiền nguồn Ví tiền mặt − chi nguồn Ví tiền mặt − các khoản
      Rút tiền về Nguồn tiền (mỗi bản ghi tính một lần).
    - Tài khoản ngân hàng: Nạp tiền nguồn TKNH − chi nguồn TKNH.
    - Có `thang` (YYYY-MM/YYYY/MM): chỉ tính các bản ghi trong tháng đó, khớp KPI tháng.
    """
    thang_loc = _chuan_hoa_thang(thang)
    thu = 0.0
    chi = 0.0
    for r in rows:
        if loai_tru_ma and str(r.get("id") or "") == str(loai_tru_ma):
            continue
        if thang_loc and _thang_cua_dong(r) != thang_loc:
            continue
        loai = (r.get("record_type") or "").strip()
        nguon_dong = (r.get("payment_source") or "").strip()
        amount = _so(r.get("amount"))
        if loai == "income" and nguon_dong == nguon:
            thu += amount
        elif loai == "expense":
            if nguon == NGUON_VI_TIEN_MAT:
                if (
                    nguon_dong == NGUON_VI_TIEN_MAT
                    or (r.get("category") or "").strip() == DANH_MUC_RUT_NGUON
                ):
                    chi += amount
            elif nguon_dong == nguon:
                chi += amount
    return thu - chi


def tinh_tien_mat_con_lai(
    loai_tru_ma: str | None = None, thang: str | None = None
) -> float:
    """Tiền mặt hiện có ở Chi tiêu = tổng Nạp tiền − chi tiêu tiền mặt − các khoản Rút tiền về Nguồn tiền.

    Có `thang` (YYYY-MM/YYYY/MM) thì chỉ xét bản ghi trong tháng đó, khớp thẻ KPI tháng.
    """
    rows = _doc_dong_so_du()
    return max(
        0.0, _tinh_so_du_tu_dong(rows, NGUON_VI_TIEN_MAT, loai_tru_ma, thang)
    )


def tinh_tknh_con_lai(
    loai_tru_ma: str | None = None, thang: str | None = None
) -> float:
    """Số dư tài khoản ngân hàng ở Chi tiêu = tổng Nạp tiền TKNH − tổng chi từ TKNH.

    Có `thang` (YYYY-MM/YYYY/MM) thì chỉ xét bản ghi trong tháng đó, khớp thẻ KPI tháng.
    """
    rows = _doc_dong_so_du()
    return max(
        0.0,
        _tinh_so_du_tu_dong(rows, NGUON_TAI_KHOAN_NGAN_HANG, loai_tru_ma, thang),
    )


def _kiem_tra_chi_nguon_tien(
    amount: float,
    nguon: str,
    loai_tru_ma: str | None,
    la_rut_nguon: bool = False,
    thang: str | None = None,
) -> None:
    """Chặn khoản chi vượt số dư nguồn tiền (tiền mặt / tài khoản ngân hàng) trong tháng."""
    thang_loc = _chuan_hoa_thang(thang)
    chi_tiet_thang = (
        f" trong tháng {thang_loc.replace('-', '/')}" if thang_loc else ""
    )
    if nguon == NGUON_TAI_KHOAN_NGAN_HANG:
        try:
            so_con_lai = tinh_tknh_con_lai(loai_tru_ma, thang_loc)
        except Exception as e:
            raise RuntimeError("Không kiểm tra được số dư tài khoản ngân hàng.") from e
        if amount > so_con_lai:
            loai_tien = "Số tiền rút" if la_rut_nguon else "Số tiền chi"
            raise ValueError(
                f"{loai_tien} vượt quá số dư tài khoản ngân hàng{chi_tiet_thang}. Số tiền còn lại là "
                + f"{so_con_lai:,.0f} ₫.".replace(",", ".")
            )
        return
    if nguon == NGUON_VI_TIEN_MAT:
        try:
            so_con_lai = tinh_tien_mat_con_lai(loai_tru_ma, thang_loc)
        except Exception as e:
            raise RuntimeError("Không kiểm tra được số tiền mặt còn lại.") from e
        if amount > so_con_lai:
            loai_tien = "Số tiền rút" if la_rut_nguon else "Số tiền chi"
            raise ValueError(
                f"{loai_tien} vượt quá số tiền mặt hiện có{chi_tiet_thang}. Số tiền còn lại là "
                + f"{so_con_lai:,.0f} ₫.".replace(",", ".")
            )


def _so_du_nguon_tien(loai_tru_id: str | None = None) -> float:
    """Số dư Nguồn tiền = tổng Nạp tiền − tổng Rút tiền kênh Tiền mặt, bỏ dòng đồng bộ của chi tiêu đang xét."""
    q = phanquyen.loc_chu(
        supabase.table(BANG_DAU_TU).select(
            "id,linked_expense_id,category,action,total_amount"
        ),
        BANG_DAU_TU,
    )
    res = q.eq("category", "Tiền mặt").execute()
    nap = 0.0
    rut = 0.0
    for r in res.data or []:
        if loai_tru_id and (
            str(r.get("id") or "") == str(loai_tru_id)
            or str(r.get("linked_expense_id") or "") == str(loai_tru_id)
        ):
            continue
        act = (r.get("action") or "").strip()
        amount = _so(r.get("total_amount"))
        if act == "Nạp tiền":
            nap += amount
        elif act == "Rút tiền":
            rut += amount
    return nap - rut


def kiem_tra_nguon_tien_khi_sua(cu: dict | None, moi: dict | None) -> None:
    """Chặn giảm/xóa khoản Rút tiền về Nguồn tiền nếu làm số dư Nguồn tiền bị âm."""
    ma = str((cu or {}).get("id") or (moi or {}).get("id") or "")
    cu_rut = bool(cu) and (cu.get("category") or "").strip() == DANH_MUC_RUT_NGUON
    moi_rut = bool(moi) and (moi.get("category") or "").strip() == DANH_MUC_RUT_NGUON
    if not cu_rut and not moi_rut:
        return
    old_contrib = _so(cu.get("amount")) if cu_rut else 0.0
    new_contrib = _so(moi.get("amount")) if moi_rut else 0.0
    if new_contrib >= old_contrib:
        return
    try:
        so_du_khong_tinh_dong_nay = _so_du_nguon_tien(ma or None)
    except Exception as e:
        raise RuntimeError("Không kiểm tra được số dư Nguồn tiền.") from e
    hien_tai = so_du_khong_tinh_dong_nay + old_contrib
    sau = so_du_khong_tinh_dong_nay + new_contrib
    if sau < 0 and sau < hien_tai:
        raise ValueError(
            "Không thể giảm/xóa khoản Rút tiền về Nguồn tiền vì Nguồn tiền đã có khoản rút vượt quá số tiền nạp "
            f"(số dư sau thay đổi: {sau:,.0f} ₫). Hãy giảm hoặc xóa khoản rút ở Nguồn tiền trước.".replace(",", ".")
        )


def kiem_tra_giam_so_du_khi_sua(cu: dict | None, moi: dict | None) -> None:
    """Chặn giảm/xóa khoản nạp nếu làm số dư tiền mặt / TKNH âm thêm."""
    if not cu or (cu.get("record_type") or "").strip() != "income":
        return
    try:
        rows = _doc_dong_so_du()
    except Exception as e:
        raise RuntimeError(
            "Không kiểm tra được số dư tiền mặt / tài khoản ngân hàng."
        ) from e
    ma = str(cu.get("id") or "")
    rows_sau = [r for r in rows if str(r.get("id") or "") != ma]
    if moi is not None:
        dong_moi = dict(moi)
        # Bản ghi mới thiếu tx_date thì kế thừa tháng của bản ghi cũ để vẫn xét đúng tháng.
        if not str(dong_moi.get("tx_date") or "").strip() and cu.get("tx_date"):
            dong_moi["tx_date"] = cu.get("tx_date")
        rows_sau.append(dong_moi)
    cac_thang = set()
    for dong in (cu, moi):
        if not dong:
            continue
        thang = _thang_cua_dong(dong)
        if thang:
            cac_thang.add(thang)
    ds_thang = sorted(cac_thang) or [None]
    for thang in ds_thang:
        chi_tiet_thang = (
            f" trong tháng {thang.replace('-', '/')}" if thang else ""
        )
        for nguon, ten in (
            (NGUON_VI_TIEN_MAT, "tiền mặt"),
            (NGUON_TAI_KHOAN_NGAN_HANG, "tài khoản ngân hàng"),
        ):
            truoc = _tinh_so_du_tu_dong(rows, nguon, thang=thang)
            sau = _tinh_so_du_tu_dong(rows_sau, nguon, thang=thang)
            if sau < 0 and sau < truoc:
                so_sau = f"{sau:,.0f}".replace(",", ".")
                raise ValueError(
                    f"Không thể giảm/xóa khoản nạp vì số dư {ten} sẽ bị âm"
                    f"{chi_tiet_thang} (số dư sau thay đổi: {so_sau} ₫). "
                    "Hãy điều chỉnh chi tiêu trước."
                )


def tong_ngan_sach_chi_tieu(rut_dau_tu: list[dict]) -> float:
    """Ngân sách chi tiêu = tổng các khoản Rút tiền cho Chi tiêu (tiền mặt + TK ngân hàng)."""
    return sum(_so(w.get("amount")) for w in rut_dau_tu)


def doc_rut_dau_tu() -> list[dict]:
    q = phanquyen.loc_chu(
        supabase.table(BANG_DAU_TU).select(
            "id,tx_date,asset,cash_source,cash_purpose,total_amount,note"
        ),
        BANG_DAU_TU,
    )
    res = (
        q.eq("category", "Tiền mặt")
        .eq("action", "Rút tiền")
        .order("tx_date", desc=True)
        .execute()
    )
    ket_qua = []
    for r in res.data or []:
        purpose = (r.get("cash_purpose") or "").strip()
        if not _la_muc_dich_chi_tieu(purpose):
            continue
        ket_qua.append(
            {
                "id": r.get("id"),
                "tx_date": r.get("tx_date"),
                "source": r.get("cash_source") or r.get("asset") or "Sổ đầu tư",
                "purpose": r.get("cash_purpose"),
                "amount": _so(r.get("total_amount")),
                "note": r.get("note"),
                "sync_to_expense": True,
            }
        )
    return ket_qua


# --------------------------------------------------------------------------
# Đồng bộ hai chiều
# --------------------------------------------------------------------------
def _ma_bo_qua(source_ledger: str = "cash_flow") -> set[str]:
    try:
        res = supabase.table(BANG_BO_QUA).select("source_record_id").eq(
            "source_ledger", source_ledger
        ).execute()
        return {r.get("source_record_id") for r in (res.data or [])}
    except Exception as e:  # bảng có thể chưa được tạo
        print("Bỏ qua kiểm tra đồng bộ:", e)
        return set()


def _rut_khong_dong_bo() -> set[str]:
    """Khoản rút tiền mặt được đánh dấu không đẩy sang quỹ chi tiêu."""
    try:
        q = phanquyen.loc_chu(
            supabase.table("cash_flow_transactions").select("id"),
            "cash_flow_transactions",
        )
        res = q.eq("sync_to_expense", False).execute()
        return {r.get("id") for r in (res.data or [])}
    except Exception:
        return set()


def _dong_bo_rut_dau_tu() -> None:
    """Sổ đầu tư -> Chi tiêu: khoản Rút tiền (Tiền mặt) thành Nạp tiền vào quỹ."""
    try:
        rut = doc_rut_dau_tu()
        if not rut:
            return
        bo_qua = _ma_bo_qua("cash_flow") | _rut_khong_dong_bo()
        hien_co = {
            r.get("linked_cash_flow_id")
            for r in doc_chi_tieu()
            if r.get("record_type") == "income"
        }
        dong = []
        for w in rut:
            ma = w.get("id")
            if not ma or ma in bo_qua or ma in hien_co:
                continue
            dong.append(
                phanquyen.gan_chu(
                    {
                        "id": str(ma),
                        "tx_date": w.get("tx_date") or dt.date.today().isoformat(),
                        "record_type": "income",
                        "category": "Nạp tiền",
                        "tx_group": "Nạp tiền",
                        "title": "Rút tiền từ đầu tư · " + str(w.get("source") or ""),
                        "payment_source": _nguon_chi_tieu(w.get("purpose")),
                        "amount": w.get("amount") or 0,
                        "note": w.get("note") or w.get("purpose"),
                        "linked_cash_flow_id": str(ma),
                        "updated_at": dt.datetime.now().isoformat(timespec="seconds"),
                    },
                    BANG,
                )
            )
        if dong:
            supabase.table(BANG).insert(dong).execute()
    except Exception as e:
        print("Lỗi đồng bộ rút đầu tư -> chi tiêu:", e)


def _dong_bo_chuyen_dau_tu() -> None:
    """Chi tiêu -> Sổ đầu tư / Nguồn tiền: Chuyển đầu tư và Rút tiền về Nguồn tiền."""
    try:
        res = phanquyen.loc_chu(supabase.table(BANG).select("*"), BANG).execute()
        tat_ca = res.data or []
        ds = [
            tr
            for tr in tat_ca
            if tr.get("record_type") == "transfer_invest"
            or (tr.get("category") or "").strip() == DANH_MUC_RUT_NGUON
        ]
        q_da_tao = phanquyen.loc_chu(
            supabase.table(BANG_DAU_TU).select("id,linked_expense_id"),
            BANG_DAU_TU,
        )
        da_tao = (
            q_da_tao.eq("category", "Tiền mặt").execute().data or []
        )
        da_bo_qua = _ma_bo_qua("expense")
        now = dt.datetime.now().isoformat(timespec="seconds")
        dong = []
        for tr in ds:
            if tr["id"] in da_bo_qua:
                continue
            la_rut_nguon = (tr.get("category") or "").strip() == DANH_MUC_RUT_NGUON
            dong.append(
                phanquyen.gan_chu(
                    {
                        "id": str(tr["id"]),
                        "tx_date": tr.get("tx_date") or dt.date.today().isoformat(),
                        "category": "Tiền mặt",
                        "action": "Nạp tiền",
                        "asset": tr.get("payment_source") or "Quỹ chi tiêu",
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
                        "cash_source": tr.get("payment_source") or "Quỹ chi tiêu",
                        "cash_purpose": "Nạp thêm vốn",
                        "detail_summary": (
                            "Rút tiền từ Quản lý chi tiêu"
                            if la_rut_nguon
                            else "Chuyển từ Quản lý chi tiêu"
                        ),
                        "total_amount": _so(tr.get("amount")),
                        "yield_text": None,
                        "note": tr.get("note"),
                        "linked_expense_id": tr["id"],
                        "updated_at": now,
                    },
                    BANG_DAU_TU,
                )
            )
        if dong:
            supabase.table(BANG_DAU_TU).upsert(dong, on_conflict="id").execute()

        # Gỡ dòng đã đồng bộ nếu bản ghi Chi tiêu bị xóa hoặc đổi danh mục.
        active_ids = {str(tr["id"]) for tr in ds}
        can_xoa = [
            r["id"]
            for r in da_tao
            if r.get("linked_expense_id")
            and str(r.get("linked_expense_id")) not in active_ids
        ]
        if can_xoa:
            q_xoa = phanquyen.loc_chu(
                supabase.table(BANG_DAU_TU).delete(), BANG_DAU_TU
            )
            q_xoa.in_("id", can_xoa).execute()
    except Exception as e:
        print("Lỗi đồng bộ chuyển đầu tư -> sổ đầu tư:", e)


def _xoa_dong_nguon_tien_lien_ket(linked_cash_flow_id) -> None:
    """Chi tiêu -> Nguồn tiền: xóa dòng Nguồn tiền (Rút tiền) và metadata đã đồng bộ."""
    ma = str(linked_cash_flow_id or "").strip()
    if not ma:
        return
    try:
        phanquyen.loc_chu(
            supabase.table("cash_flow_transactions").delete(),
            "cash_flow_transactions",
        ).eq("id", ma).execute()
    except Exception as e:
        print("Không xóa được metadata Nguồn tiền liên kết:", e)
    try:
        q = phanquyen.loc_chu(supabase.table(BANG_DAU_TU).delete(), BANG_DAU_TU)
        q.eq("id", ma).eq("category", "Tiền mặt").eq("action", "Rút tiền").execute()
    except Exception as e:
        print("Không xóa được dòng Nguồn tiền liên kết:", e)


def _don_dong_nguon_tien_da_xoa_o_chi_tieu() -> None:
    """Dọn dòng Nguồn tiền còn sót của các khoản đã xóa bên Chi tiêu."""
    try:
        da_xoa = list(_ma_bo_qua("cash_flow"))
        if not da_xoa:
            return
        q = phanquyen.loc_chu(supabase.table(BANG_DAU_TU).delete(), BANG_DAU_TU)
        q.in_("id", da_xoa).eq("category", "Tiền mặt").eq(
            "action", "Rút tiền"
        ).execute()
        q_cf = phanquyen.loc_chu(
            supabase.table("cash_flow_transactions").delete(),
            "cash_flow_transactions",
        )
        q_cf.in_("id", da_xoa).execute()
    except Exception as e:
        print("Lỗi dọn dòng Nguồn tiền đã xóa ở Chi tiêu:", e)


def dong_bo_hai_chieu() -> None:
    _don_dong_nguon_tien_da_xoa_o_chi_tieu()
    _dong_bo_rut_dau_tu()
    _dong_bo_chuyen_dau_tu()


# --------------------------------------------------------------------------
# Chuẩn bị 1 dòng để ghi
# --------------------------------------------------------------------------
def chuan_bi_ghi(d: dict, cau_hinh: dict) -> dict:
    cat = (d.get("category") or "").strip()
    danh_muc = {r["name"]: r for r in cau_hinh["danh_muc"]}
    thong_tin_danh_muc = danh_muc.get(cat)
    if not thong_tin_danh_muc:
        raise ValueError("Danh mục không hợp lệ.")

    title = (d.get("title") or "").strip()
    if not title:
        raise ValueError("Chưa nhập nội dung khoản thu / chi.")

    amount = _so(d.get("amount"))
    if amount <= 0:
        raise ValueError("Số tiền phải lớn hơn 0.")

    ngay = (d.get("tx_date") or "").strip() or dt.date.today().isoformat()
    try:
        ngay_chuan = dt.date.fromisoformat(ngay).isoformat()
    except ValueError as e:
        raise ValueError("Ngày giao dịch không đúng định dạng YYYY-MM-DD.") from e
    thang_kiem_tra = ngay_chuan[:7]

    la_rut_nguon = cat == DANH_MUC_RUT_NGUON
    ma_loai_tru = (d.get("id") or "").strip() or None
    if la_rut_nguon:
        _kiem_tra_chi_nguon_tien(
            amount,
            NGUON_VI_TIEN_MAT,
            ma_loai_tru,
            la_rut_nguon=True,
            thang=thang_kiem_tra,
        )

    source = (d.get("payment_source") or "").strip()
    if source not in cau_hinh["nguon_tien"]:
        raise ValueError("Nguồn tiền không hợp lệ.")

    # Không cho chi vượt số dư nguồn tiền trong tháng giao dịch: tiền mặt và TKNH.
    if thong_tin_danh_muc["record_type"] == "expense":
        if source == NGUON_VI_TIEN_MAT and not la_rut_nguon:
            _kiem_tra_chi_nguon_tien(
                amount,
                NGUON_VI_TIEN_MAT,
                ma_loai_tru,
                thang=thang_kiem_tra,
            )
        elif source == NGUON_TAI_KHOAN_NGAN_HANG:
            _kiem_tra_chi_nguon_tien(
                amount,
                NGUON_TAI_KHOAN_NGAN_HANG,
                ma_loai_tru,
                la_rut_nguon=la_rut_nguon,
                thang=thang_kiem_tra,
            )

    nhom = (d.get("tx_group") or "").strip()
    if nhom not in cau_hinh["nhom"]:
        nhom = thong_tin_danh_muc.get("default_group")
    if nhom not in cau_hinh["nhom"]:
        raise ValueError("Chưa cấu hình phân nhóm mặc định cho danh mục.")

    return {
        "id": (d.get("id") or "").strip() or str(uuid.uuid4()),
        "tx_date": ngay_chuan,
        "record_type": thong_tin_danh_muc["record_type"],
        "category": cat,
        "tx_group": nhom,
        "title": title,
        "payment_source": source,
        "amount": round(amount, 2),
        "note": (d.get("note") or "").strip() or None,
        "linked_cash_flow_id": d.get("linked_cash_flow_id") or None,
        "updated_at": dt.datetime.now().isoformat(timespec="seconds"),
    }


# --------------------------------------------------------------------------
# Routes
# --------------------------------------------------------------------------
@bp.route("/")
@phanquyen.yeu_cau_quyen("expense-manager", "view")
def trang_chu():
    # ?embed=1: chỉ trả phần nội dung để nhúng vào trang Sổ đầu tư
    return render_template("quanlychitieu.html", embed=request.args.get("embed") == "1")


@bp.route("/api/data")
@phanquyen.yeu_cau_quyen("expense-manager", "view")
def api_data():
    try:
        dong_bo_hai_chieu()
        cau_hinh = doc_cau_hinh()
        rut_dau_tu = doc_rut_dau_tu()
        return jsonify(
            {
                "ok": True,
                "records": doc_chi_tieu(),
                "budgets": doc_ngan_sach(),
                "ngan_sach_chi_tieu": tong_ngan_sach_chi_tieu(rut_dau_tu),
                "tien_mat_con_lai": tinh_tien_mat_con_lai(),
                "withdrawn_invest": rut_dau_tu,
                "meta": dict(cau_hinh, ngan_sach_mac_dinh=NGAN_SACH_MAC_DINH),
            }
        )
    except Exception as e:
        return jsonify({"ok": False, "error": f"Không đọc được dữ liệu: {e}"}), 500


@bp.route("/api/records", methods=["POST"])
@phanquyen.yeu_cau_quyen("expense-manager", "create")
def api_them():
    try:
        du_lieu = request.get_json(silent=True) or {}
        # Chống ghi trùng khi client gửi lại cùng một yêu cầu tạo mới (bấm Save/Enter lần nữa, mạng chậm).
        ma_gui = str(du_lieu.get("id") or "").strip()
        if ma_gui:
            da_co = (
                phanquyen.loc_chu(supabase.table(BANG).select("*"), BANG)
                .eq("id", ma_gui)
                .limit(1)
                .execute()
                .data
            )
            if da_co:
                return jsonify({"ok": True, "record": _chuan_hoa(da_co[0]), "trung": True})
        row = chuan_bi_ghi(du_lieu, doc_cau_hinh())
        row = phanquyen.gan_chu(row, BANG)
        res = supabase.table(BANG).insert(row).execute()
        dong_bo_hai_chieu()
        return jsonify({"ok": True, "record": _chuan_hoa(res.data[0])})
    except ValueError as e:
        return jsonify({"ok": False, "error": str(e)}), 400
    except Exception as e:
        return jsonify({"ok": False, "error": f"Không lưu được: {e}"}), 500


@bp.route("/api/records/<ma>", methods=["PATCH", "PUT"])
@phanquyen.yeu_cau_quyen("expense-manager", "edit")
def api_sua(ma: str):
    try:
        payload = request.get_json(silent=True) or {}
        payload["id"] = ma
        row = chuan_bi_ghi(payload, doc_cau_hinh())
        cu = (
            phanquyen.loc_chu(supabase.table(BANG).select("*"), BANG)
            .eq("id", ma)
            .execute()
            .data
            or []
        )
        if cu and not phanquyen.la_chu(cu[0], BANG):
            return jsonify({"ok": False, "error": "Không tìm thấy giao dịch."}), 404
        kiem_tra_giam_so_du_khi_sua(cu[0] if cu else None, row)
        kiem_tra_nguon_tien_khi_sua(cu[0] if cu else None, row)
        row.pop("id", None)
        res = phanquyen.loc_chu(
            supabase.table(BANG).update(row), BANG
        ).eq("id", ma).execute()
        if not res.data:
            return jsonify({"ok": False, "error": "Không tìm thấy giao dịch."}), 404
        dong_bo_hai_chieu()
        return jsonify({"ok": True, "record": _chuan_hoa(res.data[0])})
    except ValueError as e:
        return jsonify({"ok": False, "error": str(e)}), 400
    except Exception as e:
        return jsonify({"ok": False, "error": f"Không cập nhật được: {e}"}), 500


def xoa_chi_tieu(ma: str) -> None:
    cu = (
        phanquyen.loc_chu(supabase.table(BANG).select("*"), BANG)
        .eq("id", ma)
        .execute()
        .data
        or []
    )
    if cu and not phanquyen.la_chu(cu[0], BANG):
        raise LookupError("Không tìm thấy giao dịch.")
    res = (
        phanquyen.loc_chu(supabase.table(BANG).delete(), BANG)
        .eq("id", ma)
        .execute()
    )
    if not res.data:
        raise LookupError("Không tìm thấy giao dịch.")

    if cu:
        r = cu[0]
        if r.get("record_type") == "transfer_invest":
            phanquyen.loc_chu(
                supabase.table(BANG_DAU_TU).delete(), BANG_DAU_TU
            ).eq("id", ma).execute()
        if r.get("linked_cash_flow_id"):
            linked_id = str(r["linked_cash_flow_id"])
            _xoa_dong_nguon_tien_lien_ket(linked_id)
            supabase.table(BANG_BO_QUA).upsert(
                [
                    {
                        "source_ledger": "cash_flow",
                        "source_record_id": linked_id,
                    }
                ],
                on_conflict="source_ledger,source_record_id",
            ).execute()


@bp.route("/api/records/<ma>", methods=["DELETE"])
@phanquyen.yeu_cau_quyen("expense-manager", "delete")
def api_xoa(ma: str):
    try:
        cu = (
            phanquyen.loc_chu(supabase.table(BANG).select("*"), BANG)
            .eq("id", ma)
            .execute()
            .data
            or []
        )
        if cu and not phanquyen.la_chu(cu[0], BANG):
            return jsonify({"ok": False, "error": "Không tìm thấy giao dịch."}), 404
        if cu and (cu[0].get("record_type") or "").strip() == "income":
            kiem_tra_giam_so_du_khi_sua(cu[0], None)
        if cu and (cu[0].get("category") or "").strip() == DANH_MUC_RUT_NGUON:
            kiem_tra_nguon_tien_khi_sua(cu[0], None)
        res = (
            phanquyen.loc_chu(supabase.table(BANG).delete(), BANG)
            .eq("id", ma)
            .execute()
        )
        if not res.data:
            return jsonify({"ok": False, "error": "Không tìm thấy giao dịch."}), 404

        if cu:
            r = cu[0]
            if r.get("record_type") == "transfer_invest" or (
                r.get("category") or ""
            ).strip() == DANH_MUC_RUT_NGUON:
                q_dt = phanquyen.loc_chu(
                    supabase.table(BANG_DAU_TU).delete(), BANG_DAU_TU
                )
                q_dt.eq("id", ma).execute()
            if r.get("linked_cash_flow_id"):
                supabase.table(BANG_BO_QUA).upsert(
                    [
                        {
                            "source_ledger": "cash_flow",
                            "source_record_id": r["linked_cash_flow_id"],
                        }
                    ],
                    on_conflict="source_ledger,source_record_id",
                ).execute()

        return jsonify({"ok": True})
    except ValueError as e:
        return jsonify({"ok": False, "error": str(e)}), 400
    except Exception as e:
        return jsonify({"ok": False, "error": f"Không xóa được: {e}"}), 500


@bp.route("/api/budget", methods=["PUT", "POST"])
@phanquyen.yeu_cau_quyen("expense-manager", "edit")
def api_ngan_sach():
    try:
        d = request.get_json(silent=True) or {}
        thang = (d.get("budget_month") or "").strip()
        if not re.fullmatch(r"\d{4}/(0[1-9]|1[0-2])", thang):
            return jsonify({"ok": False, "error": "Tháng ngân sách không hợp lệ (YYYY/MM)."}), 400
        han_muc = _so(d.get("limit_amount"))
        if han_muc <= 0:
            return jsonify({"ok": False, "error": "Hạn mức phải lớn hơn 0."}), 400

        dong = {
            "budget_month": thang,
            "limit_amount": round(han_muc, 2),
            "updated_at": dt.datetime.now().isoformat(timespec="seconds"),
        }
        if phanquyen.co_cot_chu(BANG_NGAN_SACH):
            chu = phanquyen.chu_so_huu_hien_tai()
            if chu:
                dong["owner_username"] = chu
            supabase.table(BANG_NGAN_SACH).upsert(
                [dong], on_conflict="budget_month,owner_username"
            ).execute()
        else:
            supabase.table(BANG_NGAN_SACH).upsert(
                [dong], on_conflict="budget_month"
            ).execute()
        return jsonify({"ok": True, "budgets": doc_ngan_sach()})
    except Exception as e:
        return jsonify({"ok": False, "error": f"Không lưu được ngân sách: {e}"}), 500
