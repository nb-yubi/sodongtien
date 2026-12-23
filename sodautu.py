# -*- coding: utf-8 -*-
# File: sodautu.py
# Màn hình "Sổ Đầu Tư — Quản Lý Danh Mục" theo docs/1.sodautu_quanlydanhmuc.md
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

import price_source
from db_connection import supabase

bp = Blueprint("sodautu", __name__)

BANG = "investment_transactions"
BANG_GIA = "stock_market_prices"

KENH = ["Cổ phiếu", "Tiết kiệm", "Chứng chỉ quỹ", "Tự động sinh lời", "Tiền mặt"]

MUC_DICH_KENH = {
    "Đầu Tư Cổ Phiếu": "Cổ phiếu",
    "Gửi Tiết Kiệm": "Tiết kiệm",
    "Chứng Chỉ Quỹ": "Chứng chỉ quỹ",
    "Tự Động Sinh Lời": "Tự động sinh lời",
}

HANH_DONG = {
    "Cổ phiếu": ["Mua", "Bán", "Cổ tức", "Rút tiền"],
    "Tiết kiệm": ["Gửi mới", "Rút gốc", "Nhận lãi"],
    "Chứng chỉ quỹ": ["Mua", "Bán", "Nhận lãi"],
    "Tự động sinh lời": ["Nạp tiền", "Rút tiền", "Nhận lãi", "Tái đầu tư"],
    "Tiền mặt": ["Nạp tiền", "Rút tiền", "Tái đầu tư"],
}

BANG_DONG_TIEN = "cash_flow_transactions"
NGUON_GOC_TU_CO_PHIEU = "Từ Cổ Phiếu"

PHI_MAC_DINH = {("Cổ phiếu", "Mua"): 0.15, ("Cổ phiếu", "Bán"): 0.25}
PHI_MAC_DINH_KHAC = 0.50

COT_SO = (
    "quantity", "unit_price", "fee_pct", "fee_amount", "ref_price",
    "interest_rate", "actual_interest", "total_amount",
)

# --- Dò cột tuỳ chọn (chỉ dò 1 lần) ---
_co_use_cash: bool | None = None
_co_actual_interest: bool | None = None
_co_due_date: bool | None = None
_co_settlement_status: bool | None = None
_co_settlement_date: bool | None = None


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
    global _co_actual_interest
    if _co_actual_interest is None:
        try:
            supabase.table(BANG).select("actual_interest").limit(1).execute()
            _co_actual_interest = True
        except Exception:
            _co_actual_interest = False
    return _co_actual_interest


def co_due_date() -> bool:
    """Cột due_date có tồn tại không (xem db/them_cot_due_date.sql)."""
    global _co_due_date
    if _co_due_date is None:
        try:
            supabase.table(BANG).select("due_date").limit(1).execute()
            _co_due_date = True
        except Exception:
            _co_due_date = False
    return _co_due_date


def co_settlement_status() -> bool:
    """Cột settlement_status có tồn tại không (xem db/them_cot_settlement_status.sql)."""
    global _co_settlement_status
    if _co_settlement_status is None:
        try:
            supabase.table(BANG).select("settlement_status").limit(1).execute()
            _co_settlement_status = True
        except Exception:
            _co_settlement_status = False
    return _co_settlement_status


def co_settlement_date() -> bool:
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
    # Cổ phiếu: "Nhận lãi" chính là cổ tức -> hiển thị thành hành động "Cổ tức".
    if ket_qua.get("category") == "Cổ phiếu" and ket_qua.get("action") == "Nhận lãi":
        ket_qua["action"] = "Cổ tức"
        mo_ta = ket_qua.get("detail_summary") or ""
        if mo_ta.startswith("Nhận lãi"):
            ket_qua["detail_summary"] = "Cổ tức tiền mặt" + mo_ta[len("Nhận lãi"):]
    return ket_qua


