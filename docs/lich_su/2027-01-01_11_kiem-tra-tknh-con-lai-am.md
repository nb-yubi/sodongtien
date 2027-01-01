# Kiểm tra thẻ `TKNH CÒN LẠI` hiển thị số âm

- **Thời gian:** 2027-01-01 10:43
- **Loại:** Kiểm tra
- **Tệp liên quan:** `static/expense.js`, dữ liệu bảng `expense_transactions` (Supabase)
- **Trạng thái:** Hoàn tất (chờ người dùng quyết định cách xử lý)

## Yêu cầu (nguyên văn)

> số tiền đã bị âm, bạn kiểm tra lại giúp tôi

## 1. Kết quả kiểm tra

Công thức thẻ: `TKNH CÒN LẠI` = tổng `Nạp tiền` (`record_type = income`, nguồn `Tài khoản ngân hàng`) − tổng chi (`record_type = expense`, nguồn `Tài khoản ngân hàng`) trong tháng đang chọn.

Dữ liệu tháng 2026/12:

- `TIỀN TKNH ĐÃ NẠP` = **6.000.000 ₫** (1 bản ghi ngày 2026-12-10: `Rút tiền cho Chi tiêu`, mục đích `Chi Tiêu - Tài Khoản NH`).
- `CHI TIÊU TKNH` = **6.011.300 ₫** (12 bản ghi chi nguồn `Tài khoản ngân hàng`):
  - 2026-12-15 `Gửi Q Như` — 3.000.000 ₫
  - Các khoản Ăn uống còn lại — 3.011.300 ₫, trong đó có bản ghi ngày **2026-12-31 `abc` — 600.000 ₫**.
- `TKNH CÒN LẠI` = 6.000.000 − 6.011.300 = **−11.300 ₫**.

Lần xem trước đó (trước khi có bản ghi `abc` 600.000 ₫) thẻ hiển thị: `CHI TIÊU TKNH` = 5.411.300 ₫ và `TKNH CÒN LẠI` = 588.700 ₫.

## 2. Kết luận

- Phép tính của code đúng; số âm phát sinh do tổng chi nguồn `Tài khoản ngân hàng` vượt tổng nạp nguồn `Tài khoản ngân hàng` đúng 11.300 ₫.
- Nguyên nhân trực tiếp so với trước: bản ghi chi ngày 2026-12-31 (`abc`, 600.000 ₫, nguồn `Tài khoản ngân hàng`) vừa được thêm vào.
- Chưa thay đổi code/dữ liệu; chờ người dùng chọn: xóa/điều chỉnh bản ghi `abc`, thêm khoản nạp TKNH còn thiếu, hoặc thay đổi cách hiển thị thẻ `TKNH CÒN LẠI` (ví dụ chặn không cho hiển thị âm).
