# Bỏ icon xổ xuống xem dữ liệu trên dòng Tiền vào từ Cổ phiếu ở Nguồn tiền

- **Thời gian:** 2026-12-21 10:28
- **Loại:** Điều chỉnh UI
- **Tệp liên quan:** `static/cashflow.js`, `templates/quanlydongtien.html`, `templates/sodautu.html`
- **Trạng thái:** Hoàn tất

## Yêu cầu (nguyên văn)

> nếu dữ liệu là loại tiền vào từ cổ phiếu thì không cần icon xổ xuống xem dữ liệu, xóa nó đi

(Ảnh: dòng `Tiền vào · Từ Cổ Phiếu · Nạp vốn mới` được khoanh đỏ ở cột PHÂN LOẠI/NGUỒN, icon mũi tên xổ xuống ở cột THAO TÁC bị gạch X đỏ.)

## 1. Nội dung trước khi sửa

`static/cashflow.js` — `dongHTML(r)` luôn hiển thị nút mũi tên xem chi tiết cho mọi dòng:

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

    html += '</tr>';
    if (state.expandedId === r.id) {
      html += '<tr class="edit-row detail-row"><td colspan="7">' + chiTietNguonTienHTML(r) + '</td></tr>';
```

## 2. Nội dung sau khi sửa

- Dòng có `origin === 'investment'` và `flow_type === 'inflow'` (Tiền vào từ Cổ phiếu) không còn nút mũi tên xem chi tiết; dòng này chỉ còn nút Xóa.
- Không render khối chi tiết cho dòng đó kể cả khi trạng thái `expandedId` còn giữ id cũ.

`static/cashflow.js`:

```javascript
    var laDongTuSoDauTu = r.origin === 'investment';
    var khongXemChiTiet = laDongTuSoDauTu && r.flow_type === 'inflow';
    html += '<td class="ta-c"><div class="actions">' +
      (khongXemChiTiet ? '' : '<button class="icon-btn icon-btn--sm cash-expand-btn" type="button" data-xem="' + esc(r.id) + '" title="' + (state.expandedId === r.id ? 'Thu gọn chi tiết' : 'Hiển thị chi tiết') + '">' +
        '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true">' +
        (state.expandedId === r.id ? '<path d="m18 15-6-6-6 6"/>' : '<path d="m6 9 6 6 6-6"/>') +
        '</svg></button>') +
      (laDongTuSoDauTu ? '' : '<button class="icon-btn icon-btn--sm" type="button" data-sua="' + esc(r.id) + '" title="Sửa giao dịch">' +
        '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><use href="#i-edit"></use></svg></button>') +
      '<button class="icon-btn icon-btn--sm icon-btn--danger" type="button" data-xoa="' + esc(r.id) + '" title="Xóa giao dịch">' +
      '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><use href="#i-trash"></use></svg></button>' +
      '</div></td>';

    html += '</tr>';
    if (state.expandedId === r.id && !khongXemChiTiet) {
      html += '<tr class="edit-row detail-row"><td colspan="7">' + chiTietNguonTienHTML(r) + '</td></tr>';
```

`templates/quanlydongtien.html`:

```html
<script src="{{ url_for('static', filename='cashflow.js') }}?v=202612211028"></script>
```

`templates/sodautu.html`:

```html
              data-src="{{ url_for('cash.trang_chu') }}?embed=1&v=202612211028"></iframe>
```

## 3. Kiểm chứng

- `node --check static/cashflow.js` — không lỗi.
- `.\\WPy64-3.13.12.0\\python\\python.exe -m unittest discover -s tests` — 25/25 test đạt.
- Khởi động lại `app.py`.
