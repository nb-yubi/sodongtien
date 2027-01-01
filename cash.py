# -*- coding: utf-8 -*-
# File: cash.py
# Màn hình "Quản Lý Dòng Tiền & Tiền Mặt" theo docs/4.quanlydongtien_tienmat.md
# Dữ liệu: investment_transactions (kênh Tiền mặt + các giao dịch sinh tiền mặt)
#          + cash_flow_transactions (metadata đồng bộ chi tiêu)
#          + cross_ledger_sync_dismissals (chống tạo lại bản ghi đã xóa)
#
# Chạy:  .\WPy64-3.13.12.0\python\python.exe app.py
#         -> http://127.0.0.1:5000/sodautu/dong-tien/

from __future__ import annotations

import datetime as dt
import sys
import uuid

sys.stdout.reconfigure(encoding="utf-8", errors="replace")
sys.stderr.reconfigure(encoding="utf-8", errors="replace")

from flask import Blueprint, jsonify, render_template, request

import phanquyen
from db_connection import supabase

bp = Blueprint("cash", __name__)

BANG_DAU_TU = "investment_transactions"
BANG_DONG_TIEN = "cash_flow_transactions"
BANG_BO_QUA = "cross_ledger_sync_dismissals"
BANG_CHI_TIEU = "expense_transactions"
BANG_CAU_HINH = "expense_reference_data"

TIEN_MAT = "Tiền mặt"
HANH_DONG = ("Nạp tiền", "Rút tiền")

LOAI_DONG = {
    "Nạp tiền": "inflow",
    "Tái đầu tư": "reinvest",
    "Rút tiền": "withdraw",
}

NHAN_DONG = {
    "inflow": "Tiền vào",
    "reinvest": "Tái đầu tư",
    "withdraw": "Rút tiền",
}

MUC_DICH = {
    "Nạp tiền": "Nạp thêm vốn",
    "Tái đầu tư": "Chờ tái đầu tư",
    "Rút tiền": "Rút ra không còn đầu tư",
}

MUC_DICH_CHI_TIEU_TIEN_MAT = "Chi tiêu - Tiền Mặt"
MUC_DICH_CHI_TIEU_TAI_KHOAN_NH = "Chi Tiêu - Tài Khoản NH"
# Giữ giá trị cũ để đọc/sửa dữ liệu đã lưu trước khi tách mục đích rút.
MUC_DICH_CHI_TIEU_CU = "Chi tiêu"
MUC_DICH_CHI_TIEU = (
    MUC_DICH_CHI_TIEU_TIEN_MAT,
    MUC_DICH_CHI_TIEU_TAI_KHOAN_NH,
    MUC_DICH_CHI_TIEU_CU,
)
NGUON_VI_TIEN_MAT = "Ví tiền mặt"
NGUON_TAI_KHOAN_NGAN_HANG = "Tài khoản ngân hàng"

# Nơi khoản Nạp tiền được nạp vào (lưu ở investment_transactions.cash_purpose
# đối với dòng Nạp tiền của menu Nguồn tiền).
NAP_VAO = (
    "Tài khoản ngân hàng",
    "Thẻ tín dụng",
    "Tiền mặt",
)


def nap_vao_cua_dong(row: dict) -> str:
    """Giá trị Nạp vào của một dòng Nguồn tiền (rỗng nếu là dòng Rút tiền)."""
    if (row.get("action") or "").strip() != "Nạp tiền":
        return ""
    gia_tri = (row.get("cash_purpose") or "").strip()
    if gia_tri in NAP_VAO:
        return gia_tri
    # Dòng Nạp tiền đồng bộ từ Chi tiêu lưu kênh nhận ở payment_source
    # (cash_source/asset), không có cột Nạp vào riêng.
    if row.get("linked_expense_id"):
        nguon = (row.get("cash_source") or row.get("asset") or "").strip()
        if nguon in NAP_VAO:
            return nguon
        if nguon == "Ví tiền mặt":
            return "Tiền mặt"
    return ""


def la_muc_dich_chi_tieu(withdraw_purpose: str | None) -> bool:
    """Mục đích rút có đồng bộ sang menu Chi tiêu hay không."""
    return (withdraw_purpose or "").strip() in MUC_DICH_CHI_TIEU


