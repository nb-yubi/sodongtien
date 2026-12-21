# Đồng bộ nhãn Hành động chi tiết/form với dòng bảng Nguồn tiền và bỏ nút Sửa dòng đồng bộ từ Cổ phiếu

- **Thời gian:** 2026-12-21 10:15
- **Loại:** Điều chỉnh UI / Gỡ chức năng chỉnh sửa
- **Tệp liên quan:** `static/cashflow.js`, `templates/quanlydongtien.html`, `templates/sodautu.html`, `cash.py`, `tests/test_rut_tien_co_phieu.py`, `specs/spec-menu-nguon-tien.md`, `specs/spec-menu-co-phieu.md`
- **Trạng thái:** Hoàn tất

## Yêu cầu (nguyên văn)

> menu nguồn tiền
> 1.Hành động của chi tiết hiển thị giống hành động của dòng tổng để user dể hiểu
> 2.Icon chỉnh sửa vẫn chưa xóa, xóa giúp tôi nha

(Ảnh: form Hành động chọn `Nạp tiền (+)` khoanh đỏ, mũi tên chỉ sang cột HÀNH ĐỘNG của bảng gồm `Rút ra` / `Nạp vốn mới`; dòng `Từ Cổ Phiếu · Nạp vốn mới` có dấu X đỏ trên icon bút chì.)

## 1. Nội dung trước khi sửa

`static/cashflow.js` — chi tiết dòng hiển thị `r.action`, còn bảng hiển thị `r.flow_label`:

```javascript
      truong('Nạp/Rút tiền', r.action || '—') +
```

`templates/quanlydongtien.html` — form thêm dùng nhãn khác với bảng:

```html
                <option value="Nạp tiền">Nạp tiền (+)</option>
                <option value="Rút tiền">Rút tiền (−)</option>
```

`static/cashflow.js` — form sửa dùng cùng nhãn cũ, mọi dòng đều có nút Sửa, dòng đồng bộ còn khối khóa trường:

```javascript
      '<div class="field"><label>Nạp/Rút tiền</label><select data-edit="action"><option value="Nạp tiền"' + (r.action === 'Nạp tiền' ? ' selected' : '') + '>Nạp tiền (+)</option><option value="Rút tiền"' + (r.action === 'Rút tiền' ? ' selected' : '') + '>Rút tiền (−)</option></select></div>' +
```

```javascript
    html += '<td class="ta-c"><div class="actions">' +
      '<button class="icon-btn icon-btn--sm cash-expand-btn" type="button" data-xem="' + esc(r.id) + '" title="' + (state.expandedId === r.id ? 'Thu gọn chi tiết' : 'Hiển thị chi tiết') + '">' +
      '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true">' +
      (state.expandedId === r.id ? '<path d="m18 15-6-6-6 6"/>' : '<path d="m6 9 6 6 6-6"/>') +
      '</svg></button>' +
      '<button class="icon-btn icon-btn--sm" type="button" data-sua="' + esc(r.id) + '" title="Sửa giao dịch">' +
      '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><use href="#i-edit"></use></svg></button>' +
      '<button class="icon-btn icon-btn--sm icon-btn--danger" type="button" data-xoa="' + esc(r.id) + '" title="Xóa giao dịch">' +
      '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><use href="#i-trash"></use></svg></button>' +
      '</div></td>';
```

`cash.py` — backend vẫn cho sửa dòng đồng bộ và đồng bộ ngược:

```python
@bp.route("/api/records/<ma>", methods=["PATCH", "PUT"])
def api_sua(ma: str):
    try:
        payload = dict(request.get_json(silent=True) or {})
        if _la_dong_tu_so_dau_tu(ma):
            # Dòng đồng bộ từ Rút tiền Cổ phiếu chỉ sửa được ngày/số tiền/ghi chú;
            # luôn giữ là Nạp tiền · Từ Cổ Phiếu để đồng bộ ngược về Cổ phiếu.
            payload["action"] = "Nạp tiền"
            payload["source_origin"] = NGUON_GOC_TU_CO_PHIEU
            payload["withdraw_purpose"] = ""
        du = chuan_bi_ghi(dict(payload, id=ma))
```

```python
    if (cu[0].get("category") or "") != TIEN_MAT:
        raise PermissionError("Giao dịch này sinh từ Sổ đầu tư, chỉ sửa được tại Sổ giao dịch.")
    dong_sync = _la_dong_tu_so_dau_tu(ma)
    cp_row = _dong_co_phieu_lien_ket(ma) if dong_sync else None
```

## 2. Nội dung sau khi sửa

### 2.1. Nhãn Hành động thống nhất (`static/cashflow.js`, `templates/quanlydongtien.html`)

