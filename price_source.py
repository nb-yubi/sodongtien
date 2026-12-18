# -*- coding: utf-8 -*-
# File: price_source.py
# Lấy giá hiện tại và giá đóng cửa phiên trước từ nguồn công khai.
#
# Vì sao không dùng vnstock: gói `vnstock` đã bị gỡ khỏi PyPI (mọi đường dẫn
# đều 404, pip không tìm thấy bản nào để cài), bản 4.0.8 còn trong máy đã ngừng
# hoạt động từ 10/11/2026 và khi bị import còn tự ghi vào AGENTS.md.
#
# Nguồn dùng ở đây:
#   1. SSI iBoard  — matchedPrice / priorClosePrice (đơn vị đồng)
#   2. VNDirect    — close của hai phiên gần nhất (đơn vị nghìn đồng, nhân 1000)
#
# Cả hai đều là API công khai, không cần đăng ký.

from __future__ import annotations

import requests

TIMEOUT = 12
UA = {"User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64)"}


class KhongLayDuocGia(Exception):
    """Không lấy được giá — kèm hướng dẫn cho người dùng."""


def thong_tin_nguon() -> dict:
    """Mô tả ngắn nguồn giá, để giao diện hiển thị cho người dùng."""
    return {
        "nguon": "SSI iBoard",
        "du_phong": "VNDirect",
        "san_sang": True,
        "chi_tiet": "Nguồn công khai, không cần cài thêm gói hay khoá API.",
    }


def _so(v) -> float | None:
    try:
        so = float(v)
    except (TypeError, ValueError):
        return None
    return so if so > 0 else None


def _tu_ssi_chi_tiet(ma: str) -> tuple[float | None, float | None]:
    """Trả về (giá hiện tại, giá đóng cửa phiên trước) từ SSI iBoard."""
    r = requests.get(
        f"https://iboard-query.ssi.com.vn/stock/{ma}", timeout=TIMEOUT, headers=UA
    )
    r.raise_for_status()
    d = (r.json() or {}).get("data") or {}
    gia_hien_tai = None
    for khoa in ("matchedPrice", "lastMatchedPrice", "closePrice", "refPrice"):
        gia = _so(d.get(khoa))
        if gia:
            gia_hien_tai = gia
            break
    gia_hom_qua = _so(d.get("priorClosePrice")) or _so(d.get("refPrice"))
    return gia_hien_tai, gia_hom_qua


def _tu_ssi(ma: str) -> float | None:
    """Giá hiện tại từ SSI iBoard (đơn vị đồng)."""
    return _tu_ssi_chi_tiet(ma)[0]


def _tu_vndirect_chi_tiet(ma: str) -> tuple[float | None, float | None]:
    """Trả về (giá đóng cửa gần nhất, giá đóng cửa phiên trước) từ VNDirect."""
    r = requests.get(
        "https://api-finfo.vndirect.com.vn/v4/stock_prices",
        params={"sort": "date:desc", "q": f"code:{ma}", "size": 2},
        timeout=TIMEOUT,
        headers=UA,
    )
    r.raise_for_status()
    dong = (r.json() or {}).get("data") or []
    if not dong:
        return None, None
    gia = _so(dong[0].get("close"))
    gia_hom_qua = _so(dong[1].get("close")) if len(dong) > 1 else None
    return (
        round(gia * 1000, 2) if gia else None,
        round(gia_hom_qua * 1000, 2) if gia_hom_qua else None,
    )


def _tu_vndirect(ma: str) -> float | None:
    """Giá đóng cửa gần nhất từ VNDirect (đơn vị đồng)."""
    return _tu_vndirect_chi_tiet(ma)[0]


def lay_gia_chi_tiet(
    ma_cp: list[str],
) -> tuple[dict[str, float], dict[str, float], dict[str, str], dict[str, str]]:
    """Trả về (giá hiện tại, giá phiên trước, lỗi, nguồn) cho từng mã."""
    if not ma_cp:
        raise KhongLayDuocGia("Chưa có mã cổ phiếu nào để cập nhật.")

    gia: dict[str, float] = {}
    gia_hom_qua: dict[str, float] = {}
    loi: dict[str, str] = {}
    nguon: dict[str, str] = {}

    for ma in ma_cp:
        da_thu = []
        for ten, ham in (
            ("SSI iBoard", _tu_ssi_chi_tiet),
            ("VNDirect", _tu_vndirect_chi_tiet),
        ):
            try:
                g, g_hom_qua = ham(ma)
                if g:
                    gia[ma] = round(g, 2)
                    if g_hom_qua:
                        gia_hom_qua[ma] = round(g_hom_qua, 2)
                    nguon[ma] = ten
                    break
                da_thu.append(f"{ten}: không có giá")
            except Exception as e:  # lỗi mạng / mã sai / nguồn đổi định dạng
                da_thu.append(f"{ten}: {type(e).__name__}")
        else:
            loi[ma] = "Không lấy được giá (" + "; ".join(da_thu) + ")."

    return gia, gia_hom_qua, loi, nguon


def lay_gia(ma_cp: list[str]) -> tuple[dict[str, float], dict[str, str], dict[str, str]]:
    """Trả về (giá, lỗi, nguồn đã dùng cho từng mã)."""
    gia, _, loi, nguon = lay_gia_chi_tiet(ma_cp)
    return gia, loi, nguon
