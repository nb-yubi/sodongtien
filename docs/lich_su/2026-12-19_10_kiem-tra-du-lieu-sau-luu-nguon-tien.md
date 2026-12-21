# Kiểm tra dữ liệu sau khi lưu Nguồn tiền

- **Thời gian:** 2026-12-19 14:10
- **Loại:** Kiểm tra / Sửa lỗi giao diện
- **Tệp liên quan:** `static/cashflow.js`, `templates/quanlydongtien.html`, `templates/sodautu.html`
- **Trạng thái:** Hoàn tất

## Yêu cầu (nguyên văn)

> sau khi tôi lưu thì mất hết dữ liệu, bạn kiểm tra lại giúp tôi

## 1. Nội dung hiện tại (trước khi sửa)

Giao dịch có thể được ghi thành công nhưng iframe và asset có thể giữ phiên bản trang/cũ hoặc chưa tải lại sau lần lưu.

## 2. Nội dung sau khi sửa

Tệp CSS/JS của Sổ đầu tư và Nguồn tiền được gắn phiên bản cache mới; iframe Nguồn tiền cũng dùng URL phiên bản mới. Sau khi lưu, dữ liệu được tải lại ngay và tải lại lần hai sau 150 ms.

## 3. Kết quả kiểm tra dữ liệu

Đã xác nhận Supabase có 1 bản ghi nạp tiền:

- Ngày: 2026-12-19
- Hành động: Nạp tiền
- Nguồn gốc: Từ Tiền lương
- Số tiền: 4.000.000 ₫
- Endpoint `/sodautu/dong-tien/api/data` trả `ok: true` và 1 dòng trong `events`.

## 4. Kiểm chứng

- Đã kiểm tra trực tiếp bảng `investment_transactions`.
- Đã kiểm tra bảng `cash_flow_transactions`.
- Đã gọi API JSON bằng Flask test client, nhận 1 giao dịch.
- Đã thêm cache-busting cho iframe và asset Nguồn tiền.

## 5. Ghi chú / việc còn lại

- Dữ liệu không bị xóa khỏi Supabase.
- Tải lại trang đầy đủ để trình duyệt nạp asset phiên bản mới.
