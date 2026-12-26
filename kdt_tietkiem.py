# -*- coding: utf-8 -*-
# File: kdt_tietkiem.py
# Nghiệp vụ và route riêng kênh đầu tư Tiết kiệm của Sổ Đầu Tư.
# Các route /sodautu/... vẫn giữ nguyên URL/endpoint: route lãi thực lãnh được
# khai báo vào blueprint chung qua dang_ky_route(); route /api/data, /api/records
# dùng chung vẫn nằm ở sodautu.py.
# Module này giữ phần riêng của Tiết kiệm:
#   - Hành động, dò các cột mở rộng (actual_interest, due_date,
#     settlement_status, settlement_date)
#   - Chuẩn hoá dữ liệu ghi và mô tả/hiệu suất giao dịch Tiết kiệm
#   - Cập nhật lãi thực lãnh
# Dữ liệu: Supabase — investment_transactions.

from __future__ import annotations

import datetime as dt

from flask import jsonify, request

import phanquyen

BANG = "investment_transactions"
KENH = "Tiết kiệm"
HANH_DONG = ["Gửi mới", "Rút gốc", "Nhận lãi"]

# --- Dò cột tuỳ chọn (chỉ dò 1 lần) ---
_co_actual_interest: bool | None = None
_co_due_date: bool | None = None
_co_settlement_status: bool | None = None
_co_settlement_date: bool | None = None


def co_actual_interest(supabase) -> bool:
    """Cột actual_interest có tồn tại không (xem db/them_cot_actual_interest.sql)."""
    global _co_actual_interest
    if _co_actual_interest is None:
        try:
            supabase.table(BANG).select("actual_interest").limit(1).execute()
            _co_actual_interest = True
        except Exception:
            _co_actual_interest = False
    return _co_actual_interest


def co_due_date(supabase) -> bool:
    """Cột due_date có tồn tại không (xem db/them_cot_due_date.sql)."""
    global _co_due_date
    if _co_due_date is None:
        try:
            supabase.table(BANG).select("due_date").limit(1).execute()
            _co_due_date = True
        except Exception:
            _co_due_date = False
    return _co_due_date


def co_settlement_status(supabase) -> bool:
    """Cột settlement_status có tồn tại không (xem db/them_cot_settlement_status.sql)."""
    global _co_settlement_status
    if _co_settlement_status is None:
        try:
            supabase.table(BANG).select("settlement_status").limit(1).execute()
            _co_settlement_status = True
        except Exception:
            _co_settlement_status = False
    return _co_settlement_status


def co_settlement_date(supabase) -> bool:
    """Cột settlement_date có tồn tại không (xem db/them_cot_settlement_date.sql)."""
    global _co_settlement_date
    if _co_settlement_date is None:
        try:
            supabase.table(BANG).select("settlement_date").limit(1).execute()
            _co_settlement_date = True
        except Exception:
            _co_settlement_date = False
    return _co_settlement_date


# --------------------------------------------------------------------------
# Định dạng / đọc số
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


def _so_nguyen(v):
    s = _so(v)
    return None if s is None else int(s)


# --------------------------------------------------------------------------
# Chuẩn hoá giao dịch Tiết kiệm
# --------------------------------------------------------------------------
def tao_mo_ta(row: dict) -> str | None:
    """Mô tả giao dịch Tiết kiệm; trả None nếu không phải kênh Tiết kiệm."""
    if (row.get("category") or "").strip() != KENH:
        return None
    act = (row.get("action") or "").strip()
    return _gop(
        f"{act} {_tien(row.get('total_amount') or 0)} ₫",
        row.get("institution_name"),
        f"kỳ hạn {row['term_months']} tháng" if row.get("term_months") else None,
        f"{_phan_tram(row['interest_rate'])}%/năm" if row.get("interest_rate") else None,
        row.get("renewal_type"),
    )


def tao_hieu_suat(row: dict) -> str | None:
    """Hiệu suất hiển thị cho giao dịch Tiết kiệm."""
    if (row.get("category") or "").strip() != KENH:
        return None
    if row.get("interest_rate"):
        return f"{_phan_tram(row['interest_rate'])}%/năm"
    return None


def gan_truong_tuy_chon_mac_dinh(
    row: dict,
    *,
    co_actual_interest_flag: bool,
    co_due_date_flag: bool,
    co_settlement_status_flag: bool,
    co_settlement_date_flag: bool,
) -> None:
    """Thêm các cột mở rộng ở trạng thái rỗng nếu DB đã có cột."""
    if co_due_date_flag:
        row["due_date"] = None
    if co_settlement_status_flag:
        row["settlement_status"] = None
    if co_settlement_date_flag:
        row["settlement_date"] = None
    if co_actual_interest_flag:
        row["actual_interest"] = None