def loai_bo_giao_dich_dau_tu_dong_bo_hien_co() -> int:
    """Xóa dòng đầu tư giả được tạo trước đó từ Rút tiền Nguồn tiền."""
    try:
        res = supabase.table(BANG).select(
            "id,category,action,linked_cash_flow_id,detail_summary,note"
        ).execute()
        ids = [
            r.get("id")
            for r in (res.data or [])
            if r.get("id")
            and not (
                (r.get("category") or "").strip() == "Cổ phiếu"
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
        supabase.table(BANG).delete().in_("id", ids).execute()
        return len(ids)
    except Exception as e:
        print("Không dọn được dòng đầu tư đồng bộ cũ:", e)
        return 0


def doc_giao_dich() -> list[dict]:
    res = (
        supabase.table(BANG)
        .select("*")
        .order("tx_date", desc=True)
        .order("created_at", desc=True)
        .execute()
    )
    rows = res.data or []
    lien_ket = {
        str(r.get("linked_cash_flow_id"))
        for r in rows
        if (r.get("category") or "").strip() == "Cổ phiếu"
        and (r.get("action") or "").strip() == "Rút tiền"
        and r.get("linked_cash_flow_id")
    }
    ket_qua = []
    for r in rows:
        dong = _chuan_hoa_doc(r)
        if str(r.get("id") or "") in lien_ket:
            dong["tu_rut_co_phieu"] = True
        ket_qua.append(dong)
    return ket_qua


def doc_so_du_nguon_tien(loai_tru_ma: str | None = None) -> float:
    """Số tiền còn lại của Nguồn tiền = tổng Nạp tiền − tổng Rút tiền kênh Tiền mặt."""
    res = (
        supabase.table(BANG)
        .select("id,category,action,total_amount")
        .eq("category", "Tiền mặt")
        .execute()
    )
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
        res = supabase.table(BANG).select(cot).execute()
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
            if kenh == "Cổ phiếu" and act == "Rút tiền":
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
    res = supabase.table(BANG_GIA).select("*").execute()
    return {
        r["ticker"]: {
            "current_price": _so(r.get("current_price")) or 0.0,
            "price_source": r.get("price_source") or "Thủ công",
            "updated_at": r.get("updated_at"),
        }
        for r in (res.data or [])
    }


# --------------------------------------------------------------------------
# Chuẩn bị 1 dòng để ghi xuống DB (tính phí, tổng tiền, mô tả, hiệu suất)
# --------------------------------------------------------------------------
def _tao_mo_ta(row: dict) -> str:
    cat, act = row["category"], row["action"]

    if cat == "Cổ phiếu" and act == "Rút tiền":
        return _gop(f"Rút tiền {_tien(row['total_amount'] or 0)} ₫", NGUON_GOC_TU_CO_PHIEU)

    if cat in ("Cổ phiếu", "Chứng chỉ quỹ") and act in ("Mua", "Bán"):
        don_vi = "CP" if cat == "Cổ phiếu" else "CCQ"
        return _gop(
            f"{act} {_tien(row['quantity'] or 0)} {don_vi}",
            f"giá {_tien(row['unit_price'] or 0)} ₫",
            f"phí {_phan_tram(row['fee_pct'] or 0)}% ({_tien(row['fee_amount'] or 0)} ₫)",
        )

    if act == "Nhận lãi":
        if cat == "Cổ phiếu":
            so_luong = _so(row.get("quantity")) or 0
            if so_luong > 0 and not (_so(row.get("total_amount")) or 0):
                return _gop(f"Cổ tức cổ phiếu {_tien(so_luong)} CP")
            return _gop("Cổ tức tiền mặt", f"{_tien(row['total_amount'] or 0)} ₫")
        return _gop("Nhận lãi", f"{_tien(row['total_amount'] or 0)} ₫", row.get("institution_name"))

    if cat == "Tiết kiệm":
        return _gop(
            f"{act} {_tien(row['total_amount'] or 0)} ₫",
            row.get("institution_name"),
            f"kỳ hạn {row['term_months']} tháng" if row.get("term_months") else None,
            f"{_phan_tram(row['interest_rate'])}%/năm" if row.get("interest_rate") else None,
            row.get("renewal_type"),
        )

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
    cat, act = row["category"], row["action"]
    if cat in ("Cổ phiếu", "Chứng chỉ quỹ") and act in ("Mua", "Bán"):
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

    la_rut_co_phieu = cat == "Cổ phiếu" and act == "Rút tiền"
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
    if co_due_date():
        row["due_date"] = None
    if co_settlement_status():
        row["settlement_status"] = None
    if co_settlement_date():
        row["settlement_date"] = None
    if co_use_cash():
        row["use_cash"] = bool(d.get("use_cash"))
    if cat == "Tiết kiệm":
        raw_lai_thuc_lanh = d.get("actual_interest")
        lai_thuc_lanh = _so(raw_lai_thuc_lanh)
        if raw_lai_thuc_lanh not in (None, "") and lai_thuc_lanh is None:
            raise ValueError("Lãi thực lãnh phải là số hợp lệ.")
        if lai_thuc_lanh is not None and lai_thuc_lanh < 0:
            raise ValueError("Lãi thực lãnh không thể là số âm.")
        if co_actual_interest():
            row["actual_interest"] = lai_thuc_lanh
        elif lai_thuc_lanh is not None:
            raise ValueError("Cần chạy db/them_cot_actual_interest.sql để lưu lãi thực lãnh.")
    elif co_actual_interest():
        row["actual_interest"] = None

    # --- Nhóm Cổ phiếu / Chứng chỉ quỹ ---
    if cat in ("Cổ phiếu", "Chứng chỉ quỹ"):
        if act in ("Mua", "Bán"):
            qty = _so(d.get("quantity")) or 0
            gia = _so(d.get("unit_price")) or 0
            if qty <= 0 or gia <= 0:
                raise ValueError("Số lượng và giá phải lớn hơn 0.")

            phi = _so(d.get("fee_pct"))
            if phi is None:
                phi = PHI_MAC_DINH.get((cat, act), PHI_MAC_DINH_KHAC)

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
        elif la_rut_co_phieu:
            tong = _so(d.get("total_amount")) or 0
            if tong <= 0:
                raise ValueError("Số tiền rút phải lớn hơn 0.")
            so_du_kenh = doc_so_du_tien_mat_theo_kenh(ma_loai_tru).get("Cổ phiếu", 0.0)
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
            if co_use_cash():
                row["use_cash"] = False
        elif act == "Cổ tức":
            # Cổ tức tiền mặt (total_amount) hoặc cổ tức bằng cổ phiếu (quantity).
            qty = _so(d.get("quantity")) or 0
            tong = _so(d.get("total_amount")) or 0
            if qty <= 0 and tong <= 0:
                raise ValueError("Nhập số tiền cổ tức hoặc số lượng cổ phiếu được nhận.")
            if tong > 0:
                row["total_amount"] = tong
            else:
                row.update(quantity=qty, total_amount=0.0)
        else:  # Nhận lãi (lãi quỹ)
            row["total_amount"] = _so(d.get("total_amount")) or 0

    # --- Nhóm Tiết kiệm: amount do người dùng nhập ---
    elif cat == "Tiết kiệm":
        row.update(
            institution_name=(d.get("institution_name") or "").strip() or None,
            term_months=_so_nguyen(d.get("term_months")),
            interest_rate=_so(d.get("interest_rate")),
            renewal_type=(d.get("renewal_type") or "").strip() or None,
            total_amount=_so(d.get("total_amount")) or 0,
        )
        raw_due = d.get("due_date")
        if raw_due not in (None, ""):
            if not co_due_date():
                raise ValueError("Cần chạy db/them_cot_due_date.sql để lưu ngày đáo hạn.")
            try:
                row["due_date"] = dt.date.fromisoformat(
                    str(raw_due).strip().replace("/", "-")
                ).isoformat()
            except ValueError as e:
                raise ValueError("Ngày đáo hạn không đúng định dạng YYYY-MM-DD.") from e
        elif co_due_date():
            row["due_date"] = None
        raw_tt = d.get("settlement_status")
        if raw_tt not in (None, ""):
            if not co_settlement_status():
                raise ValueError("Cần chạy db/them_cot_settlement_status.sql để lưu trạng thái tất toán.")
            tt = str(raw_tt).strip()
            if tt not in ("Chưa tất toán", "Đã tất toán"):
                raise ValueError("Trạng thái tất toán chỉ nhận 'Chưa tất toán' hoặc 'Đã tất toán'.")
            row["settlement_status"] = tt
        elif co_settlement_status():
            row["settlement_status"] = None
        raw_ngay_tt = d.get("settlement_date")
        if raw_ngay_tt not in (None, ""):
            if not co_settlement_date():
                raise ValueError("Cần chạy db/them_cot_settlement_date.sql để lưu ngày tất toán.")
            try:
                row["settlement_date"] = dt.date.fromisoformat(
                    str(raw_ngay_tt).strip().replace("/", "-")
                ).isoformat()
            except ValueError as e:
                raise ValueError("Ngày tất toán không đúng định dạng YYYY-MM-DD.") from e
        elif co_settlement_date():
            row["settlement_date"] = None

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
        ma = asset.upper()
        so_ban_moi = _so(d.get("quantity")) or 0
        ma_ngoai_le = ma_loai_tru

        try:
            records = supabase.table(BANG).select(
                "id,category,asset,action,quantity,total_amount"
            ).execute().data or []
        except Exception as e:
            raise ValueError("Không thể kiểm tra số lượng cổ phiếu đang nắm giữ.") from e

        mua_va_co_tuc = 0.0
        da_ban = 0.0
        for r in records:
            if (r.get("category") or "").strip() != "Cổ phiếu":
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
# --------------------------------------------------------------------------
def _tao_dong_nguon_tien_cho_rut_co_phieu(row_a: dict) -> str:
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
    if co_use_cash():
        dong_tien_mat["use_cash"] = False

    supabase.table(BANG).insert(dong_tien_mat).execute()
    try:
        supabase.table(BANG_DONG_TIEN).insert(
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
            }
        ).execute()
    except Exception:
        supabase.table(BANG).delete().eq("id", ma).execute()
        raise
    return ma


def _cap_nhat_dong_nguon_tien_cho_rut_co_phieu(ma: str, row_a: dict) -> None:
    now = dt.datetime.now().isoformat(timespec="seconds")
    ghi_chu = row_a.get("note")
    so_tien = round(float(row_a.get("total_amount") or 0), 2)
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
    ).eq("id", ma).execute()
    supabase.table(BANG_DONG_TIEN).update(
        {
            "tx_date": row_a["tx_date"],
            "source_account": NGUON_GOC_TU_CO_PHIEU,
            "amount": so_tien,
            "note": ghi_chu,
            "updated_at": now,
        }
    ).eq("id", ma).execute()


