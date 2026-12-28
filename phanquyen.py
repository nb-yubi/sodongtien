# -*- coding: utf-8 -*-
# File: phanquyen.py
# Phân quyền người dùng theo docs/9.CautrucSQLPhanquyenhethong.md
#   - users, system_menus, user_menu_permissions, user_audit_logs
#   - Kiểm tra quyền menu / thao tác (Xem, Thêm, Sửa, Xóa, Xuất dữ liệu)
#   - Cách ly dữ liệu theo tài khoản tạo (cột owner_username)
#
# Ghi chú: các bảng dữ liệu nghiệp vụ cần thêm cột owner_username để bật
# cách ly dữ liệu. Xem db/them_cot_chu_so_huu_va_phan_quyen.sql.

from __future__ import annotations

import csv
import datetime as dt
import functools
import io
import json
import re
import uuid

from flask import (
    Blueprint,
    Response,
    g,
    has_request_context,
    jsonify,
    redirect,
    render_template,
    request,
    session,
    url_for,
)

import auth
from db_connection import supabase

bp = Blueprint("phanquyen", __name__)

BANG_NGUOI_DUNG = "users"
BANG_MENU = "system_menus"
BANG_QUYEN = "user_menu_permissions"
BANG_NHAT_KY = "user_audit_logs"

COT_CHU = "owner_username"

CAC_QUYEN = (
    "can_see_menu",
    "can_view",
    "can_create",
    "can_edit",
    "can_delete",
    "can_export",
)

TEN_QUYEN = {
    "can_see_menu": "Thấy menu",
    "can_view": "Xem",
    "can_create": "Thêm mới",
    "can_edit": "Chỉnh sửa",
    "can_delete": "Xóa",
    "can_export": "Xuất dữ liệu",
}

ROLE_PRESETS = ("admin", "editor", "viewer", "custom")

# Danh mục menu dự phòng khi bảng system_menus chưa có dữ liệu.
# Mỗi menu con trên thanh điều hướng là một mục quyền riêng, tên đặt theo
# đúng tên menu con.
MENU_MAC_DINH = [
    {
        "menu_code": "invest-stocks",
        "menu_name": "Cổ Phiếu",
        "description": "Kênh đầu tư — Cổ Phiếu",
        "icon_name": "receipt_long",
        "route_path": "/sodautu/",
        "sort_order": 1,
        "is_active": True,
    },
    {
        "menu_code": "invest-savings",
        "menu_name": "Tiết Kiệm",
        "description": "Kênh đầu tư — Tiết Kiệm",
        "icon_name": "savings",
        "route_path": "/sodautu/",
        "sort_order": 2,
        "is_active": True,
    },
    {
        "menu_code": "invest-funds",
        "menu_name": "Chứng Chỉ Quỹ",
        "description": "Kênh đầu tư — Chứng Chỉ Quỹ",
        "icon_name": "pie_chart",
        "route_path": "/sodautu/",
        "sort_order": 3,
        "is_active": True,
    },
    {
        "menu_code": "invest-auto",
        "menu_name": "Tự Động Sinh Lời",
        "description": "Kênh đầu tư — Tự Động Sinh Lời",
        "icon_name": "autorenew",
        "route_path": "/sodautu/",
        "sort_order": 4,
        "is_active": True,
    },
    {
        "menu_code": "cash-flow",
        "menu_name": "Nguồn Tiền",
        "description": "Thu chi — Nguồn Tiền",
        "icon_name": "payments",
        "route_path": "/sodautu/dong-tien/",
        "sort_order": 5,
        "is_active": True,
    },
    {
        "menu_code": "expense-manager",
        "menu_name": "Chi Tiêu",
        "description": "Thu chi — Chi Tiêu",
        "icon_name": "shopping_bag",
        "route_path": "/sodautu/chi-tieu/",
        "sort_order": 6,
        "is_active": True,
    },
    {
        "menu_code": "report-stock-pnl",
        "menu_name": "Cổ Phiếu",
        "description": "Báo cáo — Cổ Phiếu",
        "icon_name": "analytics",
        "route_path": "/sodautu/bao-cao-loi-lo",
        "sort_order": 7,
        "is_active": True,
    },
    {
        "menu_code": "report-price-board",
        "menu_name": "Bảng Giá",
        "description": "Báo cáo — Bảng Giá",
        "icon_name": "candlestick_chart",
        "route_path": "/sodautu/bang-gia/",
        "sort_order": 8,
        "is_active": True,
    },
    {
        "menu_code": "report-asset-stats",
        "menu_name": "Thống Kê Tài Sản",
        "description": "Báo cáo — Thống Kê Tài Sản",
        "icon_name": "donut_small",
        "route_path": "/sodautu/thong-ke-tai-san/",
        "sort_order": 9,
        "is_active": True,
    },
    {
        "menu_code": "user-permissions",
        "menu_name": "Phân Quyền Hệ Thống",
        "description": "Dữ Liệu Hệ Thống — Phân Quyền Hệ Thống",
        "icon_name": "admin_panel_settings",
        "route_path": "/phan-quyen/",
        "sort_order": 10,
        "is_active": True,
    },
]