def nguon_chi_tieu(withdraw_purpose: str | None) -> str:
    """Nguồn tiền tương ứng của khoản rút cho Chi tiêu."""
    if (withdraw_purpose or "").strip() == MUC_DICH_CHI_TIEU_TAI_KHOAN_NH:
        return NGUON_TAI_KHOAN_NGAN_HANG
    return NGUON_VI_TIEN_MAT

_co_use_cash: bool | None = None


def co_use_cash() -> bool:
    """Cột use_cash có tồn tại không (xem db/them_cot_use_cash.sql)."""
    global _co_use_cash
    if _co_use_cash is None:
        try:
            supabase.table(BANG_DAU_TU).select("use_cash").limit(1).execute()
            _co_use_cash = True
        except Exception:
            _co_use_cash = False
    return _co_use_cash


def _so(v) -> float:
    if v in (None, ""):
        return 0.0
    try:
        return float(v)
    except (TypeError, ValueError):
        return 0.0


def tinh_so_du_nguon_tien(rows: list[dict], loai_tru_ma: str | None = None) -> float:
    nap = 0.0
    rut = 0.0
    for r in rows:
        if loai_tru_ma and str(r.get("id") or "") == str(loai_tru_ma):
            continue
        if (r.get("category") or "").strip() != TIEN_MAT:
            continue
        action = (r.get("action") or "").strip()
        amount = _so(r.get("total_amount"))
        if action == "Nạp tiền":
            nap += amount
        elif action == "Rút tiền":
            rut += amount
    return max(0.0, nap - rut)


def _la_dong_tu_so_dau_tu(ma: str) -> bool:
    """Dòng Nguồn tiền có được sinh từ dòng Rút tiền Cổ phiếu ở Sổ đầu tư không."""
    return _dong_co_phieu_lien_ket(ma) is not None


def _dong_co_phieu_lien_ket(ma: str) -> dict | None:
    """Dòng Cổ phiếu / Rút tiền đang liên kết với dòng Nguồn tiền `ma`."""
    try:
        q = phanquyen.loc_chu(
            supabase.table(BANG_DAU_TU).select("*"), BANG_DAU_TU
        )
        res = (
            q.eq("linked_cash_flow_id", ma)
            .eq("category", "Cổ phiếu")
            .eq("action", "Rút tiền")
            .limit(1)
            .execute()
        )
        return (res.data or [None])[0]
    except Exception:
        return None


def _tien(x) -> str:
    return f"{float(x):,.0f}".replace(",", ".")


def _so_du_nguon_tien_sau(rows: list[dict], loai_tru_ma: str | None) -> float:
    """Số dư Nguồn tiền sau khi bỏ dòng `loai_tru_ma`."""
    nap = 0.0
    rut = 0.0
    for r in rows:
        if loai_tru_ma and str(r.get("id") or "") == str(loai_tru_ma):
            continue
        if (r.get("category") or "").strip() != TIEN_MAT:
            continue
        action = (r.get("action") or "").strip()
        amount = _so(r.get("total_amount"))
        if action == "Nạp tiền":
            nap += amount
        elif action == "Rút tiền":
            rut += amount
    return nap - rut


def _ma_bo_qua(source_ledger: str) -> set[str]:
    try:
        res = (
            supabase.table(BANG_BO_QUA)
            .select("source_record_id")
            .eq("source_ledger", source_ledger)
            .execute()
        )
        return {r.get("source_record_id") for r in (res.data or [])}
    except Exception:
        return set()


def _metadata_dong_tien() -> dict[str, dict]:
    try:
        q = phanquyen.loc_chu(
            supabase.table(BANG_DONG_TIEN).select("*"), BANG_DONG_TIEN
        )
        res = q.execute()
        return {r["id"]: r for r in (res.data or [])}
    except Exception as e:
        print("Không đọc được cash_flow_transactions:", e)
        return {}


def doc_cau_hinh_nguon_tien() -> dict:
    res = (
        supabase.table(BANG_CAU_HINH)
        .select("option_type,option_value")
        .in_("option_type", ["fund_source", "withdraw_purpose"])
        .order("sort_order")
        .order("option_value")
        .execute()
    )
    rows = res.data or []
    return {
        "nguon_goc": [
            r["option_value"] for r in rows if r.get("option_type") == "fund_source"
        ],
        "muc_dich_rut": [
            r["option_value"] for r in rows if r.get("option_type") == "withdraw_purpose"
        ],
    }


