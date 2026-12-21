# Bỏ nút chỉnh sửa trên dòng đồng bộ Từ Cổ Phiếu ở bảng Sổ đầu tư (kênh Tiền mặt)

- **Thời gian:** 2026-12-21 10:08
- **Loại:** Điều chỉnh UI
- **Tệp liên quan:** `sodautu.py`, `static/ledger.js`, `templates/sodautu.html`, `templates/quanlydongtien.html`, `specs/spec-menu-co-phieu.md`
- **Trạng thái:** Hoàn tất

## Yêu cầu (nguyên văn)

> bỏ chức năng chỉnh sửa giúp tôi

(Ảnh: bảng Sổ đầu tư tại kênh Tiền mặt, dòng `Từ Cổ Phiếu · Nạp tiền +500.000 ₫`, biểu tượng bút chì ở cột Thao tác bị gạch đỏ.)

## 1. Nội dung trước khi sửa

Mọi dòng trong bảng Sổ đầu tư đều có nút **Sửa** (kể cả dòng `Tiền mặt / Nạp tiền` sinh từ Rút tiền Cổ phiếu — dòng này bấm Sửa sẽ bị backend từ chối vì chỉ sửa được ở menu Cổ phiếu).

`sodautu.py` — `doc_giao_dich()` chưa đánh dấu dòng đồng bộ:

```python
def doc_giao_dich() -> list[dict]:
    res = (
        supabase.table(BANG)
        .select("*")
        .order("tx_date", desc=True)
        .order("created_at", desc=True)
        .execute()
    )
    return [_chuan_hoa_doc(r) for r in (res.data or [])]
```

`static/ledger.js` — `dongHTML(r)`:

```javascript
        '<button class="icon-btn icon-btn--sm" type="button" data-sua="' + esc(r.id) + '" title="Sửa giao dịch">' +
          '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><use href="#i-edit"></use></svg></button>' +
        '<button class="icon-btn icon-btn--sm icon-btn--danger" type="button" data-xoa="' + esc(r.id) + '" title="Xóa giao dịch">' +
```

## 2. Nội dung sau khi sửa

- `sodautu.py`: `doc_giao_dich()` gắn cờ `tu_rut_co_phieu = True` cho dòng Tiền mặt liên kết với một dòng `Cổ phiếu / Rút tiền` (qua `linked_cash_flow_id`).
- `static/ledger.js`: dòng có cờ `tu_rut_co_phieu` không còn nút **Sửa**; vẫn giữ nút **Xóa** (backend vẫn kiểm tra và hướng dẫn thao tác ở menu Cổ phiếu).
- Chức năng sửa/xóa dòng đồng bộ tại menu Nguồn tiền (yêu cầu trước) được giữ nguyên.

`sodautu.py`:

```python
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
```

`static/ledger.js`:

```javascript
        (r.tu_rut_co_phieu ? '' : '<button class="icon-btn icon-btn--sm" type="button" data-sua="' + esc(r.id) + '" title="Sửa giao dịch">' +
          '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><use href="#i-edit"></use></svg></button>') +
        '<button class="icon-btn icon-btn--sm icon-btn--danger" type="button" data-xoa="' + esc(r.id) + '" title="Xóa giao dịch">' +
```

`templates/sodautu.html` — tăng phiên bản cache:

```html
<script src="{{ url_for('static', filename='ledger.js') }}?v=202612211008"></script>
...
data-src="{{ url_for('cash.trang_chu') }}?embed=1&v=202612211008"></iframe>
```

`templates/quanlydongtien.html`:

```html
<script src="{{ url_for('static', filename='cashflow.js') }}?v=202612211008"></script>
```

## 3. Kiểm chứng

- `node --check static/ledger.js`, `node --check static/cashflow.js`, `py_compile sodautu.py cash.py` — không lỗi.
- `.\\WPy64-3.13.12.0\\python\\python.exe -m unittest discover -s tests` — 26/26 test đạt.
- Cập nhật `specs/spec-menu-co-phieu.md` mục Rút tiền (dòng Tiền mặt/Nạp tiền liên kết trong Sổ đầu tư không có nút Sửa; sửa tại Nguồn tiền và đồng bộ ngược).
- Khởi động lại `app.py`.