MENU_ENDPOINT = {
    "invest-stocks": "sodautu.trang_chu",
    "invest-savings": "sodautu.trang_chu",
    "invest-funds": "sodautu.trang_chu",
    "invest-auto": "sodautu.trang_chu",
    "cash-flow": "cash.trang_chu",
    "expense-manager": "chitieu.trang_chu",
    "report-stock-pnl": "sodautu.bao_cao_loi_lo",
    "report-price-board": "bc_banggia.trang_chu",
    "report-asset-stats": "thongketaisan.trang_chu",
    "user-permissions": "phanquyen.trang_chu",
}

MENU_MO_TA_NGAN = {
    "invest-stocks": "Kênh đầu tư Cổ Phiếu",
    "invest-savings": "Kênh đầu tư Tiết Kiệm",
    "invest-funds": "Kênh đầu tư Chứng Chỉ Quỹ",
    "invest-auto": "Kênh đầu tư Tự Động Sinh Lời",
    "cash-flow": "Nguồn tiền, dòng tiền & tiền mặt",
    "expense-manager": "Thu chi gia đình & ngân sách tháng",
    "report-stock-pnl": "Báo cáo lời lỗ Cổ Phiếu",
    "report-price-board": "Bảng giá cổ phiếu",
    "report-asset-stats": "Thống kê tài sản",
    "user-permissions": "Tài khoản, ma trận quyền & nhật ký thao tác",
}

# Nhóm menu con theo cây điều hướng. Mã kênh đầu tư gắn với cột `category`
# trong bảng investment_transactions.
MENU_KENH_DAU_TU = ("invest-stocks", "invest-savings", "invest-funds", "invest-auto")
MENU_BAO_CAO = ("report-stock-pnl", "report-price-board", "report-asset-stats")

KENH_DAU_TU = (
    ("Cổ phiếu", "invest-stocks", "Cổ Phiếu"),
    ("Tiết kiệm", "invest-savings", "Tiết Kiệm"),
    ("Chứng chỉ quỹ", "invest-funds", "Chứng Chỉ Quỹ"),
    ("Tự động sinh lời", "invest-auto", "Tự Động Sinh Lời"),
)
MENU_THEO_KENH = {cat: code for cat, code, _ in KENH_DAU_TU}

# --------------------------------------------------------------------------
# Quyền mặc định theo vai trò (dùng khi tạo tài khoản hoặc chưa có dòng quyền)
# --------------------------------------------------------------------------
QUYEN_THEO_VAI_TRO = {
    "admin": {q: True for q in CAC_QUYEN},
    "editor": {
        "can_see_menu": True,
        "can_view": True,
        "can_create": True,
        "can_edit": True,
        "can_delete": False,
        "can_export": False,
    },
    "viewer": {
        "can_see_menu": True,
        "can_view": True,
        "can_create": False,
        "can_edit": False,
        "can_delete": False,
        "can_export": False,
    },
    "custom": {q: False for q in CAC_QUYEN},
}


def quyen_trong() -> dict:
    return {q: False for q in CAC_QUYEN}


def chuan_hoa_quyen(row: dict | None) -> dict:
    nguon = row or {}
    return {q: bool(nguon.get(q)) for q in CAC_QUYEN}


def _la_admin(user: dict | None) -> bool:
    return bool(user) and (user.get("role_preset") or "").strip() == "admin"


# --------------------------------------------------------------------------
# Tài khoản hiện tại
# --------------------------------------------------------------------------
def lay_user_theo_username(username: str) -> dict | None:
    if not username:
        return None
    try:
        cot_user = auth._do_cot()[0]
        res = (
            supabase.table(BANG_NGUOI_DUNG)
            .select("*")
            .eq(cot_user, username)
            .limit(1)
            .execute()
        )
        return (res.data or [None])[0]
    except Exception as e:
        print("[PHANQUYEN-USER-ERROR]", repr(e))
        return None


def lay_user_theo_id(user_id: str) -> dict | None:
    if not user_id:
        return None
    try:
        res = (
            supabase.table(BANG_NGUOI_DUNG)
            .select("*")
            .eq("id", user_id)
            .limit(1)
            .execute()
        )
        return (res.data or [None])[0]
    except Exception as e:
        print("[PHANQUYEN-USER-ID-ERROR]", repr(e))
        return None


def lay_nguoi_dung_hien_tai() -> dict | None:
    if not has_request_context():
        return None
    if getattr(g, "_phanquyen_nd", None) is not None:
        return g._phanquyen_nd
    ten = session.get("user")
    nd = lay_user_theo_username(ten) if ten else None
    g._phanquyen_nd = nd
    return nd


def _id_nguoi_dung_hien_tai() -> str | None:
    nd = lay_nguoi_dung_hien_tai()
    return str(nd.get("id")) if nd and nd.get("id") else None


