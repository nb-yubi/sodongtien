# -*- coding: utf-8 -*-
# File: thongketaisan.py
# Menu Thống Kê Tài Sản — dashboard thống kê tài sản dạng Power BI.
# Nguồn dữ liệu giống màn hình Báo cáo lời lỗ cổ phiếu:
# investment_transactions (kênh Cổ phiếu) + stock_market_prices.
# Toàn bộ nghiệp vụ của menu này nằm riêng trong file này và các tệp
# templates/thongketaisan.html, static/thongketaisan.css, static/thongketaisan.js.

from __future__ import annotations

from flask import Blueprint, jsonify, render_template, request

import phanquyen
import sodautu

bp = Blueprint("thongketaisan", __name__)


@bp.route("/")
@phanquyen.yeu_cau_quyen("stock-pnl-report", "view")
def trang_chu():
    return render_template(
        "thongketaisan.html", embed=request.args.get("embed") == "1"
    )


@bp.route("/api/data")
@phanquyen.yeu_cau_quyen("stock-pnl-report", "view")
def api_data():
    try:
        sodautu.loai_bo_giao_dich_dau_tu_dong_bo_hien_co()
        return jsonify(
            {
                "ok": True,
                "records": sodautu.doc_giao_dich(),
                "prices": sodautu.doc_bang_gia(),
                "meta": {
                    "kenh": sodautu.KENH,
                    "channel_cash_balances": sodautu.doc_so_du_tien_mat_theo_kenh(),
                    "nguon_gia": sodautu.kdt_cophieu.thong_tin_nguon_gia(),
                },
            }
        )
    except Exception as e:
        return jsonify({"ok": False, "error": f"Không đọc được dữ liệu: {e}"}), 500
