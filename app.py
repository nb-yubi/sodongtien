# -*- coding: utf-8 -*-
# File: app.py
# Web app tối giản: màn hình đăng nhập + trang chủ tạm sau khi đăng nhập.
# Chạy:  WPy64-3.13.12.0\python\python.exe app.py  ->  http://127.0.0.1:5000

import os
import sys
from datetime import timedelta
from dotenv import load_dotenv
from flask import Flask, render_template
from supabase import create_client

load_dotenv()  # đọc file .env khi chạy trên máy bạn

SUPABASE_URL = os.environ.get("SUPABASE_URL")
SUPABASE_KEY = os.environ.get("SUPABASE_KEY")
supabase = create_client(SUPABASE_URL, SUPABASE_KEY)


sys.stdout.reconfigure(encoding="utf-8", errors="replace")
sys.stderr.reconfigure(encoding="utf-8", errors="replace")

from flask import Flask, jsonify, redirect, render_template, request, session, url_for

import auth
from db_connection import get_supabase  # noqa: F401  (khởi tạo kết nối 1 lần)
from chitieu import bp as chitieu_bp
from cash import bp as cash_bp
from sodautu import bp as sodautu_bp
from bc_banggia import bp as bc_banggia_bp
from thongketaisan import bp as thongketaisan_bp
from phanquyen import bp as phanquyen_bp
import phanquyen
import sodautu as sodautu_module
import cash as cash_module

THU_MUC_GOC = os.path.dirname(os.path.abspath(__file__))
TEP_SECRET = os.path.join(THU_MUC_GOC, ".secret_key")


def _secret_key() -> str:
    """Ưu tiên biến môi trường; nếu không có thì lưu 1 khoá ngẫu nhiên vào .secret_key."""
    key = os.getenv("FLASK_SECRET_KEY")
    if key:
        return key
    if os.path.exists(TEP_SECRET):
        with open(TEP_SECRET, encoding="utf-8") as f:
            key = f.read().strip()
        if key:
            return key
    key = os.urandom(32).hex()
    with open(TEP_SECRET, "w", encoding="utf-8") as f:
        f.write(key)
    return key


app = Flask(__name__)
app.secret_key = _secret_key()
app.permanent_session_lifetime = timedelta(hours=12)
app.config.update(
    SESSION_COOKIE_HTTPONLY=True,
    SESSION_COOKIE_SAMESITE="Lax",
    SESSION_COOKIE_SECURE=False,  # đổi thành True khi chạy HTTPS
    # Template HTML đổi xong là có hiệu lực ngay, không cần khởi động lại server.
    TEMPLATES_AUTO_RELOAD=True,
)
app.json.ensure_ascii = False
app.register_blueprint(sodautu_bp, url_prefix="/sodautu")
app.register_blueprint(chitieu_bp, url_prefix="/sodautu/chi-tieu")
app.register_blueprint(cash_bp, url_prefix="/sodautu/dong-tien")
app.register_blueprint(bc_banggia_bp, url_prefix="/sodautu/bang-gia")
app.register_blueprint(thongketaisan_bp, url_prefix="/sodautu/thong-ke-tai-san")
app.register_blueprint(phanquyen_bp, url_prefix="/phan-quyen")


@app.context_processor
def _bo_sung_quyen_vao_template():
    du_lieu = phanquyen.context_bo_sung()
    du_lieu["csrf_token"] = auth.tao_csrf(session)
    return du_lieu

# Dọn các dòng đầu tư giả còn sót trước đây.
try:
    sodautu_module.loai_bo_giao_dich_dau_tu_dong_bo_hien_co()
    cash_module.loai_bo_giao_dich_dau_tu_dong_bo_hien_co()
except Exception:
    pass


@app.before_request
def _chan_khi_chua_dang_nhap():
    """Màn hình sổ đầu tư / phân quyền chỉ dùng được sau khi đăng nhập."""
    duong = request.path or ""
    if duong.startswith("/static") or duong == "/login":
        return None
    can_dang_nhap = (
        duong.startswith("/sodautu")
        or duong.startswith("/phan-quyen")
        or duong in ("/index", "/doi-mat-khau")
    )
    if can_dang_nhap and not session.get("user"):
        return redirect(url_for("login"))
    if session.get("user") and session.get("must_change_password"):
        if duong not in ("/doi-mat-khau", "/logout"):
            if "/api/" in duong:
                return jsonify(
                    {"ok": False, "error": "Bạn cần đổi mật khẩu trước khi tiếp tục."}
                ), 403
            return redirect(url_for("doi_mat_khau"))
    return None


@app.after_request
def _khong_cache_giao_dien(response):
    """Nạp template/CSS/JS mới thay vì giữ bản giao diện cũ trong trình duyệt."""
    if (
        request.path.startswith("/sodautu")
        or request.path.startswith("/phan-quyen")
        or request.path.startswith("/static/")
        or request.path in ("/login", "/logout", "/doi-mat-khau", "/doi-mat-khau-cong-khai")
    ):
        response.headers["Cache-Control"] = "no-store, no-cache, must-revalidate, max-age=0"
        response.headers["Pragma"] = "no-cache"
        response.headers["Expires"] = "0"
    return response

ERR_SAI = "Tài khoản hay mật mã không đúng, xin kiểm tra lại."
ERR_TRONG = "Vui lòng nhập đủ tài khoản và mật mã."
ERR_HET_PHIEN = "Phiên làm việc đã hết hạn, vui lòng tải lại trang và thử lại."
ERR_KET_NOI = "Không kết nối được tới Supabase. Vui lòng thử lại sau ít phút."


