# -*- coding: utf-8 -*-
# File: thongketaisan.py
# Menu Thống Kê Tài Sản — dashboard thống kê tài sản dạng Power BI.
# Nguồn dữ liệu: investment_transactions của 4 kênh đầu tư
# (Cổ phiếu, Tiết kiệm, Chứng chỉ quỹ, Tự động sinh lời) + stock_market_prices.
# Toàn bộ nghiệp vụ của menu này nằm riêng trong file này và các tệp
# templates/thongketaisan.html, static/thongketaisan.css, static/thongketaisan.js.

from __future__ import annotations

from flask import Blueprint, jsonify, render_template, request

import phanquyen
import sodautu

bp = Blueprint("thongketaisan", __name__)


@bp.route("/")
@phanquyen.yeu_cau_quyen("report-asset-stats", "view")
def trang_chu():
    return render_template(
        "thongketaisan.html", embed=request.args.get("embed") == "1"
    )


@bp.route("/api/data")
@phanquyen.yeu_cau_quyen("report-asset-stats", "view")
def api_data():
    try:
        sodautu.loai_bo_giao_dich_dau_tu_dong_bo_hien_co()
        cho_phep = set(phanquyen.danh_muc_duoc_xem())
        # Báo cáo lời lỗ Cổ phiếu dùng chung dữ liệu cổ phiếu.
        if phanquyen.co_quyen("report-stock-pnl", "view"):
            cho_phep.add("Cổ phiếu")
        records = [
            r for r in sodautu.doc_giao_dich() if (r.get("category") or "") in cho_phep
        ]
        so_du = sodautu.doc_so_du_tien_mat_theo_kenh()
        so_du = {
            k: v
            for k, v in so_du.items()
            if k in sodautu.KENH and k in cho_phep
        }
        return jsonify(
            {
                "ok": True,
                "records": records,
                "prices": sodautu.doc_bang_gia(),
                "meta": {
                    "kenh": sodautu.KENH,
                    "channel_cash_balances": so_du,
                    "nguon_gia": sodautu.kdt_cophieu.thong_tin_nguon_gia(),
                },
            }
        )
    except Exception as e:
        return jsonify({"ok": False, "error": f"Không đọc được dữ liệu: {e}"}), 500
