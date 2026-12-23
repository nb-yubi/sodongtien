# Chi tiêu — bỏ mục `Tiền rút từ đầu tư` khỏi dropdown Nguồn tiền

- **Thời gian:** 2026-12-23 09:29
- **Loại:** Điều chỉnh UI
- **Tệp liên quan:** `static/expense.js`, `templates/quanlychitieu.html`
- **Trạng thái:** Hoàn tất

## Yêu cầu (nguyên văn)

> xóa bỏ
> [ảnh chụp dropdown Nguồn tiền, gạch chéo mục "Tiền rút từ đầu tư"]

## 1. Nội dung hiện tại (trước khi sửa)

`static/expense.js` — dropdown nguồn tiền lấy toàn bộ dữ liệu, còn mục `Tiền rút từ đầu tư`:

```javascript
    var mangNguon = thuThap('payment_source', state.meta.nguon_tien || []);
```

## 2. Nội dung sau khi sửa

`static/expense.js` — lọc bỏ mục trong `NGUON_AN` (`Tiền rút từ đầu tư`) khỏi dropdown nguồn tiền:

```javascript
    var mangNguon = thuThap('payment_source', state.meta.nguon_tien || []).filter(function (n) {
      return NGUON_AN.indexOf(n) === -1;
    });
```

`templates/quanlychitieu.html` — tăng phiên bản CSS/JS lên `v=202612230930`.

## 3. Thay đổi chi tiết

| Hạng mục | Trước | Sau |
|---|---|---|
| Dropdown Nguồn tiền | Có mục `Tiền rút từ đầu tư` | Đã bỏ mục `Tiền rút từ đầu tư` |
| Cache CSS/JS | `v=202612230922` | `v=202612230930` |

## 4. Kiểm chứng

- Kiểm tra cú pháp `static/expense.js` bằng `node --check static/expense.js`.

## 5. Ghi chú / việc còn lại

- Người dùng cần tải lại trang (Ctrl+F5) để thấy thay đổi.