# --------------------------------------------------------------------------
# Danh mục menu & quyền
# --------------------------------------------------------------------------
def lay_danh_sach_menu() -> list[dict]:
    if has_request_context() and getattr(g, "_phanquyen_menu", None) is not None:
        return g._phanquyen_menu
    menus: list[dict] = []
    try:
        res = (
            supabase.table(BANG_MENU)
            .select("*")
            .order("sort_order")
            .execute()
        )
        menus = [m for m in (res.data or []) if m.get("is_active", True)]
    except Exception as e:
        print("[PHANQUYEN-MENU-ERROR]", repr(e))
    if not menus:
        menus = [dict(m) for m in MENU_MAC_DINH]
    menus.sort(key=lambda m: (m.get("sort_order") or 0, m.get("menu_code") or ""))
    if has_request_context():
        g._phanquyen_menu = menus
    return menus


def doc_quyen_da_luu(user_id: str) -> dict[str, dict]:
    kq = {}
    try:
        res = (
            supabase.table(BANG_QUYEN)
            .select("*")
            .eq("user_id", user_id)
            .execute()
        )
        for r in res.data or []:
            if r.get("menu_code"):
                kq[r["menu_code"]] = chuan_hoa_quyen(r)
    except Exception as e:
        print("[PHANQUYEN-DOC-QUYEN-ERROR]", repr(e))
    return kq


def tinh_quyen_hieu_luc(user: dict | None) -> dict[str, dict]:
    menus = lay_danh_sach_menu()
    ket_qua = {m["menu_code"]: quyen_trong() for m in menus}
    if not user:
        return ket_qua
    if _la_admin(user):
        return {code: chuan_hoa_quyen(QUYEN_THEO_VAI_TRO["admin"]) for code in ket_qua}
    da_luu = doc_quyen_da_luu(str(user.get("id")))
    if da_luu:
        for code in ket_qua:
            if code in da_luu:
                ket_qua[code] = da_luu[code]
        return ket_qua
    # Chưa có dòng phân quyền: áp dụng mẫu theo vai trò (custom = không có quyền).
    vai_tro = (user.get("role_preset") or "custom").strip()
    mau = QUYEN_THEO_VAI_TRO.get(vai_tro, QUYEN_THEO_VAI_TRO["custom"])
    return {code: quyen_trong() | mau for code in ket_qua}


def lay_quyen_hien_tai() -> dict[str, dict]:
    if not has_request_context():
        return {}
    if getattr(g, "_phanquyen_quyen", None) is not None:
        return g._phanquyen_quyen
    nd = lay_nguoi_dung_hien_tai()
    quyen = {}
    if nd and (nd.get("status") or "active") == "active":
        quyen = tinh_quyen_hieu_luc(nd)
    else:
        quyen = {m["menu_code"]: quyen_trong() for m in lay_danh_sach_menu()}
    g._phanquyen_quyen = quyen
    return quyen


def co_quyen(menu_code: str, action: str = "view") -> bool:
    cot = action if action.startswith("can_") else f"can_{action}"
    if cot == "can_see":
        cot = "can_see_menu"
    quyen = lay_quyen_hien_tai()
    return bool((quyen.get(menu_code) or {}).get(cot))


def menu_duoc_thay() -> list[dict]:
    quyen = lay_quyen_hien_tai()
    kq = []
    for m in lay_danh_sach_menu():
        code = m.get("menu_code")
        q = quyen.get(code) or {}
        if not (q.get("can_see_menu") and q.get("can_view")):
            continue
        endpoint = MENU_ENDPOINT.get(code)
        href = url_for(endpoint) if endpoint else m.get("route_path") or "#"
        kq.append(
            dict(
                m,
                href=href,
                mo_ta_ngan=MENU_MO_TA_NGAN.get(code) or m.get("description") or "",
            )
        )
    return kq


def hien_menu(menu_code: str) -> bool:
    """Menu vừa được phép thấy vừa được phép xem."""
    q = lay_quyen_hien_tai().get(menu_code) or {}
    return bool(q.get("can_see_menu") and q.get("can_view"))


def co_quyen_kenh(danh_muc: str, action: str = "view") -> bool:
    """Quyền thao tác theo kênh đầu tư (cột category của Sổ đầu tư)."""
    code = MENU_THEO_KENH.get(danh_muc)
    if code:
        return co_quyen(code, action)
    if danh_muc == "Tiền mặt":
        return any(co_quyen(c, action) for c in MENU_KENH_DAU_TU)
    return False


def danh_muc_duoc_xem() -> list[str]:
    """Các kênh đầu tư tài khoản hiện tại được xem (gồm Tiền mặt nếu có kênh)."""
    kq = [cat for cat, code, _ in KENH_DAU_TU if co_quyen(code, "view")]
    if kq:
        kq.append("Tiền mặt")
    return kq