def _xoa_dong_nguon_tien_cho_rut_co_phieu(ma: str) -> None:
    if not ma:
        return
    try:
        supabase.table(BANG_DONG_TIEN).delete().eq("id", ma).execute()
    except Exception as e:
        print("Không xóa được metadata Nguồn tiền của Rút tiền Cổ phiếu:", e)
    try:
        supabase.table(BANG).delete().eq("id", ma).eq("category", "Tiền mặt").execute()
    except Exception as e:
        print("Không xóa được dòng Nguồn tiền của Rút tiền Cổ phiếu:", e)


def _la_dong_tien_mat_sinh_tu_rut_co_phieu(ma: str) -> bool:
    """Dòng Tiền mặt có phải bản đồng bộ của Rút tiền Cổ phiếu không."""
    try:
        res = (
            supabase.table(BANG)
            .select("id")
            .eq("linked_cash_flow_id", ma)
            .eq("category", "Cổ phiếu")
            .eq("action", "Rút tiền")
            .limit(1)
            .execute()
        )
        return bool(res.data)
    except Exception:
        return False


def _la_rut_tien_co_phieu(row: dict | None) -> bool:
    if not row:
        return False
    return (
        (row.get("category") or "").strip() == "Cổ phiếu"
        and (row.get("action") or "").strip() == "Rút tiền"
    )


