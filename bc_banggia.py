# -*- coding: utf-8 -*-
# File: bc_banggia.py
# Menu Bảng Giá — giá cao nhất 1–6 tháng gần nhất, giá trung bình 6 tháng,
# giá hiện tại của cổ phiếu.
#
# Toàn bộ nghiệp vụ của menu này nằm riêng trong file này (không dùng chung
# source với các chương trình khác). Chỉ đăng ký blueprint vào app.py.
# Dữ liệu mặc định: các mã ở kênh Cổ phiếu trong investment_transactions;
# người dùng có thể thêm/xóa mã tạm trong phiên làm việc (không lưu DB).
# Nguồn giá: SSI iBoard (giá hiện tại) + VNDirect (lịch sử high/close).

from __future__ import annotations

import calendar
import concurrent.futures
import datetime as dt
import re
import time

import requests
from flask import Blueprint, jsonify, render_template, request

import phanquyen
from db_connection import supabase

bp = Blueprint("bc_banggia", __name__)

BANG_GIAO_DICH = "investment_transactions"
KENH = "Cổ phiếu"

TIMEOUT = 12
UA = {"User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64)"}
URL_VNDIRECT = "https://api-finfo.vndirect.com.vn/v4/stock_prices"
URL_SSI = "https://iboard-query.ssi.com.vn/stock/{ma}"

_CACHE: dict[tuple[str, str], tuple[float, dict]] = {}
_CACHE_TTL = 300  # giây — dữ liệu giá chỉ tạm trong phiên
_RE_MA = re.compile(r"^[A-Z0-9]{2,12}$")


# --------------------------------------------------------------------------
# Tiện ích
# --------------------------------------------------------------------------
def _chuan_ma(v) -> str:
    return str(v or "").strip().upper()


def _hop_le_ma(ma: str) -> bool:
    return bool(_RE_MA.match(ma))


def _so(v) -> float | None:
    if v in (None, ""):
        return None
    try:
        n = float(v)
    except (TypeError, ValueError):
        return None
    return n if n > 0 else None


def _lui_thang(d: dt.date, so_thang: int) -> dt.date:
    """Lùi đúng 'so_thang' tháng theo lịch (kẹp ngày cuối tháng nếu thiếu)."""
    thang = d.month - so_thang
    nam = d.year
    while thang <= 0:
        thang += 12
        nam -= 1
    ngay = min(d.day, calendar.monthrange(nam, thang)[1])
    return dt.date(nam, thang, ngay)


# --------------------------------------------------------------------------
# Nguồn dữ liệu
# --------------------------------------------------------------------------
def _doc_giao_dich_co_phieu() -> list[dict]:
    """Toàn bộ giao dịch kênh Cổ phiếu trong sổ (để lấy mã + giá mua TB)."""
    q = phanquyen.loc_chu(
        supabase.table(BANG_GIAO_DICH).select(
            "asset,action,quantity,unit_price,total_amount,tx_date,created_at"
        ),
        BANG_GIAO_DICH,
    )
    res = q.eq("category", KENH).execute()
    return res.data or []


def _tinh_gia_mua_tb(rows: list[dict]) -> dict[str, int]:
    """Giá mua trung bình của phần cổ phiếu còn nắm giữ theo từng mã.

    - Mua: cộng khối lượng và giá trị mua (quantity × unit_price, chưa gồm phí).
    - Cổ tức bằng cổ phiếu (quantity > 0, total_amount = 0): tăng khối lượng, không tăng giá trị.
    - Bán: trừ khối lượng và giảm giá trị vốn tương ứng; bán hết thì về 0
      (lần Mua sau tính đợt mới từ đầu, giống cách tách đợt của Báo cáo lời lỗ).
    - Mã không còn nắm giữ hoặc không có giá mua > 0 thì không có trong kết quả (UI hiện '-').
    """
    trang_thai: dict[str, tuple[float, float]] = {}
    sx = sorted(
        rows,
        key=lambda r: (
            str(r.get("tx_date") or ""),
            str(r.get("created_at") or ""),
        ),
    )
    for r in sx:
        ma = _chuan_ma(r.get("asset"))
        if not ma:
            continue
        act = str(r.get("action") or "").strip()
        qty = _so(r.get("quantity")) or 0.0
        gia = _so(r.get("unit_price")) or 0.0
        tong = _so(r.get("total_amount")) or 0.0
        giu, von = trang_thai.get(ma, (0.0, 0.0))

        if act == "Mua":
            giu += qty
            von += qty * gia
        elif act in ("Cổ tức", "Nhận lãi") and qty > 0 and tong == 0:
            giu += qty
        elif act == "Bán":
            ban = min(qty, giu)
            if giu > 0:
                von *= max(0.0, giu - ban) / giu
            giu -= ban
            if giu <= 0:
                giu = 0.0
                von = 0.0
        trang_thai[ma] = (giu, von)

    kq: dict[str, int] = {}
    for ma, (giu, von) in trang_thai.items():
        if giu > 0 and von > 0:
            kq[ma] = int(von / giu + 0.5)
    return kq