def go_bo_dong_bo_giao_dich(ma: str) -> None:
    try:
        q = phanquyen.loc_chu(supabase.table(BANG_DAU_TU).delete(), BANG_DAU_TU)
        q.eq("linked_cash_flow_id", ma).execute()
    except Exception as e:
        print("Không gỡ được giao dịch đầu tư đồng bộ:", e)


def loai_bo_giao_dich_dau_tu_dong_bo_hien_co() -> int:
    """Xóa dòng Mua/Gửi mới/Nạp tiền giả đã tạo cho Rút tiền đầu tư."""
    try:
        q = phanquyen.loc_chu(
            supabase.table(BANG_DAU_TU).select(
                "id,category,action,linked_cash_flow_id,detail_summary,note"
            ),
            BANG_DAU_TU,
        )
        res = q.execute()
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
        q_xoa = phanquyen.loc_chu(supabase.table(BANG_DAU_TU).delete(), BANG_DAU_TU)
        q_xoa.in_("id", ids).execute()
        return len(ids)
    except Exception as e:
        print("Không dọn được giao dịch đầu tư đồng bộ cũ:", e)
        return 0


def dong_bo_chi_tieu(du: dict) -> None:
    if du["action"] != "Rút tiền" or not la_muc_dich_chi_tieu(du["withdraw_purpose"]):
        return
    now = dt.datetime.now().isoformat(timespec="seconds")
    supabase.table(BANG_CHI_TIEU).insert(
        phanquyen.gan_chu(
            {
                "id": str(uuid.uuid4()),
                "tx_date": du["tx_date"],
                "record_type": "income",
                "category": "Nạp tiền",
                "tx_group": "Nạp tiền",
                "title": "Rút tiền cho Chi tiêu",
                "payment_source": nguon_chi_tieu(du["withdraw_purpose"]),
                "amount": du["amount"],
                "note": du["note"],
                "linked_cash_flow_id": du["id"],
                "updated_at": now,
            },
            BANG_CHI_TIEU,
        )
    ).execute()


# --------------------------------------------------------------------------
# Phân loại sự kiện dòng tiền
# --------------------------------------------------------------------------
def _phan_loai(row: dict, meta: dict | None) -> dict | None:
    category = (row.get("category") or "").strip()
    action = (row.get("action") or "").strip()
    co_use_cash_row = bool(row.get("use_cash"))

    # Dòng Rút tiền của kênh Cổ phiếu chỉ dùng để giảm tiền mặt kênh Cổ phiếu;
    # khoản tiền rút được đồng bộ thành dòng Nạp tiền Tiền mặt riêng.
    if category == "Cổ phiếu" and action == "Rút tiền":
        return None

    if category == TIEN_MAT:
        flow = LOAI_DONG.get(action)
        if not flow:
            return None
        sync = True
        if meta is not None:
            sync = bool(meta.get("sync_to_expense", True))
        return {
            "flow_type": flow,
            "flow_label": "Nạp tiền" if flow == "inflow" else NHAN_DONG[flow],
            "origin": "expense" if row.get("linked_expense_id") else "cash",
            "sync_to_expense": sync if flow == "withdraw" else False,
        }

    if action in ("Bán", "Rút gốc"):
        return {
            "flow_type": "inflow",
            "flow_label": "Thu hồi từ bán / rút gốc",
            "origin": "investment",
            "sync_to_expense": False,
        }

    if action == "Nhận lãi":
        # Cổ tức bằng cổ phiếu: không có tiền về nên không tạo dòng tiền.
        if not _so(row.get("total_amount")):
            return None
        return {
            "flow_type": "inflow",
            "flow_label": "Lãi / Cổ tức nhận về",
            "origin": "investment",
            "sync_to_expense": False,
        }

    if co_use_cash_row:
        return {
            "flow_type": "reinvest",
            "flow_label": "Dùng tiền mặt mua / gửi mới",
            "origin": "investment",
            "sync_to_expense": False,
        }

    return None