def context_bo_sung() -> dict:
    """Context processor cho mọi template: quyền, menu được thấy, người dùng."""
    if not has_request_context():
        return {}
    nd = lay_nguoi_dung_hien_tai() if session.get("user") else None
    quyen = lay_quyen_hien_tai() if nd else {}
    co_so_dau_tu = any(hien_menu(c) for c in MENU_KENH_DAU_TU)
    co_bao_cao_stock = hien_menu("report-stock-pnl")
    co_bao_cao_price = hien_menu("report-price-board")
    co_bao_cao_asset = hien_menu("report-asset-stats")
    return {
        "quyen": quyen,
        "menu_duoc_thay": menu_duoc_thay() if nd else [],
        "nguoi_dung": nd,
        "nguoi_dung_ten": (nd or {}).get("username") or session.get("user") or "",
        "nguoi_dung_ho_ten": (nd or {}).get("full_name") or session.get("user") or "",
        "co_so_dau_tu": co_so_dau_tu,
        "co_bao_cao_stock": co_bao_cao_stock,
        "co_bao_cao_price": co_bao_cao_price,
        "co_bao_cao_asset": co_bao_cao_asset,
        "co_bao_cao_bat_ky": co_bao_cao_stock or co_bao_cao_price or co_bao_cao_asset,
        "danh_sach_kenh_hien": [
            {"cat": cat, "code": code, "ten": ten}
            for cat, code, ten in KENH_DAU_TU
            if hien_menu(code)
        ],
    }


# --------------------------------------------------------------------------
# Decorator bảo vệ route
# --------------------------------------------------------------------------
def _la_goi_api() -> bool:
    duong = request.path or ""
    return "/api/" in duong or duong.rstrip("/").endswith("/api")


def _tu_choi(menu_code: str | None = None):
    if _la_goi_api():
        return jsonify({"ok": False, "error": "Bạn không có quyền thực hiện thao tác này."}), 403
    return (
        render_template(
            "khong_co_quyen.html",
            menu_can=menu_code,
        ),
        403,
    )


def yeu_cau_quyen(menu_code: str, action: str = "view"):
    def decorator(fn):
        @functools.wraps(fn)
        def wrapper(*args, **kwargs):
            if not session.get("user"):
                if _la_goi_api():
                    return jsonify({"ok": False, "error": "Chưa đăng nhập."}), 401
                return redirect(url_for("login"))
            if not co_quyen(menu_code, action):
                return _tu_choi(menu_code)
            return fn(*args, **kwargs)

        return wrapper

    return decorator


def yeu_cau_mot_trong(caps: list[tuple[str, str]]):
    def decorator(fn):
        @functools.wraps(fn)
        def wrapper(*args, **kwargs):
            if not session.get("user"):
                if _la_goi_api():
                    return jsonify({"ok": False, "error": "Chưa đăng nhập."}), 401
                return redirect(url_for("login"))
            if not any(co_quyen(menu, action) for menu, action in caps):
                return _tu_choi(caps[0][0] if caps else None)
            return fn(*args, **kwargs)

        return wrapper

    return decorator


# --------------------------------------------------------------------------
# Cách ly dữ liệu theo tài khoản tạo (owner_username)
# --------------------------------------------------------------------------
_COT_CHU_CACHE: dict[str, bool] = {}


def xoa_cache_cot_chu() -> None:
    _COT_CHU_CACHE.clear()


def co_cot_chu(bang: str) -> bool:
    """Kiểm tra bảng đã có cột owner_username chưa (chỉ dò 1 lần / bảng)."""
    if bang in _COT_CHU_CACHE:
        return _COT_CHU_CACHE[bang]
    try:
        supabase.table(bang).select(COT_CHU).limit(1).execute()
        _COT_CHU_CACHE[bang] = True
    except Exception:
        _COT_CHU_CACHE[bang] = False
    return _COT_CHU_CACHE[bang]


def chu_so_huu_hien_tai() -> str | None:
    """Tên tài khoản đang đăng nhập; None khi chạy ngoài request (vd. khởi động)."""
    if not has_request_context():
        return None
    ten = session.get("user")
    return str(ten) if ten else None


def loc_chu(query, bang: str):
    """Thêm điều kiện owner_username = tài khoản hiện tại nếu bảng đã có cột."""
    chu = chu_so_huu_hien_tai()
    if chu and co_cot_chu(bang):
        return query.eq(COT_CHU, chu)
    return query


def gan_chu(row: dict, bang: str) -> dict:
    """Gán owner_username cho dòng sắp ghi nếu bảng đã có cột."""
    chu = chu_so_huu_hien_tai()
    if chu and co_cot_chu(bang):
        row[COT_CHU] = chu
    return row


def la_chu(row: dict | None, bang: str) -> bool:
    """Dòng có thuộc tài khoản hiện tại không (bỏ qua nếu bảng chưa có cột)."""
    chu = chu_so_huu_hien_tai()
    if not chu or not co_cot_chu(bang):
        return True
    return (row or {}).get(COT_CHU) == chu


