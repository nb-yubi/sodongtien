# Tai nap JavaScript KPI Co phieu

- **Thoi gian:** 2026-12-18 09:15
- **Loai:** Sua loi giao dien
- **Tep lien quan:** `templates/sodautu.html`, `static/ledger.js`
- **Trang thai:** Hoan tat

## Yeu cau (nguyen van)

> UI vẫn chưa thay đổi

## 1. Nội dung hiện tại (trước khi sửa)

Ảnh cho thấy đang chọn `Kênh đầu tư > Cổ phiếu` nhưng tầng thống kê vẫn hiện KPI Tiết kiệm. Điều tra cho thấy URL nạp JavaScript đang dùng phiên bản cũ:

```html
<script src="{{ url_for('static', filename='ledger.js') }}?v=202612171603"></script>
```

## 2. Nội dung sau khi sửa

```html
<script src="{{ url_for('static', filename='ledger.js') }}?v=202612180915"></script>
```

## 3. Thay đổi chi tiết

| Hạng mục | Trước | Sau |
|---|---|---|
| URL JavaScript | `v=202612171603` | `v=202612180915` để trình duyệt nạp bản script mới |
| Tầng thống kê | Màn hình đang hiển thị KPI Tiết kiệm khi chọn Cổ phiếu | Script hiện tại có nhánh cập nhật 5 KPI theo kênh Cổ phiếu |

## 4. Kiểm chứng

- Máy chủ cục bộ trả HTTP 200 cho `static/ledger.js` và nội dung có hàm KPI Cổ phiếu.
- Tăng query version của script để URL tài nguyên thay đổi.

## 5. Ghi chú / việc còn lại

- Không thay đổi menu, tầng tra tìm, tầng thao tác hoặc CSS.
- Tải lại trang để trình duyệt yêu cầu URL JavaScript mới.