def _doc_du_lieu_mac_dinh() -> tuple[list[str], dict[str, int]]:
    """Danh sách mã mặc định (A→Z) và giá mua trung bình các mã còn nắm giữ."""
    rows = _doc_giao_dich_co_phieu()
    ds: list[str] = []
    for r in rows:
        ma = _chuan_ma(r.get("asset"))
        if ma and ma not in ds:
            ds.append(ma)
    return sorted(ds), _tinh_gia_mua_tb(rows)


def _doc_ma_mac_dinh() -> list[str]:
    """Các mã cổ phiếu đang có trong sổ giao dịch kênh Cổ phiếu."""
    return _doc_du_lieu_mac_dinh()[0]


def _lay_lich_su_vndirect(ma: str, tu_ngay: dt.date, den_ngay: dt.date) -> list[dict]:
    """Lịch sử high/close theo phiên từ VNDirect (đơn vị nghìn đồng -> đồng)."""
    q = f"code:{ma}~date:gte:{tu_ngay.isoformat()}~date:lte:{den_ngay.isoformat()}"
    r = requests.get(
        URL_VNDIRECT,
        params={
            "sort": "date:asc",
            "q": q,
            "size": 300,
            "fields": "date,high,close",
        },
        timeout=TIMEOUT,
        headers=UA,
    )
    r.raise_for_status()
    raw = (r.json() or {}).get("data") or []
    ds: list[dict] = []
    for row in raw:
        ngay_s = str(row.get("date") or "")[:10]
        try:
            ngay = dt.date.fromisoformat(ngay_s)
        except ValueError:
            continue
        high = _so(row.get("high"))
        close = _so(row.get("close"))
        if high is None and close is None:
            continue
        ds.append(
            {
                "date": ngay,
                "high": round(high * 1000, 2) if high is not None else None,
                "close": round(close * 1000, 2) if close is not None else None,
            }
        )
    ds.sort(key=lambda x: x["date"])
    return ds


def _lay_gia_hien_tai_ssi(ma: str) -> float | None:
    """Giá hiện tại từ SSI iBoard (đơn vị đồng), giống nguồn ưu tiên của Cổ phiếu."""
    r = requests.get(URL_SSI.format(ma=ma), timeout=TIMEOUT, headers=UA)
    r.raise_for_status()
    d = (r.json() or {}).get("data") or {}
    for khoa in ("matchedPrice", "lastMatchedPrice", "closePrice", "refPrice"):
        gia = _so(d.get(khoa))
        if gia:
            return round(gia, 2)
    return None


# --------------------------------------------------------------------------
# Tính toán
# --------------------------------------------------------------------------
def _tinh_tu_lich_su(
    ma: str,
    lich_su: list[dict],
    gia_ssi: float | None,
    hom_nay: dt.date,
) -> dict:
    """Tính giá cao nhất 1..6 tháng, giá TB 6 tháng và giá hiện tại."""
    if not lich_su:
        raise ValueError(
            f"Không có dữ liệu giá cho mã {ma} trong 6 tháng gần nhất "
            "(mã có thể không giao dịch hoặc nhập sai)."
        )

    highs: dict[str, int | None] = {}
    high_dates: dict[str, str | None] = {}
    for n in range(1, 7):
        tu = _lui_thang(hom_nay, n)
        ung_vien = [
            r
            for r in lich_su
            if r["date"] >= tu and r["high"] is not None
        ]
        if ung_vien:
            dinh = max(ung_vien, key=lambda r: (r["high"], r["date"]))
            highs[str(n)] = round(dinh["high"])
            high_dates[str(n)] = dinh["date"].isoformat()
        else:
            highs[str(n)] = None
            high_dates[str(n)] = None

    tu_6 = _lui_thang(hom_nay, 6)
    phien_6t = [
        r
        for r in lich_su
        if r["date"] >= tu_6 and r["close"] is not None
    ]
    closes = [r["close"] for r in phien_6t]
    avg6 = round(sum(closes) / len(closes)) if closes else None
    avg_from = min(r["date"] for r in phien_6t).isoformat() if phien_6t else None
    avg_to = max(r["date"] for r in phien_6t).isoformat() if phien_6t else None

    if gia_ssi and gia_ssi > 0:
        current = round(gia_ssi)
        current_source = "SSI iBoard"
    else:
        close_gan_nhat = next(
            (r["close"] for r in reversed(lich_su) if r["close"] is not None),
            None,
        )
        current = round(close_gan_nhat) if close_gan_nhat is not None else None
        current_source = "VNDirect"

    return {
        "ok": True,
        "ticker": ma,
        "highs": highs,
        "high_dates": high_dates,
        "avg6": avg6,
        "avg_from": avg_from,
        "avg_to": avg_to,
        "current": current,
        "current_source": current_source,
        "last_date": lich_su[-1]["date"].isoformat(),
        "sessions": len(lich_su),
    }