# --------------------------------------------------------------------------
# Nhật ký thao tác
# --------------------------------------------------------------------------
def ghi_nhat_ky(
    target_user_id: str | None,
    actor_user_id: str | None,
    action_type: str,
    detail: dict | None = None,
) -> None:
    if not target_user_id:
        return
    try:
        supabase.table(BANG_NHAT_KY).insert(
            {
                "id": str(uuid.uuid4()),
                "target_user_id": str(target_user_id),
                "actor_user_id": str(actor_user_id) if actor_user_id else None,
                "action_type": action_type,
                "detail_json": json.dumps(detail or {}, ensure_ascii=False)[:4000],
                "created_at": dt.datetime.now().isoformat(timespec="seconds"),
            }
        ).execute()
    except Exception as e:
        print("[PHANQUYEN-AUDIT-ERROR]", repr(e))


def ghi_nhat_ky_dang_nhap(username: str) -> None:
    try:
        nd = lay_user_theo_username(username)
        if nd and nd.get("id"):
            ghi_nhat_ky(nd["id"], nd["id"], "LOGIN", {"username": username})
    except Exception as e:
        print("[PHANQUYEN-LOGIN-AUDIT-ERROR]", repr(e))


# --------------------------------------------------------------------------
# API Phân quyền người dùng
# --------------------------------------------------------------------------
_RE_TAIKHOAN = re.compile(r"^[A-Za-z0-9._-]{3,64}$")
_RE_EMAIL = re.compile(r"^[^@\s]+@[^@\s]+\.[^@\s]+$")


def _json_body() -> dict:
    d = request.get_json(silent=True)
    return d if isinstance(d, dict) else {}


@bp.before_request
def _kiem_tra_csrf():
    if request.method in ("GET", "HEAD", "OPTIONS"):
        return None
    if request.endpoint in ("phanquyen.trang_chu",):
        return None
    token = request.headers.get("X-CSRF-Token") or request.form.get("_csrf") or ""
    if not auth.csrf_hop_le(session, token):
        return jsonify({"ok": False, "error": "Phiên làm việc hết hạn, vui lòng tải lại trang."}), 403
    return None


def _user_an_toan(nd: dict) -> dict:
    return {
        "id": nd.get("id"),
        "username": nd.get("username"),
        "full_name": nd.get("full_name"),
        "email": nd.get("email"),
        "role_preset": nd.get("role_preset") or "custom",
        "status": nd.get("status") or "active",
        "must_change_password": bool(nd.get("must_change_password")),
        "last_login_at": nd.get("last_login_at"),
        "note": nd.get("note"),
        "created_at": nd.get("created_at"),
        "updated_at": nd.get("updated_at"),
    }


def _doc_tat_ca_user() -> list[dict]:
    try:
        res = (
            supabase.table(BANG_NGUOI_DUNG)
            .select("*")
            .order("created_at")
            .execute()
        )
        return res.data or []
    except Exception as e:
        print("[PHANQUYEN-USERS-ERROR]", repr(e))
        return []


def _doc_nhat_ky(users_map: dict[str, str], gioi_han: int = 200) -> list[dict]:
    try:
        res = (
            supabase.table(BANG_NHAT_KY)
            .select("*")
            .order("created_at", desc=True)
            .limit(gioi_han)
            .execute()
        )
        rows = res.data or []
    except Exception as e:
        print("[PHANQUYEN-AUDIT-READ-ERROR]", repr(e))
        rows = []
    kq = []
    for r in rows:
        try:
            chi_tiet = json.loads(r.get("detail_json") or "{}")
        except Exception:
            chi_tiet = {"raw": r.get("detail_json")}
        kq.append(
            {
                "id": r.get("id"),
                "target_user_id": r.get("target_user_id"),
                "target_username": users_map.get(str(r.get("target_user_id")), ""),
                "actor_user_id": r.get("actor_user_id"),
                "actor_username": users_map.get(str(r.get("actor_user_id")), ""),
                "action_type": r.get("action_type"),
                "detail": chi_tiet,
                "created_at": r.get("created_at"),
            }
        )
    return kq


@bp.route("/")
@yeu_cau_quyen("user-permissions", "view")
def trang_chu():
    return render_template(
        "phanquyen.html",
        csrf_token=auth.tao_csrf(session),
        embed=request.args.get("embed") == "1",
    )


@bp.route("/api/data")
@yeu_cau_quyen("user-permissions", "view")
def api_data():
    try:
        users = _doc_tat_ca_user()
        menus = lay_danh_sach_menu()
        quyen_theo_user = {}
        for u in users:
            quyen_theo_user[str(u.get("id"))] = tinh_quyen_hieu_luc(u)
        users_map = {str(u.get("id")): u.get("username") or "" for u in users}
        me = lay_nguoi_dung_hien_tai() or {}
        return jsonify(
            {
                "ok": True,
                "users": [_user_an_toan(u) for u in users],
                "menus": menus,
                "permissions": quyen_theo_user,
                "audit": _doc_nhat_ky(users_map),
                "me": {"id": me.get("id"), "username": me.get("username")},
                "quyen_cua_toi": lay_quyen_hien_tai().get("user-permissions") or quyen_trong(),
                "role_presets": list(ROLE_PRESETS),
                "ten_quyen": TEN_QUYEN,
                "cac_quyen": list(CAC_QUYEN),
                "quyen_mau": QUYEN_THEO_VAI_TRO,
            }
        )
    except Exception as e:
        return jsonify({"ok": False, "error": f"Không đọc được dữ liệu phân quyền: {e}"}), 500