def doc_su_kien() -> list[dict]:
    cot = "id,tx_date,category,action,asset,total_amount,cash_source,cash_purpose,note,linked_expense_id,linked_cash_flow_id,created_at"
    if co_use_cash():
        cot += ",use_cash"
    q = phanquyen.loc_chu(supabase.table(BANG_DAU_TU).select(cot), BANG_DAU_TU)
    res = (
        q
        .order("tx_date", desc=True)
        .order("created_at", desc=True)
        .execute()
    )
    rows = res.data or []

    # Dòng Rút tiền Cổ phiếu liên kết tới dòng Nạp tiền Tiền mặt qua linked_cash_flow_id.
    dong_tu_co_phieu = {
        str(r.get("linked_cash_flow_id")): r.get("id")
        for r in rows
        if (r.get("category") or "").strip() == "Cổ phiếu"
        and (r.get("action") or "").strip() == "Rút tiền"
        and r.get("linked_cash_flow_id")
    }

    meta = _metadata_dong_tien()
    su_kien = []
    for row in rows:
        phan = _phan_loai(row, meta.get(row["id"]))
        if not phan:
            continue
        if str(row.get("id")) in dong_tu_co_phieu:
            phan = dict(phan, origin="investment")
        nap_vao = nap_vao_cua_dong(row)
        row_source = (row.get("cash_source") or row.get("asset") or "").strip()
        action_row = (row.get("action") or "").strip()
        source_origin = row_source
        withdraw_purpose = ""
        if action_row == "Rút tiền":
            # Dòng Rút tiền lưu Mục đích rút ở cash_purpose; Nguồn gốc tiền
            # (nếu chọn) ở cash_source. Dữ liệu cũ chỉ có một giá trị giống nhau.
            withdraw_purpose = (row.get("cash_purpose") or "").strip() or row_source
            source_origin = row_source if row_source and row_source != withdraw_purpose else ""
        ghi_chu = row.get("note")
        if not ghi_chu:
            cash_purpose = (row.get("cash_purpose") or "").strip()
            # Dòng Nạp tiền mới lưu Nạp vào ở cash_purpose, không lặp lại ở Ghi chú.
            if cash_purpose and not (nap_vao and cash_purpose == nap_vao):
                ghi_chu = cash_purpose
        su_kien.append(
            {
                "id": row["id"],
                "tx_date": row.get("tx_date"),
                "flow_type": phan["flow_type"],
                "flow_label": phan["flow_label"],
                "origin": phan["origin"],
                "sync_to_expense": phan["sync_to_expense"],
                "category": row.get("category"),
                "source": row_source,
                "source_origin": source_origin,
                "withdraw_purpose": withdraw_purpose,
                "nap_vao": nap_vao,
                "action": row.get("action"),
                "amount": _so(row.get("total_amount")),
                "note": ghi_chu,
                "linked_expense_id": row.get("linked_expense_id"),
                "created_at": row.get("created_at"),
            }
        )
    return su_kien


def _tong_hop(su_kien: list[dict]) -> dict:
    inflow = sum(x["amount"] for x in su_kien if x["flow_type"] == "inflow")
    reinvest = sum(x["amount"] for x in su_kien if x["flow_type"] == "reinvest")
    withdraw = sum(x["amount"] for x in su_kien if x["flow_type"] == "withdraw")
    balance = max(0.0, inflow - reinvest - withdraw)

    # Vốn đã triển khai (ước tính): mua / gửi mới trừ đi bán / rút gốc.
    q = phanquyen.loc_chu(
        supabase.table(BANG_DAU_TU).select("category,action,total_amount"),
        BANG_DAU_TU,
    )
    res = q.neq("category", TIEN_MAT).execute()
    vao = 0.0
    ra = 0.0
    for r in res.data or []:
        act = (r.get("action") or "").strip()
        tien = _so(r.get("total_amount"))
        if act in ("Mua", "Gửi mới"):
            vao += tien
        elif act in ("Bán", "Rút gốc"):
            ra += tien
    invested = max(0.0, vao - ra)
    ratio = (balance / (invested + balance) * 100) if (invested + balance) > 0 else 0.0

    return {
        "inflow": inflow,
        "reinvest": reinvest,
        "withdraw": withdraw,
        "balance": balance,
        "invested": invested,
        "ratio": ratio,
    }


