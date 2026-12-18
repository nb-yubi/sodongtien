# Đổi tiêu đề khi chọn kênh Cổ phiếu

- **Thời gian:** 2026-12-18 09:21
- **Loại:** Điều chỉnh UI
- **Tệp liên quan:** `templates/sodautu.html`, `static/ledger.js`
- **Trạng thái:** Hoàn tất

## Yêu cầu (nguyên văn)

> SỔ TIẾT KIỆM sửa thành CỔ PHIẾU

## 1. Nội dung hiện tại (trước khi sửa)

```html
<div class="page-head">
  <div>
    <h1>SỔ TIẾT KIỆM</h1>
  </div>
```

```javascript
state.cat = catMoi;
if (catMoi === 'Tiết kiệm') {
```

## 2. Nội dung sau khi sửa

```html
<div class="page-head">
  <div>
    <h1 id="ledger-page-title">SỔ TIẾT KIỆM</h1>
  </div>
```

Khi chọn kênh Cổ phiếu, nội dung tiêu đề được cập nhật thành:

```html
<h1 id="ledger-page-title">CỔ PHIẾU</h1>
```

```javascript
state.cat = catMoi;
var tieuDeTrang = $('#ledger-page-title');
if (tieuDeTrang) {
  tieuDeTrang.textContent = catMoi === 'Cổ phiếu' ? 'CỔ PHIẾU' : 'SỔ TIẾT KIỆM';
}
if (catMoi === 'Tiết kiệm') {
```

## 3. Thay đổi chi tiết

| Hạng mục | Trước | Sau |
|---|---|---|
| Tiêu đề kênh Cổ phiếu | Luôn hiện `SỔ TIẾT KIỆM` | Hiện `CỔ PHIẾU` khi chọn Cổ phiếu |
| Tiêu đề kênh Tiết kiệm | `SỔ TIẾT KIỆM` | Giữ nguyên `SỔ TIẾT KIỆM` |
| CSS | Không đổi | Không đổi |
| URL JavaScript | `ledger.js?v=202612180915` | `ledger.js?v=202612180921` |

## 4. Kiểm chứng

- Kiểm tra cú pháp JavaScript bằng `node --check`.
- Kiểm tra whitespace bằng `git diff --check`.
- Khởi động lại server; xác nhận tiến trình mới lắng nghe cổng 5000 và trả HTTP 200 cho `ledger.js?v=202612180921`.

## 5. Ghi chú / việc còn lại

- Chọn Kênh đầu tư > Cổ phiếu để thấy tiêu đề mới.