def _trang_chinh() -> str:
    """URL menu chính: menu đầu tiên tài khoản đang đăng nhập được xem."""
    try:
        for m in phanquyen.menu_duoc_thay() or []:
            href = (m or {}).get("href")
            if href:
                return href
    except Exception:
        pass
    return url_for("sodautu.trang_chu")


@app.route("/")
def root():
    return redirect(_trang_chinh() if session.get("user") else url_for("login"))


@app.route("/login", methods=["GET", "POST"])
def login():
    if session.get("user"):
        return redirect(_trang_chinh())

    error = None
    taikhoan = ""

    if request.method == "POST":
        taikhoan = (request.form.get("taikhoan") or "").strip()
        matma = request.form.get("matma") or ""

        if not auth.csrf_hop_le(session, request.form.get("csrf_token", "")):
            error = ERR_HET_PHIEN
        elif not taikhoan or not matma:
            error = ERR_TRONG
        else:
            ip = request.remote_addr or "unknown"
            con_lai = auth.so_giay_bi_khoa(ip)
            if con_lai:
                error = (
                    f"Bạn đã nhập sai {auth.GIOI_HAN_SAI} lần. "
                    f"Vui lòng thử lại sau {con_lai} giây."
                )
            else:
                try:
                    ten = auth.kiem_tra_dang_nhap(taikhoan, matma)
                except auth.LoiKetNoiDuLieu:
                    error = ERR_KET_NOI
                else:
                    if ten:
                        auth.xoa_lan_sai(ip)
                        session.clear()
                        session.permanent = True
                        nd = phanquyen.lay_user_theo_username(ten) or {}
                        session["user"] = nd.get("username") or ten
                        session["user_id"] = nd.get("id")
                        session["full_name"] = nd.get("full_name")
                        session["must_change_password"] = bool(
                            nd.get("must_change_password")
                        )
                        phanquyen.ghi_nhat_ky_dang_nhap(session["user"])
                        if session["must_change_password"]:
                            return redirect(url_for("doi_mat_khau"))
                        return redirect(_trang_chinh())
                    auth.ghi_nhan_sai(ip)
                    error = ERR_SAI

    return render_template(
        "login.html",
        error=error,
        taikhoan=taikhoan,
        csrf_token=auth.tao_csrf(session),
        doi_mat_khau_thanh_cong=(request.args.get("dmk") == "ok"),
    )


@app.route("/doi-mat-khau-cong-khai", methods=["POST"])
def doi_mat_khau_cong_khai():
    """Đổi mật khẩu ngay trên trang đăng nhập (chưa cần đăng nhập)."""
    taikhoan = (request.form.get("taikhoan") or "").strip()
    loi = None
    if not auth.csrf_hop_le(session, request.form.get("csrf_token", "")):
        loi = ERR_HET_PHIEN
    else:
        ip = request.remote_addr or "unknown"
        con_lai = auth.so_giay_bi_khoa(ip)
        if con_lai:
            loi = (
                f"Bạn đã nhập sai {auth.GIOI_HAN_SAI} lần. "
                f"Vui lòng thử lại sau {con_lai} giây."
            )
        else:
            try:
                phanquyen.doi_mat_khau_tai_khoan(
                    taikhoan,
                    request.form.get("mat_khau_cu") or "",
                    request.form.get("mat_khau_moi") or "",
                    request.form.get("nhap_lai") or "",
                )
            except ValueError as e:
                if "không đúng" in str(e).lower():
                    auth.ghi_nhan_sai(ip)
                loi = str(e)
            else:
                auth.xoa_lan_sai(ip)
                return redirect(url_for("login", dmk="ok"))
    return render_template(
        "login.html",
        error=None,
        taikhoan="",
        csrf_token=auth.tao_csrf(session),
        doi_mat_khau_mo=True,
        doi_mat_khau_error=loi,
        doi_mat_khau_taikhoan=taikhoan,
    )


@app.route("/index")
def index():
    """Trang danh sách menu cũ đã bỏ: vào thẳng menu chính."""
    return redirect(url_for("root"))


@app.route("/doi-mat-khau", methods=["GET", "POST"])
def doi_mat_khau():
    if not session.get("user"):
        return redirect(url_for("login"))
    error = None
    if request.method == "POST":
        if not auth.csrf_hop_le(session, request.form.get("csrf_token", "")):
            error = ERR_HET_PHIEN
        else:
            try:
                phanquyen.doi_mat_khau_ca_nhan(
                    request.form.get("mat_khau_cu") or "",
                    request.form.get("mat_khau_moi") or "",
                    request.form.get("nhap_lai") or "",
                )
            except ValueError as e:
                error = str(e)
            else:
                return redirect(_trang_chinh())
    return render_template(
        "doi_mat_khau.html",
        error=error,
        user=session.get("user"),
        csrf_token=auth.tao_csrf(session),
    )


@app.route("/logout", methods=["POST"])
def logout():
    # Luôn xóa phiên khi bấm Đăng xuất để không quay lại giao diện cũ.
    session.clear()
    return redirect(url_for("login"))


if __name__ == "__main__":
    print("Mở http://127.0.0.1:5000 trên trình duyệt")
    app.run(host="127.0.0.1", port=5000, debug=False)