# --------------------------------------------------------------------------
# Ghi / xóa giao dịch tiền mặt
# --------------------------------------------------------------------------
def chuan_bi_ghi(d: dict) -> dict:
    action = (d.get("action") or "").strip()
    if action not in HANH_DONG:
        raise ValueError("Hành động không hợp lệ.")

    cau_hinh = doc_cau_hinh_nguon_tien()
    source_origin = (d.get("source_origin") or "").strip()
    withdraw_purpose = (d.get("withdraw_purpose") or "").strip()
    nap_vao = (d.get("nap_vao") or "").strip()

    if action == "Nạp tiền":
        if not source_origin:
            raise ValueError("Chưa chọn Nguồn gốc tiền.")
        if source_origin not in cau_hinh["nguon_goc"]:
            raise ValueError("Nguồn gốc tiền không hợp lệ.")
        if not nap_vao:
            raise ValueError("Chưa chọn Nạp vào.")
        if nap_vao not in NAP_VAO:
            raise ValueError("Nạp vào không hợp lệ.")
        withdraw_purpose = ""
    else:
        if not withdraw_purpose:
            raise ValueError("Chưa chọn Mục đích rút.")
        if withdraw_purpose not in cau_hinh["muc_dich_rut"] and not la_muc_dich_chi_tieu(withdraw_purpose):
            raise ValueError("Mục đích rút không hợp lệ.")
        # Rút tiền được phép chọn Nguồn gốc tiền (không bắt buộc).
        if source_origin and source_origin not in cau_hinh["nguon_goc"]:
            raise ValueError("Nguồn gốc tiền không hợp lệ.")
        nap_vao = ""

    amount = _so(d.get("amount"))
    if amount <= 0:
        raise ValueError("Số tiền phải lớn hơn 0.")

    if action == "Rút tiền" or (d.get("id") or "").strip():
        try:
            q = phanquyen.loc_chu(
                supabase.table(BANG_DAU_TU).select(
                    "id,category,action,total_amount"
                ),
                BANG_DAU_TU,
            )
            res = q.eq("category", TIEN_MAT).execute()
            so_con_lai = _so_du_nguon_tien_sau(
                res.data or [], (d.get("id") or "").strip() or None
            )
        except Exception as e:
            raise RuntimeError("Không kiểm tra được số tiền còn lại.") from e
        if action == "Rút tiền" and amount > so_con_lai:
            raise ValueError(
                f"Số tiền rút vượt số tiền đã nạp. Số tiền còn lại là {_so(so_con_lai):,.0f} ₫.".replace(",", ".")
            )
        if action == "Nạp tiền" and so_con_lai + amount < 0:
            so_sau = f"{so_con_lai + amount:,.0f}".replace(",", ".")
            raise ValueError(
                "Không thể giảm số tiền nạp vì Nguồn tiền sẽ bị âm "
                f"(số dư sau thay đổi: {so_sau} ₫). Hãy giảm hoặc xóa khoản rút trước."
            )

    ngay = (d.get("tx_date") or "").strip() or dt.date.today().isoformat()
    try:
        ngay = dt.date.fromisoformat(ngay).isoformat()
    except ValueError as e:
        raise ValueError("Ngày giao dịch không đúng định dạng YYYY-MM-DD.") from e

    note = (d.get("note") or "").strip() or None
    sync = action == "Rút tiền" and la_muc_dich_chi_tieu(withdraw_purpose)

    return {
        "id": (d.get("id") or "").strip() or str(uuid.uuid4()),
        "tx_date": ngay,
        "action": action,
        "source": source_origin or withdraw_purpose,
        "source_origin": source_origin,
        "withdraw_purpose": withdraw_purpose,
        "nap_vao": nap_vao,
        "amount": round(amount, 2),
        "note": note,
        "sync_to_expense": sync,
        "purpose": nap_vao or withdraw_purpose,
        "flow_type": LOAI_DONG[action],
    }


