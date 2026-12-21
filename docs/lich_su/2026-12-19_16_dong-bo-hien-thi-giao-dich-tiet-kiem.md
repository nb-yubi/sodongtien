# Đồng bộ hiển thị giao dịch Tiết kiệm sau Rút Nguồn tiền

- **Thời gian:** 2026-12-19 14:52
- **Loại:** Sửa lỗi đồng bộ / Điều chỉnh UI
- **Tệp liên quan:** `static/cashflow.js`, `static/ledger.js`, `templates/sodautu.html`, `templates/quanlydongtien.html`
- **Trạng thái:** Hoàn tất

## Yêu cầu (nguyên văn)

> Trong kênh Tiết kiệm tôi không thấy giao dịch Gửi mới nào hết.

## Kiểm tra dữ liệu

Đã xác nhận giao dịch đồng bộ đã tồn tại trong Supabase:

- Kênh: Tiết kiệm
- Hành động: Gửi mới
- Tài sản mặc định: Gửi Tiết Kiệm
- Số tiền: 1.000.000 ₫
- `linked_cash_flow_id`: `b01a5e67-f22a-4197-bed1-2bc5cad2d523`

API `/sodautu/api/data` cũng trả giao dịch Tiết kiệm này.

## Nguyên nhân

Trang Sổ đầu tư được nạp trước khi iframe Nguồn tiền lưu giao dịch. Sau lưu, iframe không báo cho trang cha tải lại dữ liệu.

## Sau khi sửa

- Iframe Nguồn tiền gửi `postMessage` sau thêm, sửa hoặc xóa.
- Trang Sổ đầu tư nhận thông báo và gọi lại `nap()` để nạp dữ liệu mới.
- Đã tăng phiên bản `ledger.js`, `cashflow.js` và template iframe.
