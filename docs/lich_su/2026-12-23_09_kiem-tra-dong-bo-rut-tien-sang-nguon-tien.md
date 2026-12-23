# Kiểm tra đồng bộ "Rút tiền về Nguồn tiền" không cập nhật sang Nguồn tiền

- **Thời gian:** 2026-12-23 10:04
- **Loại:** Sửa lỗi
- **Tệp liên quan:** `chitieu.py`, tiến trình `app.py` đang chạy, CSDL `expense_transactions` / `investment_transactions`
- **Trạng thái:** Hoàn tất

## Yêu cầu (nguyên văn)

> chi tiếu rút tiền về nguồn tiền tôi không thấy tự động cập nhật sang nguồn tiền, kiểm tra lại giúp tôi

## 1. Nội dung hiện tại (trước khi sửa)

- Tiến trình `app.py` đang chạy được khởi động lúc `2026-12-23 07:59:49`, trước thời điểm sửa mã đồng bộ (~09:50). `app.py` chạy `debug=False` nên không tự nạp lại mã Python mới.
- Trong CSDL có bản ghi `expense_transactions` danh mục `Rút tiền về Nguồn tiền` (800.000 ₫, id `a5ec3503-a2d2-4a33-b4ee-c2e790189f4a`) nhưng `investment_transactions` chưa có dòng liên kết `linked_expense_id` tương ứng.
- Mã nguồn `chitieu.py` trên đĩa đã có `_dong_bo_chuyen_dau_tu()` đồng bộ danh mục này.

## 2. Nội dung sau khi sửa

- Khởi động lại tiến trình `app.py` để nạp mã Python mới (tiến trình cũ PID 26144 → tiến trình mới PID 18048, giờ khởi động `2026-12-23 10:03:45`).
- Chạy `chitieu.dong_bo_hai_chieu()` để đồng bộ ngay dữ liệu hiện có.

## 3. Thay đổi chi tiết

| Hạng mục | Trước | Sau |
|---|---|---|
| Mã Python đang chạy | Bản cũ (trước khi thêm đồng bộ) | Bản mới đã khởi động lại |
| Dòng Nguồn tiền cho khoản rút 800.000 ₫ | Chưa có | Đã tạo: `Tiền mặt` / `Nạp tiền`, nguồn `Tài khoản ngân hàng`, liên kết `linked_expense_id = a5ec3503-a2d2-4a33-b4ee-c2e790189f4a` |
| Tiền mặt còn lại ở Chi tiêu | 805.000 ₫ (trước khi lưu khoản rút 800.000 ₫) | 5.000 ₫ |

## 4. Kiểm chứng

- Đọc CSDL trước khi sửa: có 1 khoản `Rút tiền về Nguồn tiền` 800.000 ₫, chưa có dòng `investment_transactions` liên kết.
- Sau khi khởi động lại và đồng bộ: `tinh_tien_mat_con_lai() = 5000.0`; truy vấn `investment_transactions` theo `linked_expense_id` trả về 1 dòng đúng thông tin.
- HTTP `http://127.0.0.1:5000/` phản hồi 302 (server hoạt động bình thường).

## 5. Ghi chú / việc còn lại

- Nếu trình duyệt còn hiển thị giao diện cũ, tải lại trang (Ctrl+F5) để nhận phiên bản JS `?v=202612231010`.
- Khi lưu khoản `Rút tiền về Nguồn tiền` mới, dòng Nguồn tiền sẽ được tạo tự động; nếu xóa/đổi danh mục bên Chi tiêu, dòng Nguồn tiền liên kết cũng được gỡ.
