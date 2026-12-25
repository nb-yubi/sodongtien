# Chuyển kênh Cổ phiếu sang kdt_cophieu.py

- **Thời gian:** 2026-12-23 22:18
- **Loại:** Refactor mã nguồn (không thay đổi URL/giao diện)
- **Tệp liên quan:** `kdt_cophieu.py`, `sodautu.py`, `docs/quanhe__menu_table_file.md`
- **Trạng thái:** Hoàn tất

## Yêu cầu (nguyên văn)

> bạn chuyển kênh cổ phiếu sang kdt_cophieu.py

## Nội dung trước khi sửa

Sau lần tách trước, nghiệp vụ tính toán của Cổ phiếu đã nằm ở `kdt_cophieu.py`, nhưng phần route và xử lý ghi/xóa riêng Cổ phiếu vẫn còn trong `sodautu.py`:

- Route báo cáo `/bao-cao-loi-lo` và 3 route bảng giá `/api/prices/refresh`, `/api/prices/previous`, `/api/prices` vẫn khai báo trong `sodautu.py`.
- `doc_giao_dich()` tự dò dòng Rút tiền Cổ phiếu để đánh dấu `tu_rut_co_phieu` cho dòng Nạp tiền Nguồn tiền.
- `api_them()`, `api_sua()`, `api_xoa()` trực tiếp xử lý việc tạo/cập nhật/xóa dòng Nguồn tiền và rollback khi Rút tiền Cổ phiếu thay đổi.
- `api_data()` ghi cứng phí mặc định Cổ phiếu `{"Mua": 0.15, "Bán": 0.25}`.

Đoạn mã cũ tiêu biểu trong `sodautu.py`:

```python
@bp.route("/bao-cao-loi-lo")
def bao_cao_loi_lo():
    """Báo cáo lời lỗ cổ phiếu (docs/2.baocaoloilocophieu.md)."""
    return render_template("baocaoloilocophieu.html", embed=request.args.get("embed") == "1")


@bp.route("/api/prices/refresh", methods=["POST"])
def api_lam_moi_gia():
    try:
        ma_cp = kdt_cophieu.danh_sach_ma_co_phieu(doc_giao_dich())
        if not ma_cp:
            return jsonify({"ok": False, "error": "Chưa có mã cổ phiếu nào để cập nhật."}), 400

        try:
            gia, gia_hom_qua, loi, nguon = kdt_cophieu.lay_gia_chi_tiet(ma_cp)
        except kdt_cophieu.KhongLayDuocGia as e:
            return jsonify({"ok": False, "error": str(e), "prices": doc_bang_gia()})

        kdt_cophieu.luu_gia_thi_truong(supabase, gia, nguon)
        ...
    except Exception as e:
        return jsonify({"ok": False, "error": f"Không cập nhật được giá: {e}"}), 500
```

```python
def doc_giao_dich() -> list[dict]:
    ...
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
```

```python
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
    ...
```

```python
# Trong api_sua()
cu_rut = _la_rut_tien_co_phieu(cu_row)
moi_rut = _la_rut_tien_co_phieu(row)
ma_nguon_cu = str(cu_row.get("linked_cash_flow_id") or "") if cu_rut else ""
ma_nguon_moi = None
if moi_rut and not ma_nguon_cu:
    ma_nguon_moi = _tao_dong_nguon_tien_cho_rut_co_phieu(row)
    row["linked_cash_flow_id"] = ma_nguon_moi
elif not moi_rut and cu_rut and ma_nguon_cu:
    row["linked_cash_flow_id"] = None
...
```

## Nội dung sau khi sửa

`kdt_cophieu.py` nhận thêm toàn bộ phần xử lý riêng còn lại của Cổ phiếu:

- `danh_dau_dong_sinh_tu_rut_co_phieu(rows, da_chuan_hoa)`: đánh dấu `tu_rut_co_phieu` cho dòng sinh từ Rút tiền Cổ phiếu.
- `chuan_bi_them_moi(row, supabase, co_use_cash_flag)`: tạo dòng Nguồn tiền khi thêm Rút tiền Cổ phiếu.
- `chuan_bi_dong_bo_sua()`, `hoan_tac_dong_bo_sua()`, `hoan_tat_dong_bo_sua()`: tạo/cập nhật/xóa dòng Nguồn tiền và rollback khi sửa giao dịch.
- `don_dong_bo_khi_xoa()`: xóa dòng Nguồn tiền đi kèm khi xóa Rút tiền Cổ phiếu.
- `dang_ky_route(bp, ...)`: khai báo route `/bao-cao-loi-lo`, `/api/prices/refresh`, `/api/prices/previous`, `/api/prices` vào blueprint `sodautu` để giữ nguyên URL và endpoint cũ.

Đoạn mã mới tiêu biểu trong `kdt_cophieu.py`:

```python
def dang_ky_route(bp, *, lay_supabase, doc_giao_dich, doc_bang_gia) -> None:
    """Khai báo route báo cáo/bảng giá Cổ phiếu, giữ nguyên URL /sodautu/..."""
    def bao_cao_loi_lo():
        return render_template(
            "baocaoloilocophieu.html", embed=request.args.get("embed") == "1"
        )

    def api_lam_moi_gia():
        ...
        ma_cp = danh_sach_ma_co_phieu(doc_giao_dich())
        ...
        luu_gia_thi_truong(lay_supabase(), gia, nguon)
        ...

    bp.add_url_rule("/bao-cao-loi-lo", endpoint="bao_cao_loi_lo", view_func=bao_cao_loi_lo)
    bp.add_url_rule(
        "/api/prices/refresh", endpoint="api_lam_moi_gia", view_func=api_lam_moi_gia, methods=["POST"]
    )
    ...
```

