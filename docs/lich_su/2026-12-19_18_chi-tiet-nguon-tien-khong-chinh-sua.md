# Khóa chỉnh sửa khi xem chi tiết Nguồn tiền

- **Thời gian:** 2026-12-19 15:05
- **Loại:** Điều chỉnh UI / Sửa lỗi
- **Tệp liên quan:** `static/cashflow.js`, `static/cashflow.css`, `templates/quanlydongtien.html`
- **Trạng thái:** Hoàn tất

## Yêu cầu (nguyên văn)

> Nhưng sao tôi vẫn điều chỉnh được khi mở chi tiết.

## 1. Nội dung trước khi sửa

Phần chi tiết Nguồn tiền dùng ô `<input readonly>`, trường vẫn hiển thị giống ô nhập liệu và người dùng có thể focus/chọn nội dung.

```html
<input type="text" value="1.000.000 ₫" readonly>
```

## 2. Nội dung sau khi sửa

Phần chi tiết dùng ô hiển thị thuần, không nhận click hay tương tác chỉnh sửa.

```html
<div class="detail-readonly">1.000.000 ₫</div>
```

## 3. Kiểm chứng

- Icon mũi tên chỉ mở chi tiết chỉ đọc.
- Việc chỉnh sửa chỉ được thực hiện qua icon Sửa.
- Đã tăng phiên bản CSS/JS để trình duyệt nạp bản mới.