def ghi_giao_dich(du: dict) -> dict:
    now = dt.datetime.now().isoformat(timespec="seconds")
    mo_ta = " · ".join(
        p for p in (du["action"], du["source"], du["purpose"], du["note"]) if p
    )[:255]

    dong_dau_tu = {
        "id": du["id"],
        "tx_date": du["tx_date"],
        "category": TIEN_MAT,
        "action": du["action"],
        "asset": du["source"],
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
        "cash_source": du["source_origin"] or du["withdraw_purpose"],
        "cash_purpose": du["nap_vao"] or du["withdraw_purpose"],
        "detail_summary": mo_ta,
        "total_amount": du["amount"],
        "yield_text": "—",
        "note": du["note"],
        "linked_expense_id": None,
        "updated_at": now,
    }
    if co_use_cash():
        dong_dau_tu["use_cash"] = False
    dong_dau_tu = phanquyen.gan_chu(dong_dau_tu, BANG_DAU_TU)

    supabase.table(BANG_DAU_TU).insert(dong_dau_tu).execute()
    try:
        supabase.table(BANG_DONG_TIEN).insert(
            phanquyen.gan_chu(
                {
                    "id": du["id"],
                    "tx_date": du["tx_date"],
                    "flow_type": du["flow_type"],
                    "source_category": TIEN_MAT,
                    "source_account": du["source_origin"] or du["withdraw_purpose"],
                    "action_label": du["action"],
                    "amount": du["amount"],
                    "note": du["note"],
                    "sync_to_expense": du["sync_to_expense"],
                    "linked_investment_id": du["id"],
                    "linked_expense_id": None,
                    "updated_at": now,
                },
                BANG_DONG_TIEN,
            )
        ).execute()
    except Exception as e:
        # Không để lại bản ghi nửa vời nếu bảng metadata lỗi.
        phanquyen.loc_chu(supabase.table(BANG_DAU_TU).delete(), BANG_DAU_TU).eq(
            "id", du["id"]
        ).execute()
        raise RuntimeError(f"Không ghi được metadata dòng tiền: {e}") from e

    try:
        dong_bo_chi_tieu(du)
    except Exception as e:
        phanquyen.loc_chu(
            supabase.table(BANG_DONG_TIEN).delete(), BANG_DONG_TIEN
        ).eq("id", du["id"]).execute()
        phanquyen.loc_chu(supabase.table(BANG_DAU_TU).delete(), BANG_DAU_TU).eq(
            "id", du["id"]
        ).execute()
        phanquyen.loc_chu(
            supabase.table(BANG_CHI_TIEU).delete(), BANG_CHI_TIEU
        ).eq("linked_cash_flow_id", du["id"]).execute()
        go_bo_dong_bo_giao_dich(du["id"])
        raise RuntimeError(f"Không đồng bộ được giao dịch Nguồn tiền: {e}") from e

    return {
        "id": du["id"],
        "tx_date": du["tx_date"],
        "flow_type": du["flow_type"],
        "flow_label": "Nạp tiền" if du["flow_type"] == "inflow" else NHAN_DONG[du["flow_type"]],
        "origin": "cash",
        "sync_to_expense": du["sync_to_expense"],
        "category": TIEN_MAT,
        "source": du["source_origin"] or du["withdraw_purpose"],
        "source_origin": du["source_origin"],
        "withdraw_purpose": du["withdraw_purpose"],
        "nap_vao": du["nap_vao"],
        "action": du["action"],
        "amount": du["amount"],
        "note": du["note"],
        "linked_expense_id": None,
    }