def chuan_bi_ghi(
    row: dict,
    d: dict,
    *,
    co_actual_interest_flag: bool,
    co_due_date_flag: bool,
    co_settlement_status_flag: bool,
    co_settlement_date_flag: bool,
) -> dict:
    """Điền các trường nghiệp vụ Tiết kiệm vào `row` đã chuẩn hoá chung."""
    raw_lai_thuc_lanh = d.get("actual_interest")
    lai_thuc_lanh = _so(raw_lai_thuc_lanh)
    if raw_lai_thuc_lanh not in (None, "") and lai_thuc_lanh is None:
        raise ValueError("Lãi thực lãnh phải là số hợp lệ.")
    if lai_thuc_lanh is not None and lai_thuc_lanh < 0:
        raise ValueError("Lãi thực lãnh không thể là số âm.")
    if co_actual_interest_flag:
        row["actual_interest"] = lai_thuc_lanh
    elif lai_thuc_lanh is not None:
        raise ValueError("Cần chạy db/them_cot_actual_interest.sql để lưu lãi thực lãnh.")

    row.update(
        institution_name=(d.get("institution_name") or "").strip() or None,
        term_months=_so_nguyen(d.get("term_months")),
        interest_rate=_so(d.get("interest_rate")),
        renewal_type=(d.get("renewal_type") or "").strip() or None,
        total_amount=_so(d.get("total_amount")) or 0,
    )

    raw_due = d.get("due_date")
    if raw_due not in (None, ""):
        if not co_due_date_flag:
            raise ValueError("Cần chạy db/them_cot_due_date.sql để lưu ngày đáo hạn.")
        try:
            row["due_date"] = dt.date.fromisoformat(
                str(raw_due).strip().replace("/", "-")
            ).isoformat()
        except ValueError as e:
            raise ValueError("Ngày đáo hạn không đúng định dạng YYYY-MM-DD.") from e
    elif co_due_date_flag:
        row["due_date"] = None

    raw_tt = d.get("settlement_status")
    if raw_tt not in (None, ""):
        if not co_settlement_status_flag:
            raise ValueError("Cần chạy db/them_cot_settlement_status.sql để lưu trạng thái tất toán.")
        tt = str(raw_tt).strip()
        if tt not in ("Chưa tất toán", "Đã tất toán"):
            raise ValueError("Trạng thái tất toán chỉ nhận 'Chưa tất toán' hoặc 'Đã tất toán'.")
        row["settlement_status"] = tt
    elif co_settlement_status_flag:
        row["settlement_status"] = None

    raw_ngay_tt = d.get("settlement_date")
    if raw_ngay_tt not in (None, ""):
        if not co_settlement_date_flag:
            raise ValueError("Cần chạy db/them_cot_settlement_date.sql để lưu ngày tất toán.")
        try:
            row["settlement_date"] = dt.date.fromisoformat(
                str(raw_ngay_tt).strip().replace("/", "-")
            ).isoformat()
        except ValueError as e:
            raise ValueError("Ngày tất toán không đúng định dạng YYYY-MM-DD.") from e
    elif co_settlement_date_flag:
        row["settlement_date"] = None

    return row


def cap_nhat_lai_thuc_lanh(supabase, ma: str, payload) -> dict | None:
    """Cập nhật actual_interest cho một giao dịch Tiết kiệm; trả record hoặc None."""
    if not isinstance(payload, dict):
        raise ValueError("Dữ liệu lãi thực lãnh không hợp lệ.")
    if "actual_interest" not in payload:
        raise ValueError("Thiếu số tiền lãi thực lãnh.")
    raw = payload.get("actual_interest")
    gia_tri = _so(raw)
    if raw not in (None, "") and gia_tri is None:
        raise ValueError("Lãi thực lãnh phải là số hợp lệ.")
    if gia_tri is not None and gia_tri < 0:
        raise ValueError("Lãi thực lãnh không thể là số âm.")

    q = supabase.table(BANG).update(
        {
            "actual_interest": gia_tri,
            "updated_at": dt.datetime.now().isoformat(timespec="seconds"),
        }
    )
    res = phanquyen.loc_chu(q, BANG).eq("id", ma).eq("category", KENH).execute()
    return res.data[0] if res.data else None


# --------------------------------------------------------------------------
# Route riêng kênh Tiết kiệm (đăng ký vào blueprint Sổ đầu tư)
# --------------------------------------------------------------------------
def dang_ky_route(
    bp,
    *,
    lay_supabase,
    kiem_tra_co_actual_interest,
    chuan_hoa_doc,
) -> None:
    """Khai báo route cập nhật lãi thực lãnh, giữ nguyên URL /sodautu/..."""

    @phanquyen.yeu_cau_quyen("investment-ledger", "edit")
    def api_sua_lai_thuc_lanh(ma: str):
        if not kiem_tra_co_actual_interest():
            return jsonify({
                "ok": False,
                "error": "Cần chạy db/them_cot_actual_interest.sql rồi khởi động lại ứng dụng.",
            }), 503
        try:
            payload = request.get_json(silent=True) or {}
            record = cap_nhat_lai_thuc_lanh(lay_supabase(), ma, payload)
            if not record:
                return jsonify({"ok": False, "error": "Không tìm thấy giao dịch Tiết kiệm."}), 404
            return jsonify({"ok": True, "record": chuan_hoa_doc(record)})
        except ValueError as e:
            return jsonify({"ok": False, "error": str(e)}), 400
        except Exception as e:
            return jsonify({"ok": False, "error": f"Không cập nhật được lãi thực lãnh: {e}"}), 500

    bp.add_url_rule(
        "/api/records/<ma>/actual-interest",
        endpoint="api_sua_lai_thuc_lanh",
        view_func=api_sua_lai_thuc_lanh,
        methods=["PATCH"],
    )