def _luu_quyen(user_id: str, quyen: dict, actor_id: str | None) -> dict:
    """Ghi toàn bộ ma trận quyền của 1 tài khoản; trả về dict quyền đã lưu."""
    menus = lay_danh_sach_menu()
    now = dt.datetime.now().isoformat(timespec="seconds")
    rows = []
    for m in menus:
        code = m.get("menu_code")
        q = chuan_hoa_quyen((quyen or {}).get(code))
        rows.append(
            {
                "id": str(uuid.uuid4()),
                "user_id": str(user_id),
                "menu_code": code,
                "can_see_menu": q["can_see_menu"],
                "can_view": q["can_view"],
                "can_create": q["can_create"],
                "can_edit": q["can_edit"],
                "can_delete": q["can_delete"],
                "can_export": q["can_export"],
                "updated_by": str(actor_id) if actor_id else None,
                "updated_at": now,
            }
        )
    # Xóa dòng cũ rồi chèn lại để đồng bộ đủ mọi menu.
    try:
        supabase.table(BANG_QUYEN).delete().eq("user_id", str(user_id)).execute()
    except Exception as e:
        print("[PHANQUYEN-XOA-QUYEN-ERROR]", repr(e))
    if rows:
        supabase.table(BANG_QUYEN).insert(rows).execute()
    return {r["menu_code"]: chuan_hoa_quyen(r) for r in rows}


@bp.route("/api/users", methods=["POST"])
@yeu_cau_quyen("user-permissions", "create")
def api_tao_user():
    try:
        d = _json_body()
        username = (d.get("username") or "").strip()
        full_name = (d.get("full_name") or "").strip()
        email = (d.get("email") or "").strip() or None
        password = d.get("password") or ""
        role_preset = (d.get("role_preset") or "viewer").strip()
        status = (d.get("status") or "active").strip()
        note = (d.get("note") or "").strip() or None
        must_change = bool(d.get("must_change_password"))

        if not _RE_TAIKHOAN.match(username):
            return jsonify({"ok": False, "error": "Tài khoản phải 3–64 ký tự, chỉ gồm chữ, số và . _ -"}), 400
        if not full_name:
            return jsonify({"ok": False, "error": "Chưa nhập tên người dùng."}), 400
        if email and not _RE_EMAIL.match(email):
            return jsonify({"ok": False, "error": "Email không hợp lệ."}), 400
        if len(str(password)) < 6:
            return jsonify({"ok": False, "error": "Mật khẩu phải có ít nhất 6 ký tự."}), 400
        if role_preset not in ROLE_PRESETS:
            return jsonify({"ok": False, "error": "Vai trò không hợp lệ."}), 400
        if status not in ("active", "inactive"):
            return jsonify({"ok": False, "error": "Trạng thái không hợp lệ."}), 400

        cot_user = auth._do_cot()[0]
        trung = (
            supabase.table(BANG_NGUOI_DUNG)
            .select("id")
            .eq(cot_user, username)
            .limit(1)
            .execute()
        )
        if trung.data:
            return jsonify({"ok": False, "error": "Tài khoản này đã tồn tại."}), 409

        now = dt.datetime.now().isoformat(timespec="seconds")
        user_id = str(uuid.uuid4())
        row = {
            "id": user_id,
            "username": username,
            "full_name": full_name,
            "email": email,
            "password_hash": auth.bam_matma(str(password)),
            "must_change_password": must_change,
            "role_preset": role_preset,
            "status": status,
            "note": note,
            "created_at": now,
            "updated_at": now,
        }
        res = supabase.table(BANG_NGUOI_DUNG).insert(row).execute()
        tao_xong = (res.data or [row])[0]

        # Quyền gửi kèm hoặc theo mẫu vai trò.
        quyen_gui = d.get("permissions")
        if isinstance(quyen_gui, dict):
            quyen = _luu_quyen(user_id, quyen_gui, _id_nguoi_dung_hien_tai())
        else:
            mau = QUYEN_THEO_VAI_TRO.get(role_preset, QUYEN_THEO_VAI_TRO["custom"])
            quyen = _luu_quyen(
                user_id,
                {m["menu_code"]: mau for m in lay_danh_sach_menu()},
                _id_nguoi_dung_hien_tai(),
            )

        ghi_nhat_ky(
            user_id,
            _id_nguoi_dung_hien_tai(),
            "CREATE_USER",
            {"username": username, "full_name": full_name, "role_preset": role_preset, "status": status},
        )
        return jsonify({"ok": True, "user": _user_an_toan(tao_xong), "permissions": quyen})
    except Exception as e:
        return jsonify({"ok": False, "error": f"Không tạo được tài khoản: {e}"}), 500