def xoa_giao_dich(ma: str) -> None:
    cu = (
        phanquyen.loc_chu(supabase.table(BANG_DAU_TU).select("*"), BANG_DAU_TU)
        .eq("id", ma)
        .execute()
        .data
        or []
    )
    if not cu or not phanquyen.la_chu(cu[0], BANG_DAU_TU):
        raise LookupError("Không tìm thấy giao dịch.")
    row = cu[0]
    if row.get("linked_expense_id"):
        raise PermissionError(
            "Giao dịch này đồng bộ từ Quản lý chi tiêu, chỉ xóa được tại menu Chi tiêu."
        )
    if (row.get("category") or "") != TIEN_MAT:
        raise PermissionError("Giao dịch này sinh từ Sổ đầu tư, chỉ xóa được tại Sổ giao dịch.")
    dong_sync = _la_dong_tu_so_dau_tu(ma)
    if dong_sync:
        try:
            q = phanquyen.loc_chu(
                supabase.table(BANG_DAU_TU).select(
                    "id,category,action,total_amount"
                ),
                BANG_DAU_TU,
            )
            rows_cash = q.eq("category", TIEN_MAT).execute().data or []
        except Exception as e:
            raise RuntimeError("Không kiểm tra được số tiền còn lại của Nguồn tiền.") from e
        so_du_sau = _so_du_nguon_tien_sau(rows_cash, ma)
        if so_du_sau < 0:
            raise ValueError(
                "Không thể xóa: số tiền còn lại của Nguồn tiền không đủ "
                f"(thiếu {_tien(abs(so_du_sau))} ₫ sau khi bỏ khoản nạp này)."
            )
        try:
            phanquyen.loc_chu(
                supabase.table(BANG_DONG_TIEN).delete(), BANG_DONG_TIEN
            ).eq("id", ma).execute()
        except Exception as e:
            print("Không xóa được metadata dòng tiền:", e)
        try:
            q = phanquyen.loc_chu(
                supabase.table(BANG_DAU_TU).delete(), BANG_DAU_TU
            )
            q.eq("linked_cash_flow_id", ma).eq("category", "Cổ phiếu").eq(
                "action", "Rút tiền"
            ).execute()
        except Exception as e:
            print("Không xóa được giao dịch Rút tiền Cổ phiếu liên kết:", e)
        res = phanquyen.loc_chu(
            supabase.table(BANG_DAU_TU).delete(), BANG_DAU_TU
        ).eq("id", ma).execute()
        if not res.data:
            raise LookupError("Không xóa được giao dịch.")
        return

    # Gỡ metadata và khoản nạp tiền tương ứng bên Quản lý chi tiêu (nếu có).
    try:
        phanquyen.loc_chu(
            supabase.table(BANG_DONG_TIEN).delete(), BANG_DONG_TIEN
        ).eq("id", ma).execute()
    except Exception as e:
        print("Không xóa được metadata dòng tiền:", e)
    try:
        phanquyen.loc_chu(
            supabase.table(BANG_CHI_TIEU).delete(), BANG_CHI_TIEU
        ).eq("linked_cash_flow_id", ma).execute()
    except Exception as e:
        print("Không xóa được bản ghi chi tiêu liên quan:", e)
    go_bo_dong_bo_giao_dich(ma)

    if row.get("linked_expense_id"):
        try:
            supabase.table(BANG_BO_QUA).upsert(
                [
                    {
                        "source_ledger": "expense",
                        "source_record_id": row["linked_expense_id"],
                    }
                ],
                on_conflict="source_ledger,source_record_id",
            ).execute()
        except Exception as e:
            print("Không ghi nhận bỏ qua đồng bộ:", e)

    res = phanquyen.loc_chu(
        supabase.table(BANG_DAU_TU).delete(), BANG_DAU_TU
    ).eq("id", ma).execute()
    if not res.data:
        raise LookupError("Không xóa được giao dịch.")


def sua_giao_dich(ma: str, du: dict) -> dict:
    cu = (
        phanquyen.loc_chu(supabase.table(BANG_DAU_TU).select("*"), BANG_DAU_TU)
        .eq("id", ma)
        .execute()
        .data
        or []
    )
    if not cu or not phanquyen.la_chu(cu[0], BANG_DAU_TU):
        raise LookupError("Không tìm thấy giao dịch.")
    if (cu[0].get("category") or "") != TIEN_MAT:
        raise PermissionError("Giao dịch này sinh từ Sổ đầu tư, chỉ sửa được tại Sổ giao dịch.")
    if cu[0].get("linked_expense_id"):
        raise PermissionError(
            "Giao dịch này đồng bộ từ Quản lý chi tiêu, chỉ sửa được tại menu Chi tiêu."
        )
    if _la_dong_tu_so_dau_tu(ma):
        raise PermissionError(
            "Giao dịch này sinh từ Sổ đầu tư, chỉ sửa được tại menu Cổ phiếu."
        )

    now = dt.datetime.now().isoformat(timespec="seconds")
    mo_ta = " · ".join(
        p for p in (du["action"], du["source"], du["purpose"], du["note"]) if p
    )[:255]
    dong_dau_tu = {
        "tx_date": du["tx_date"],
        "action": du["action"],
        "asset": du["source"],
        "cash_source": du["source_origin"] or du["withdraw_purpose"],
        "cash_purpose": du["nap_vao"] or du["withdraw_purpose"],
        "detail_summary": mo_ta,
        "total_amount": du["amount"],
        "note": du["note"],
        "updated_at": now,
    }

    res = (
        phanquyen.loc_chu(supabase.table(BANG_DAU_TU).update(dong_dau_tu), BANG_DAU_TU)
        .eq("id", ma)
        .execute()
    )
    if not res.data:
        raise LookupError("Không cập nhật được giao dịch.")

    phanquyen.loc_chu(
        supabase.table(BANG_DONG_TIEN).update(
            {
                "tx_date": du["tx_date"],
                "flow_type": du["flow_type"],
                "source_account": du["source_origin"] or du["withdraw_purpose"],
                "action_label": du["action"],
                "amount": du["amount"],
                "note": du["note"],
                "sync_to_expense": du["sync_to_expense"],
                "updated_at": now,
            }
        ),
        BANG_DONG_TIEN,
    ).eq("id", ma).execute()

    phanquyen.loc_chu(
        supabase.table(BANG_CHI_TIEU).delete(), BANG_CHI_TIEU
    ).eq("linked_cash_flow_id", ma).execute()
    go_bo_dong_bo_giao_dich(ma)
    try:
        dong_bo_chi_tieu(du)
    except Exception as e:
        raise RuntimeError(f"Không đồng bộ lại giao dịch Nguồn tiền: {e}") from e

    return {
        "id": ma,
        "tx_date": du["tx_date"],
        "flow_type": du["flow_type"],
        "flow_label": "Nạp tiền" if du["flow_type"] == "inflow" else NHAN_DONG[du["flow_type"]],
        "origin": "cash",
        "sync_to_expense": du["sync_to_expense"],
        "category": TIEN_MAT,
        "source": du["source_origin"] or du["withdraw_purpose"],
        "source_origin": du["source_origin"],
        "withdraw_purpose": du["withdraw_purpose"],
        "nap_vao": du["nap_vao"],
        "action": du["action"],
        "amount": du["amount"],
        "note": du["note"],
        "linked_expense_id": None,
    }