# --------------------------------------------------------------------------
# Routes
# --------------------------------------------------------------------------
@bp.route("/")
def trang_chu():
    return render_template("sodautu.html")


@bp.route("/bao-cao-loi-lo")
def bao_cao_loi_lo():
    """Báo cáo lời lỗ cổ phiếu (docs/2.baocaoloilocophieu.md)."""
    return render_template("baocaoloilocophieu.html", embed=request.args.get("embed") == "1")


@bp.route("/api/data")
def api_data():
    try:
        loai_bo_giao_dich_dau_tu_dong_bo_hien_co()
        return jsonify(
            {
                "ok": True,
                "records": doc_giao_dich(),
                "prices": doc_bang_gia(),
                "meta": {
                    "kenh": KENH,
                    "hanh_dong": HANH_DONG,
                    "phi_mac_dinh": {
                        "Cổ phiếu": {"Mua": 0.15, "Bán": 0.25},
                        "Chứng chỉ quỹ": {"Mua": 0.5, "Bán": 0.5},
                    },
                    "co_use_cash": co_use_cash(),
                    "co_actual_interest": co_actual_interest(),
                    "co_due_date": co_due_date(),
                    "co_settlement_status": co_settlement_status(),
                    "co_settlement_date": co_settlement_date(),
                    "channel_cash_balances": doc_so_du_tien_mat_theo_kenh(),
                    "nguon_gia": price_source.thong_tin_nguon(),
                },
            }
        )
    except Exception as e:
        return jsonify({"ok": False, "error": f"Không đọc được dữ liệu: {e}"}), 500