```python
def chuan_bi_dong_bo_sua(cu_row, row, supabase, co_use_cash_flag) -> dict:
    cu_rut = la_rut_tien_co_phieu(cu_row)
    moi_rut = la_rut_tien_co_phieu(row)
    ma_nguon_cu = str(cu_row.get("linked_cash_flow_id") or "") if cu_rut else ""
    ma_nguon_moi = None
    if moi_rut and not ma_nguon_cu:
        ma_nguon_moi = tao_dong_nguon_tien_cho_rut_co_phieu(row, supabase, co_use_cash_flag)
        row["linked_cash_flow_id"] = ma_nguon_moi
    elif not moi_rut and cu_rut and ma_nguon_cu:
        row["linked_cash_flow_id"] = None
    return {
        "cu_rut": cu_rut,
        "moi_rut": moi_rut,
        "ma_nguon_cu": ma_nguon_cu,
        "ma_nguon_moi": ma_nguon_moi,
    }
```

Trong `sodautu.py`:

```python
def doc_giao_dich() -> list[dict]:
    ...
    rows = res.data or []
    ket_qua = [_chuan_hoa_doc(r) for r in rows]
    return kdt_cophieu.danh_dau_dong_sinh_tu_rut_co_phieu(rows, ket_qua)
```

```python
def api_them():
    ma_nguon = None
    try:
        row = chuan_bi_ghi(request.get_json(silent=True) or {})
        ma_nguon = kdt_cophieu.chuan_bi_them_moi(row, supabase, co_use_cash())
        try:
            res = supabase.table(BANG).insert(row).execute()
        except Exception:
            kdt_cophieu.hoan_tac_dong_bo_sua({"ma_nguon_moi": ma_nguon}, supabase)
            raise
        return jsonify({"ok": True, "record": _chuan_hoa_doc(res.data[0])})
    ...
```

```python
def api_sua(ma: str):
    ...
    ctx = kdt_cophieu.chuan_bi_dong_bo_sua(cu_row, row, supabase, co_use_cash())
    try:
        res = supabase.table(BANG).update(row).eq("id", ma).execute()
    except Exception:
        kdt_cophieu.hoan_tac_dong_bo_sua(ctx, supabase)
        raise
    if not res.data:
        kdt_cophieu.hoan_tac_dong_bo_sua(ctx, supabase)
        return jsonify({"ok": False, "error": "Không tìm thấy giao dịch."}), 404
    kdt_cophieu.hoan_tat_dong_bo_sua(ctx, row, supabase)
    return jsonify({"ok": True, "record": _chuan_hoa_doc(res.data[0])})
```

```python
# Cuối sodautu.py: các route riêng Cổ phiếu do kdt_cophieu.py khai báo vào blueprint này.
kdt_cophieu.dang_ky_route(
    bp,
    lay_supabase=lambda: supabase,
    doc_giao_dich=doc_giao_dich,
    doc_bang_gia=doc_bang_gia,
)
```

Các hàm bọc cũ trong `sodautu.py` (`_tao_dong_nguon_tien_cho_rut_co_phieu`, `_cap_nhat_dong_nguon_tien_cho_rut_co_phieu`, `_xoa_dong_nguon_tien_cho_rut_co_phieu`, `_la_dong_tien_mat_sinh_tu_rut_co_phieu`, `_la_rut_tien_co_phieu`, `doc_bang_gia`) vẫn giữ để tương thích mã bên ngoài và kiểm thử.

## Thay đổi theo hạng mục

| Hạng mục | Trước | Sau |
|---|---|---|
| Route báo cáo lỗ lãi CP | Khai báo trong `sodautu.py` | Khai báo trong `kdt_cophieu.py`, đăng ký vào blueprint `sodautu` |
| Route bảng giá `/api/prices/*` | Khai báo trong `sodautu.py` | Khai báo trong `kdt_cophieu.py`, đăng ký vào blueprint `sodautu` |
| Đánh dấu dòng sinh từ Rút tiền CP | Logic trong `sodautu.doc_giao_dich()` | `kdt_cophieu.danh_dau_dong_sinh_tu_rut_co_phieu()` |
| Tạo/sửa/xóa đồng bộ Nguồn tiền CP | Logic trong `api_them`/`api_sua`/`api_xoa` của `sodautu.py` | Các hàm `chuan_bi_*`, `hoan_*`, `don_dong_bo_khi_xoa` trong `kdt_cophieu.py`; `sodautu.py` chỉ gọi |
| Phí mặc định Cổ phiếu trong `api_data` | Ghi cứng trong `sodautu.py` | Lấy từ `kdt_cophieu.PHI_MAC_DINH` |
| URL và endpoint `/sodautu/...` | `sodautu.*` | Giữ nguyên; `bao_cao_loi_lo`, `api_lam_moi_gia`, `api_gia_phien_truoc`, `api_gia_thu_cong` vẫn thuộc endpoint `sodautu.*` |
| Giao diện, template, JS/CSS | Dùng chung | Không thay đổi |

## Kiểm chứng

- `python -m unittest discover -s tests`: 36/36 kiểm thử đạt.
- `python -m py_compile kdt_cophieu.py sodautu.py app.py`: không lỗi cú pháp.
- Kiểm tra URL map của Flask (`app.py`): giữ nguyên 10 route `/sodautu/...` và endpoint `sodautu.*`, gồm `/sodautu/bao-cao-loi-lo`, `/sodautu/api/prices`, `/sodautu/api/prices/refresh`, `/sodautu/api/prices/previous`.
- Kiểm tra thủ công các hàm đồng bộ mới của `kdt_cophieu.py` (đánh dấu dòng, tạo dòng Nguồn tiền, sửa Rút tiền thành Mua, xóa dòng Nguồn tiền): đạt.