@bp.route("/api/users/<user_id>", methods=["PATCH", "PUT"])
@yeu_cau_quyen("user-permissions", "edit")
def api_sua_user(user_id: str):
    try:
        cu = lay_user_theo_id(user_id)
        if not cu:
            return jsonify({"ok": False, "error": "Không tìm thấy tài khoản."}), 404
        d = _json_body()
        cap_nhat = {}
        if "full_name" in d:
            full_name = (d.get("full_name") or "").strip()
            if not full_name:
                return jsonify({"ok": False, "error": "Chưa nhập tên người dùng."}), 400
            cap_nhat["full_name"] = full_name
        if "email" in d:
            email = (d.get("email") or "").strip() or None
            if email and not _RE_EMAIL.match(email):
                return jsonify({"ok": False, "error": "Email không hợp lệ."}), 400
            cap_nhat["email"] = email
        if "note" in d:
            cap_nhat["note"] = (d.get("note") or "").strip() or None
        if "must_change_password" in d:
            cap_nhat["must_change_password"] = bool(d.get("must_change_password"))
        if "role_preset" in d:
            role = (d.get("role_preset") or "").strip()
            if role not in ROLE_PRESETS:
                return jsonify({"ok": False, "error": "Vai trò không hợp lệ."}), 400
            cap_nhat["role_preset"] = role
        if "status" in d:
            status = (d.get("status") or "").strip()
            if status not in ("active", "inactive"):
                return jsonify({"ok": False, "error": "Trạng thái không hợp lệ."}), 400
            if str(cu.get("id")) == str(_id_nguoi_dung_hien_tai()) and status == "inactive":
                return jsonify({"ok": False, "error": "Không thể tự ngưng tài khoản đang đăng nhập."}), 400
            cap_nhat["status"] = status

        if not cap_nhat:
            return jsonify({"ok": False, "error": "Không có thay đổi nào để lưu."}), 400
        cap_nhat["updated_at"] = dt.datetime.now().isoformat(timespec="seconds")
        res = (
            supabase.table(BANG_NGUOI_DUNG)
            .update(cap_nhat)
            .eq("id", str(cu.get("id")))
            .execute()
        )
        moi = (res.data or [dict(cu, **cap_nhat)])[0]
        actor = _id_nguoi_dung_hien_tai()
        if "status" in cap_nhat and cap_nhat["status"] != cu.get("status"):
            action = "SUSPEND" if cap_nhat["status"] == "inactive" else "REACTIVATE"
            ghi_nhat_ky(user_id, actor, action, {"from": cu.get("status"), "to": cap_nhat["status"]})
        else:
            ghi_nhat_ky(
                user_id,
                actor,
                "UPDATE_PERMISSIONS",
                {
                    "truoc": {k: cu.get(k) for k in cap_nhat if k != "updated_at"},
                    "sau": {k: v for k, v in cap_nhat.items() if k != "updated_at"},
                },
            )
        return jsonify(
            {
                "ok": True,
                "user": _user_an_toan(moi),
                "permissions": tinh_quyen_hieu_luc(moi),
            }
        )
    except Exception as e:
        return jsonify({"ok": False, "error": f"Không cập nhật được tài khoản: {e}"}), 500


@bp.route("/api/users/<user_id>/permissions", methods=["PUT", "POST"])
@yeu_cau_quyen("user-permissions", "edit")
def api_luu_quyen(user_id: str):
    try:
        nd = lay_user_theo_id(user_id)
        if not nd:
            return jsonify({"ok": False, "error": "Không tìm thấy tài khoản."}), 404
        d = _json_body()
        quyen_moi = d.get("permissions")
        if not isinstance(quyen_moi, dict):
            return jsonify({"ok": False, "error": "Dữ liệu phân quyền không hợp lệ."}), 400
        hop_le = {m["menu_code"] for m in lay_danh_sach_menu()}
        quyen_loc = {code: q for code, q in quyen_moi.items() if code in hop_le}
        truoc = doc_quyen_da_luu(str(nd.get("id")))
        da_luu = _luu_quyen(str(nd.get("id")), quyen_loc, _id_nguoi_dung_hien_tai())
        ghi_nhat_ky(
            user_id,
            _id_nguoi_dung_hien_tai(),
            "UPDATE_PERMISSIONS",
            {"truoc": truoc, "sau": da_luu},
        )
        return jsonify(
            {
                "ok": True,
                "permissions": tinh_quyen_hieu_luc(dict(nd, role_preset=nd.get("role_preset"))),
                "saved": da_luu,
            }
        )
    except Exception as e:
        return jsonify({"ok": False, "error": f"Không lưu được phân quyền: {e}"}), 500