@bp.route("/api/records", methods=["POST"])
def api_them():
    ma_nguon = None
    try:
        row = chuan_bi_ghi(request.get_json(silent=True) or {})
        if _la_rut_tien_co_phieu(row):
            ma_nguon = _tao_dong_nguon_tien_cho_rut_co_phieu(row)
            row["linked_cash_flow_id"] = ma_nguon
        try:
            res = supabase.table(BANG).insert(row).execute()
        except Exception:
            if ma_nguon:
                _xoa_dong_nguon_tien_cho_rut_co_phieu(ma_nguon)
            raise
        return jsonify({"ok": True, "record": _chuan_hoa_doc(res.data[0])})
    except ValueError as e:
        return jsonify({"ok": False, "error": str(e)}), 400
    except Exception as e:
        return jsonify({"ok": False, "error": f"Không lưu được: {e}"}), 500


@bp.route("/api/records/<ma>/actual-interest", methods=["PATCH"])
def api_sua_lai_thuc_lanh(ma: str):
    if not co_actual_interest():
        return jsonify({
            "ok": False,
            "error": "Cần chạy db/them_cot_actual_interest.sql rồi khởi động lại ứng dụng.",
        }), 503
    try:
        payload = request.get_json(silent=True) or {}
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

        res = (
            supabase.table(BANG)
            .update({"actual_interest": gia_tri, "updated_at": dt.datetime.now().isoformat(timespec="seconds")})
            .eq("id", ma)
            .eq("category", "Tiết kiệm")
            .execute()
        )
        if not res.data:
            return jsonify({"ok": False, "error": "Không tìm thấy giao dịch Tiết kiệm."}), 404
        return jsonify({"ok": True, "record": _chuan_hoa_doc(res.data[0])})
    except ValueError as e:
        return jsonify({"ok": False, "error": str(e)}), 400
    except Exception as e:
        return jsonify({"ok": False, "error": f"Không cập nhật được lãi thực lãnh: {e}"}), 500


@bp.route("/api/records/<ma>", methods=["PATCH", "PUT"])
def api_sua(ma: str):
    try:
        cu = supabase.table(BANG).select("*").eq("id", ma).execute().data or []
        if not cu:
            return jsonify({"ok": False, "error": "Không tìm thấy giao dịch."}), 404
        cu_row = cu[0]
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
        row.pop("id", None)

        cu_rut = _la_rut_tien_co_phieu(cu_row)
        moi_rut = _la_rut_tien_co_phieu(row)
        ma_nguon_cu = str(cu_row.get("linked_cash_flow_id") or "") if cu_rut else ""
        ma_nguon_moi = None

        if moi_rut and not ma_nguon_cu:
            ma_nguon_moi = _tao_dong_nguon_tien_cho_rut_co_phieu(row)
            row["linked_cash_flow_id"] = ma_nguon_moi
        elif not moi_rut and cu_rut and ma_nguon_cu:
            row["linked_cash_flow_id"] = None

        try:
            res = supabase.table(BANG).update(row).eq("id", ma).execute()
        except Exception:
            if ma_nguon_moi:
                _xoa_dong_nguon_tien_cho_rut_co_phieu(ma_nguon_moi)
            raise
        if not res.data:
            if ma_nguon_moi:
                _xoa_dong_nguon_tien_cho_rut_co_phieu(ma_nguon_moi)
            return jsonify({"ok": False, "error": "Không tìm thấy giao dịch."}), 404

        if moi_rut and ma_nguon_cu:
            _cap_nhat_dong_nguon_tien_cho_rut_co_phieu(ma_nguon_cu, row)
        elif cu_rut and not moi_rut and ma_nguon_cu:
            _xoa_dong_nguon_tien_cho_rut_co_phieu(ma_nguon_cu)
        return jsonify({"ok": True, "record": _chuan_hoa_doc(res.data[0])})
    except ValueError as e:
        return jsonify({"ok": False, "error": str(e)}), 400
    except Exception as e:
        return jsonify({"ok": False, "error": f"Không cập nhật được: {e}"}), 500