- Chi tiết dòng đổi nhãn thành `Hành động` và lấy đúng nhãn của cột HÀNH ĐỘNG (`r.flow_label`: `Nạp vốn mới` / `Rút ra`).
- Form thêm và form sửa đổi nhãn hiển thị của select Hành động thành `Nạp vốn mới (+)` / `Rút ra (−)` (giá trị gửi backend vẫn là `Nạp tiền` / `Rút tiền`).

```javascript
      truong('Hành động', r.flow_label || r.action || '—') +
```

```html
                <option value="Nạp tiền">Nạp vốn mới (+)</option>
                <option value="Rút tiền">Rút ra (−)</option>
```

```javascript
      '<div class="field"><label>Nạp/Rút tiền</label><select data-edit="action"><option value="Nạp tiền"' + (r.action === 'Nạp tiền' ? ' selected' : '') + '>Nạp vốn mới (+)</option><option value="Rút tiền"' + (r.action === 'Rút tiền' ? ' selected' : '') + '>Rút ra (−)</option></select></div>' +
```

### 2.2. Bỏ icon Sửa trên dòng đồng bộ từ Sổ đầu tư (`static/cashflow.js`)

- Dòng có `origin === 'investment'` (gồm dòng `Từ Cổ Phiếu`) không hiển thị nút Sửa; vẫn giữ xem chi tiết và xóa.
- Bỏ khối khóa trường/ghi chú đồng bộ trong `batDauSua`.

```javascript
    var laDongTuSoDauTu = r.origin === 'investment';
    html += '<td class="ta-c"><div class="actions">' +
      '<button class="icon-btn icon-btn--sm cash-expand-btn" type="button" data-xem="' + esc(r.id) + '" title="' + (state.expandedId === r.id ? 'Thu gọn chi tiết' : 'Hiển thị chi tiết') + '">' +
      '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true">' +
      (state.expandedId === r.id ? '<path d="m18 15-6-6-6 6"/>' : '<path d="m6 9 6 6 6-6"/>') +
      '</svg></button>' +
      (laDongTuSoDauTu ? '' : '<button class="icon-btn icon-btn--sm" type="button" data-sua="' + esc(r.id) + '" title="Sửa giao dịch">' +
        '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><use href="#i-edit"></use></svg></button>') +
      '<button class="icon-btn icon-btn--sm icon-btn--danger" type="button" data-xoa="' + esc(r.id) + '" title="Xóa giao dịch">' +
      '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><use href="#i-trash"></use></svg></button>' +
      '</div></td>';
```

### 2.3. Backend (`cash.py`)

- Bỏ nhánh ép trường trong `api_sua`; `sua_giao_dich` từ chối dòng đồng bộ từ Cổ phiếu với `PermissionError` (`chỉ sửa được tại menu Cổ phiếu`).
- Giữ nguyên luồng xóa dòng đồng bộ tại Nguồn tiền (kiểm tra số dư Nguồn tiền, xóa metadata và dòng Cổ phiếu liên kết).
- Dọn hàm/hằng không còn dùng: `NGUON_GOC_TU_CO_PHIEU`, `MUC_DICH_KENH`, `_so_du_tien_mat_co_phieu`; bỏ tham số `nap_thay_the` của `_so_du_nguon_tien_sau`.

```python
        payload = dict(request.get_json(silent=True) or {})
        du = chuan_bi_ghi(dict(payload, id=ma))
```

```python
    if (cu[0].get("category") or "") != TIEN_MAT:
        raise PermissionError("Giao dịch này sinh từ Sổ đầu tư, chỉ sửa được tại Sổ giao dịch.")
    if _la_dong_tu_so_dau_tu(ma):
        raise PermissionError(
            "Giao dịch này sinh từ Sổ đầu tư, chỉ sửa được tại menu Cổ phiếu."
        )
```

### 2.4. Template cache-busting

`templates/quanlydongtien.html`:

```html
<script src="{{ url_for('static', filename='cashflow.js') }}?v=202612211015"></script>
```

`templates/sodautu.html`:

```html
              data-src="{{ url_for('cash.trang_chu') }}?embed=1&v=202612211015"></iframe>
```

## 3. Kiểm chứng

- Thay 2 test sửa dòng đồng bộ bằng `test_cash_edit_synced_inflow_is_blocked`; giữ 2 test xóa đồng bộ.
- `node --check static/cashflow.js`, `py_compile cash.py sodautu.py` — không lỗi.
- `.\\WPy64-3.13.12.0\\python\\python.exe -m unittest discover -s tests` — 25/25 test đạt.
- Cập nhật `specs/spec-menu-nguon-tien.md` (FR-014) và `specs/spec-menu-co-phieu.md` (mục Rút tiền).
- Khởi động lại `app.py`.