# --------------------------------------------------------------------------
# Routes
# --------------------------------------------------------------------------
@bp.route("/")
@phanquyen.yeu_cau_quyen("cash-flow", "view")
def trang_chu():
    return render_template("quanlydongtien.html", embed=request.args.get("embed") == "1")


@bp.route("/api/data")
@phanquyen.yeu_cau_quyen("cash-flow", "view")
def api_data():
    try:
        loai_bo_giao_dich_dau_tu_dong_bo_hien_co()
        su_kien = doc_su_kien()
        cau_hinh = doc_cau_hinh_nguon_tien()
        return jsonify(
            {
                "ok": True,
                "events": su_kien,
                "summary": _tong_hop(su_kien),
                "meta": {
                    "hanh_dong": list(HANH_DONG),
                    "loai_dong": NHAN_DONG,
                    "co_use_cash": co_use_cash(),
                    "nguon_goc": cau_hinh["nguon_goc"],
                    "muc_dich_rut": cau_hinh["muc_dich_rut"],
                    "nap_vao": list(NAP_VAO),
                },
            }
        )
    except Exception as e:
        return jsonify({"ok": False, "error": f"Không đọc được dữ liệu: {e}"}), 500


@bp.route("/api/records", methods=["POST"])
@phanquyen.yeu_cau_quyen("cash-flow", "create")
def api_them():
    try:
        payload = request.get_json(silent=True) or {}
        payload.pop("id", None)
        du = chuan_bi_ghi(payload)
        return jsonify({"ok": True, "record": ghi_giao_dich(du)})
    except ValueError as e:
        return jsonify({"ok": False, "error": str(e)}), 400
    except Exception as e:
        return jsonify({"ok": False, "error": f"Không lưu được: {e}"}), 500


@bp.route("/api/records/<ma>", methods=["PATCH", "PUT"])
@phanquyen.yeu_cau_quyen("cash-flow", "edit")
def api_sua(ma: str):
    try:
        payload = dict(request.get_json(silent=True) or {})
        du = chuan_bi_ghi(dict(payload, id=ma))
        return jsonify({"ok": True, "record": sua_giao_dich(ma, du)})
    except ValueError as e:
        return jsonify({"ok": False, "error": str(e)}), 400
    except LookupError as e:
        return jsonify({"ok": False, "error": str(e)}), 404
    except PermissionError as e:
        return jsonify({"ok": False, "error": str(e)}), 403
    except Exception as e:
        return jsonify({"ok": False, "error": f"Không cập nhật được: {e}"}), 500


@bp.route("/api/records/<ma>", methods=["DELETE"])
@phanquyen.yeu_cau_quyen("cash-flow", "delete")
def api_xoa(ma: str):
    try:
        xoa_giao_dich(ma)
        return jsonify({"ok": True})
    except ValueError as e:
        return jsonify({"ok": False, "error": str(e)}), 400
    except LookupError as e:
        return jsonify({"ok": False, "error": str(e)}), 404
    except PermissionError as e:
        return jsonify({"ok": False, "error": str(e)}), 403
    except Exception as e:
        return jsonify({"ok": False, "error": f"Không xóa được: {e}"}), 500