@bp.route("/api/records/<ma>", methods=["DELETE"])
def api_xoa(ma: str):
    try:
        cu = supabase.table(BANG).select(
            "id,category,action,linked_cash_flow_id,linked_expense_id"
        ).eq("id", ma).execute().data or []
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
        res = supabase.table(BANG).delete().eq("id", ma).execute()
        if not res.data:
            return jsonify({"ok": False, "error": "Không tìm thấy giao dịch."}), 404
        if cu and _la_rut_tien_co_phieu(cu[0]):
            _xoa_dong_nguon_tien_cho_rut_co_phieu(
                str(cu[0].get("linked_cash_flow_id") or "")
            )
        return jsonify({"ok": True})
    except Exception as e:
        return jsonify({"ok": False, "error": f"Không xóa được: {e}"}), 500


@bp.route("/api/prices/refresh", methods=["POST"])
def api_lam_moi_gia():
    try:
        ma_cp = sorted(
            {
                str(r.get("asset") or "").strip().upper()
                for r in doc_giao_dich()
                if r.get("category") == "Cổ phiếu"
            }
            - {""}
        )
        if not ma_cp:
            return jsonify({"ok": False, "error": "Chưa có mã cổ phiếu nào để cập nhật."}), 400

        try:
            gia, gia_hom_qua, loi, nguon = price_source.lay_gia_chi_tiet(ma_cp)
        except price_source.KhongLayDuocGia as e:
            return jsonify({"ok": False, "error": str(e), "prices": doc_bang_gia()})

        if gia:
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


@bp.route("/api/prices/previous")
def api_gia_phien_truoc():
    try:
        ma_cp = sorted(
            {
                str(r.get("asset") or "").strip().upper()
                for r in doc_giao_dich()
                if r.get("category") == "Cổ phiếu"
            }
            - {""}
        )
        if not ma_cp:
            return jsonify({"ok": True, "prices": {}, "lỗi": {}})

        _, gia_hom_qua, loi, _ = price_source.lay_gia_chi_tiet(ma_cp)
        for ma in ma_cp:
            if ma not in gia_hom_qua and ma not in loi:
                loi[ma] = "Không có dữ liệu giá đóng cửa phiên trước."
        return jsonify({"ok": True, "prices": gia_hom_qua, "lỗi": loi})
    except Exception as e:
        return jsonify({"ok": False, "error": f"Không lấy được giá phiên trước: {e}"}), 500


@bp.route("/api/prices", methods=["PUT", "POST"])
def api_gia_thu_cong():
    """Nhập giá thủ công cho 1 mã (dùng khi chưa cấu hình được vnstock)."""
    try:
        d = request.get_json(silent=True) or {}
        ma = (d.get("ticker") or "").strip().upper()
        gia = _so(d.get("current_price"))
        if not ma or gia is None or gia < 0:
            return jsonify({"ok": False, "error": "Mã cổ phiếu hoặc giá không hợp lệ."}), 400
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
        return jsonify({"ok": True, "prices": doc_bang_gia()})
    except Exception as e:
        return jsonify({"ok": False, "error": f"Không lưu được giá: {e}"}), 500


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
