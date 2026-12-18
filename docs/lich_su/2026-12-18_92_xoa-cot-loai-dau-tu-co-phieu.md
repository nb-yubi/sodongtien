# Xóa cột Loại đầu tư ở kênh Cổ phiếu

- **Thời gian:** 2026-12-18 09:38
- **Loại:** Điều chỉnh UI
- **Tệp liên quan:** `static/ledger.js`, `templates/sodautu.html`
- **Trạng thái:** Hoàn tất

## Yêu cầu (nguyên văn)

> xóa cột loại đầu tư

## 1. Nội dung hiện tại (trước khi sửa)

```javascript
if (state.cat !== 'Tiết kiệm') html += '<td>' + badge(r.category) + '</td>';

['ledger-category-col', !laTietKiem],
['ledger-category-header', !laTietKiem],

footerLabel.colSpan = 5;
```

Khi chọn Cổ phiếu, tiêu đề và nhãn `Cổ phiếu` vẫn chiếm một cột.

## 2. Nội dung sau khi sửa

```javascript
if (state.cat !== 'Tiết kiệm' && state.cat !== 'Cổ phiếu') html += '<td>' + badge(r.category) + '</td>';

['ledger-category-col', !laTietKiem && !laCoPhieu],
['ledger-category-header', !laTietKiem && !laCoPhieu],

footerLabel.colSpan = state.cat === 'Cổ phiếu' ? 4 : 5;
```

Khi chọn Cổ phiếu, hàng dữ liệu không còn ô `Loại đầu tư`; các cột `colspan` của hàng rỗng, chi tiết, chỉnh sửa và tổng được cập nhật theo bảng 8 cột.

## 3. Thay đổi chi tiết

| Hạng mục | Trước | Sau |
|---|---|---|
| Cột `Loại đầu tư` ở Cổ phiếu | Hiển thị nhãn `Cổ phiếu` trên từng dòng | Ẩn tiêu đề và bỏ ô dữ liệu |
| Cột `Loại đầu tư` ở các kênh khác | Hiện theo hành vi cũ | Giữ nguyên |
| Căn chỉnh tổng và hàng chi tiết | Dựa trên 9 cột Cổ phiếu | Cập nhật đúng 8 cột |
| CSS | Không đổi | Không đổi |
| URL JavaScript | `ledger.js?v=202612180932` | `ledger.js?v=202612180938` |

## 4. Kiểm chứng

- Kiểm tra cú pháp JavaScript bằng `node --check`.
- Kiểm tra whitespace bằng `git diff --check`.

## 5. Ghi chú / việc còn lại

- Tải lại trang để nhận phiên bản JavaScript mới.
