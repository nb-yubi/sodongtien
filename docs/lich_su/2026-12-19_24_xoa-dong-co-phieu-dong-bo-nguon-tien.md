# Xóa dòng Cổ phiếu đồng bộ sai từ Nguồn tiền

- **Thời gian:** 2026-12-19 21:49
- **Loại:** Sửa lỗi dữ liệu / Kiểm tra
- **Tệp liên quan:** `app.py`, `cash.py`, `sodautu.py`, `investment_transactions`
- **Trạng thái:** Hoàn tất

## Yêu cầu (nguyên văn)

> Sao bạn lại phát sinh một dòng cổ phiếu

## Nội dung trước khi sửa

DB còn dòng Cổ phiếu Mua đồng bộ từ Nguồn tiền:

- Tài sản: `Đầu Tư Cổ Phiếu`
- Hành động: `Mua`
- Số tiền: `20.000 ₫`
- `linked_cash_flow_id`: `3e05e65e-39c9-47c4-abde-f353e451bbe8`

## Nội dung sau khi sửa

- Xóa dòng legacy `c8a5f310-2f30-4edb-9413-657aa44a9d78` khỏi `investment_transactions`.
- Bổ sung dọn dòng đầu tư đồng bộ giả khi khởi động ứng dụng.
- Khởi động lại server bằng Python của dự án.
- Xác nhận server cổng 5000 phản hồi HTTP 200.
- Xác nhận không còn dòng nào có `linked_cash_flow_id` hoặc mô tả đồng bộ Nguồn tiền trong bảng đầu tư.
