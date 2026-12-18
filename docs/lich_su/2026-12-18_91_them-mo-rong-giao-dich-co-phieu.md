# Thêm nút mở rộng chi tiết giao dịch Cổ phiếu

- **Thời gian:** 2026-12-18 09:32
- **Loại:** Điều chỉnh UI
- **Tệp liên quan:** `static/ledger.js`, `templates/sodautu.html`
- **Trạng thái:** Hoàn tất

## Yêu cầu (nguyên văn)

> UI cố phiểu này, cột thao tác bạn cho thêm icon mũi tên lên xuống ( làm giống menu Tiết kiệm)

## 1. Nội dung hiện tại (trước khi sửa)

```javascript
(state.cat === 'Tiết kiệm'
  ? '<button class="icon-btn icon-btn--sm ledger-expand-btn" type="button" data-mo-chi-tiet="' + esc(r.id) + '" ' +
    'title="' + (state.expandedId === r.id ? 'Thu gọn chi tiết' : 'Hiển thị chi tiết') + '">' +
    '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true">' +
    (state.expandedId === r.id
      ? '<path d="m18 15-6-6-6 6"/>'
      : '<path d="m6 9 6 6 6-6"/>') +
    '</svg></button>'
  : '')
```

```javascript
if (state.cat === 'Tiết kiệm' && state.expandedId === r.id) {
  html += '<tr class="edit-row detail-row"><td colspan="9">' + chiTietHTML(r) + '</td></tr>';
}
```

Với Cổ phiếu, cột thao tác chỉ có Sửa và Xóa.

## 2. Nội dung sau khi sửa

```javascript
var coChiTietMoRong = state.cat === 'Tiết kiệm' || state.cat === 'Cổ phiếu';
html += '<td><div class="actions">' +
  (coChiTietMoRong
    ? '<button class="icon-btn icon-btn--sm ledger-expand-btn" type="button" data-mo-chi-tiet="' + esc(r.id) + '" ' +
      'title="' + (state.expandedId === r.id ? 'Thu gọn chi tiết' : 'Hiển thị chi tiết') + '">' +
      '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true">' +
      (state.expandedId === r.id
        ? '<path d="m18 15-6-6-6 6"/>'
        : '<path d="m6 9 6 6 6-6"/>') +
      '</svg></button>'
    : '');
```

```javascript
if ((state.cat === 'Tiết kiệm' || state.cat === 'Cổ phiếu') && state.expandedId === r.id) {
  html += '<tr class="edit-row detail-row"><td colspan="9">' + chiTietHTML(r) + '</td></tr>';
}
```

Nội dung chi tiết của Cổ phiếu có tiêu đề `Chi tiết giao dịch`; Tiết kiệm vẫn giữ `Chi tiết sổ tiết kiệm`.

## 3. Thay đổi chi tiết

| Hạng mục | Trước | Sau |
|---|---|---|
| Cột thao tác Cổ phiếu | Chỉ có Sửa, Xóa | Thêm mũi tên mở/thu gọn giống Tiết kiệm |
| Nội dung khi mở | Chưa có | Hiện biểu mẫu chi tiết chỉ đọc của giao dịch |
| CSS | Không đổi; dùng lại `.ledger-expand-btn` | Không đổi |
| URL JavaScript | `ledger.js?v=202612180927` | `ledger.js?v=202612180932` |

## 4. Kiểm chứng

- Kiểm tra cú pháp JavaScript bằng `node --check`.
- Kiểm tra whitespace bằng `git diff --check`.

## 5. Ghi chú / việc còn lại

- Tải lại trang để nhận phiên bản JavaScript mới.