@bp.route("/api/users/<user_id>/reset-password", methods=["POST"])
@yeu_cau_quyen("user-permissions", "edit")
def api_dat_lai_mat_khau(user_id: str):
    try:
        nd = lay_user_theo_id(user_id)
        if not nd:
            return jsonify({"ok": False, "error": "Không tìm thấy tài khoản."}), 404
        d = _json_body()
        mat_khau = str(d.get("new_password") or d.get("password") or "")
        if len(mat_khau) < 6:
            return jsonify({"ok": False, "error": "Mật khẩu mới phải có ít nhất 6 ký tự."}), 400
        now = dt.datetime.now().isoformat(timespec="seconds")
        cap_nhat = {
            "password_hash": auth.bam_matma(mat_khau),
            "must_change_password": True,
            "updated_at": now,
        }
        supabase.table(BANG_NGUOI_DUNG).update(cap_nhat).eq("id", str(nd.get("id"))).execute()
        ghi_nhat_ky(user_id, _id_nguoi_dung_hien_tai(), "RESET_PASSWORD", {"username": nd.get("username")})
        return jsonify({"ok": True, "user": _user_an_toan(dict(nd, **cap_nhat))})
    except Exception as e:
        return jsonify({"ok": False, "error": f"Không đặt lại được mật khẩu: {e}"}), 500


@bp.route("/api/export")
@yeu_cau_quyen("user-permissions", "export")
def api_xuat_csv():
    try:
        users = _doc_tat_ca_user()
        menus = lay_danh_sach_menu()
        bo = io.StringIO()
        bo.write("\ufeff")
        writer = csv.writer(bo)
        tieu_de = ["Tài khoản", "Họ tên", "Email", "Vai trò", "Trạng thái"]
        for m in menus:
            ten = m.get("menu_name") or m.get("menu_code")
            for cot in CAC_QUYEN:
                tieu_de.append(f"{ten} — {TEN_QUYEN[cot]}")
        writer.writerow(tieu_de)
        for u in users:
            quyen = tinh_quyen_hieu_luc(u)
            dong = [
                u.get("username") or "",
                u.get("full_name") or "",
                u.get("email") or "",
                u.get("role_preset") or "",
                u.get("status") or "",
            ]
            for m in menus:
                q = quyen.get(m["menu_code"]) or quyen_trong()
                for cot in CAC_QUYEN:
                    dong.append("Có" if q.get(cot) else "Không")
            writer.writerow(dong)
        ten_tep = "phan-quyen-" + dt.datetime.now().strftime("%Y%m%d-%H%M") + ".csv"
        return Response(
            bo.getvalue(),
            mimetype="text/csv; charset=utf-8",
            headers={"Content-Disposition": f'attachment; filename="{ten_tep}"'},
        )
    except Exception as e:
        return jsonify({"ok": False, "error": f"Không xuất được dữ liệu: {e}"}), 500


# --------------------------------------------------------------------------
# Đổi mật khẩu cá nhân
# --------------------------------------------------------------------------
def doi_mat_khau_tai_khoan(
    ten: str, mat_khau_cu: str, mat_khau_moi: str, nhap_lai: str
) -> str:
    """Đổi mật khẩu theo tài khoản (dùng cả khi chưa đăng nhập).

    Trả về username chuẩn; ném ValueError nếu dữ liệu không hợp lệ.
    """
    ten = (ten or "").strip()
    if not ten or not mat_khau_cu or not mat_khau_moi:
        raise ValueError("Vui lòng nhập đủ tài khoản, mật khẩu hiện tại và mật khẩu mới.")
    if len(mat_khau_moi) < 6:
        raise ValueError("Mật khẩu mới phải có ít nhất 6 ký tự.")
    if mat_khau_moi != nhap_lai:
        raise ValueError("Hai lần nhập mật khẩu mới không khớp.")
    try:
        hop_le = auth.kiem_tra_dang_nhap(ten, mat_khau_cu)
    except auth.LoiKetNoiDuLieu as e:
        raise ValueError("Không kết nối được tới Supabase, vui lòng thử lại.") from e
    if not hop_le:
        raise ValueError("Tài khoản hoặc mật khẩu hiện tại không đúng.")
    ten_chuan = hop_le if isinstance(hop_le, str) else ten
    nd = lay_user_theo_username(ten_chuan) or lay_user_theo_username(ten)
    if not nd or not nd.get("id"):
        raise ValueError("Không tìm thấy tài khoản.")
    now = dt.datetime.now().isoformat(timespec="seconds")
    supabase.table(BANG_NGUOI_DUNG).update(
        {
            "password_hash": auth.bam_matma(mat_khau_moi),
            "must_change_password": False,
            "updated_at": now,
        }
    ).eq("id", str(nd["id"])).execute()
    ghi_nhat_ky(nd["id"], nd["id"], "RESET_PASSWORD", {"self_change": True})
    return str(nd.get("username") or ten_chuan)


def doi_mat_khau_ca_nhan(mat_khau_cu: str, mat_khau_moi: str, nhap_lai: str) -> None:
    """Đổi mật khẩu tài khoản đang đăng nhập; ném ValueError nếu không hợp lệ."""
    ten = session.get("user")
    if not ten:
        raise ValueError("Chưa đăng nhập.")
    doi_mat_khau_tai_khoan(ten, mat_khau_cu, mat_khau_moi, nhap_lai)
    session["must_change_password"] = False