def _lay_chi_so(ma: str, lam_moi: bool = False) -> dict:
    """Lấy dữ liệu và tính chỉ số cho một mã (có cache ngắn trong phiên)."""
    hom_nay = dt.date.today()
    khoa = (ma, hom_nay.isoformat())
    if not lam_moi:
        cu = _CACHE.get(khoa)
        if cu and time.time() - cu[0] < _CACHE_TTL:
            return cu[1]

    try:
        tu_6 = _lui_thang(hom_nay, 6)
        lich_su = _lay_lich_su_vndirect(ma, tu_6, hom_nay)
        if not lich_su:
            raise ValueError(
                f"Không có dữ liệu giá cho mã {ma} trong 6 tháng gần nhất "
                "(mã có thể không giao dịch hoặc nhập sai)."
            )
        try:
            gia_ssi = _lay_gia_hien_tai_ssi(ma)
        except Exception:
            gia_ssi = None
        kq = _tinh_tu_lich_su(ma, lich_su, gia_ssi, hom_nay)
        _CACHE[khoa] = (time.time(), kq)
        return kq
    except Exception as e:
        return {
            "ok": False,
            "ticker": ma,
            "error": str(e) or f"Không lấy được dữ liệu giá cho mã {ma}.",
        }


def _lay_nhieu_ma(ds: list[str], lam_moi: bool = False) -> list[dict]:
    if not ds:
        return []
    if len(ds) == 1:
        return [_lay_chi_so(ds[0], lam_moi)]
    with concurrent.futures.ThreadPoolExecutor(max_workers=min(4, len(ds))) as pool:
        return list(pool.map(lambda ma: _lay_chi_so(ma, lam_moi), ds))


# --------------------------------------------------------------------------
# Routes
# --------------------------------------------------------------------------
@bp.route("/")
@phanquyen.yeu_cau_quyen("report-price-board", "view")
def trang_chu():
    return render_template(
        "bc_banggia.html", embed=request.args.get("embed") == "1"
    )


@bp.route("/api/data")
@phanquyen.yeu_cau_quyen("report-price-board", "view")
def api_data():
    try:
        mac, gia_mua_tb = _doc_du_lieu_mac_dinh()
        return jsonify({"ok": True, "mac": mac, "gia_mua_tb": gia_mua_tb})
    except Exception as e:
        return (
            jsonify(
                {
                    "ok": False,
                    "error": f"Không đọc được danh sách mã cổ phiếu: {e}",
                }
            ),
            500,
        )


@bp.route("/api/tinh-gia", methods=["POST"])
@phanquyen.yeu_cau_quyen("report-price-board", "view")
def api_tinh_gia():
    try:
        d = request.get_json(silent=True) or {}
        raw = d.get("tickers")
        if not isinstance(raw, list):
            return jsonify({"ok": False, "error": "Danh sách mã không hợp lệ."}), 400

        ds: list[str] = []
        for v in raw:
            ma = _chuan_ma(v)
            if not ma:
                continue
            if not _hop_le_ma(ma):
                return (
                    jsonify(
                        {
                            "ok": False,
                            "error": f"Mã cổ phiếu '{ma}' không hợp lệ "
                            "(chỉ gồm chữ và số, 2–12 ký tự).",
                        }
                    ),
                    400,
                )
            if ma not in ds:
                ds.append(ma)

        if len(ds) > 100:
            return jsonify({"ok": False, "error": "Tối đa 100 mã mỗi lần."}), 400

        items = _lay_nhieu_ma(ds, bool(d.get("refresh")))
        return jsonify(
            {
                "ok": True,
                "items": items,
                "hom_nay": dt.date.today().isoformat(),
            }
        )
    except Exception as e:
        return (
            jsonify({"ok": False, "error": f"Không tính được bảng giá: {e}"}),
            500,
        )
