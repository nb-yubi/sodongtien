# Cập nhật đồng bộ Nguồn tiền theo mục đích rút

- **Thời gian:** 2026-12-19 14:36
- **Loại:** Dữ liệu / Chức năng / Tài liệu
- **Tệp liên quan:** `db/expense_reference_data.sql`, `cash.py`, `chitieu.py`, `specs/spec-menu-nguon-tien.md`, `tests/test_expense_reference_data.py`
- **Trạng thái:** Hoàn tất

## Yêu cầu (nguyên văn)

> Mở rộng mục đích rút và quy định đồng bộ từng mục đích sang đúng kênh.

## 1. Nội dung trước khi sửa

- Nguồn gốc chỉ có `Từ Tiền lương`, `Từ Cổ Phiếu`, `Từ Nguồn khác`.
- Mục đích rút chỉ có `Đầu Tư` và `Chi tiêu`.
- Rút tiền đầu tư chưa tạo giao dịch vào từng kênh đích.

## 2. Nội dung sau khi sửa

- Nguồn gốc: `Từ Tiền lương`, `Từ Cổ Phiếu`, `Từ Tiết Kiệm`, `Từ Nguồn khác`.
- Mục đích rút:
  - `Đầu Tư Cổ Phiếu`
  - `Gửi Tiết Kiệm`
  - `Chứng Chỉ Quỹ`
  - `Tự Động Sinh Lời`
  - `Chi tiêu`
- Rút Chi tiêu đồng bộ sang Quản lý chi tiêu.
- Rút đầu tư tự tạo giao dịch tối thiểu ở kênh tương ứng:
  - Cổ phiếu: Mua
  - Tiết kiệm: Gửi mới
  - Chứng chỉ quỹ: Mua
  - Tự động sinh lời: Nạp tiền

## 3. Kiểm chứng

- 7 test liên quan danh mục và validate đều đạt.
- Compile thành công các tệp Python.
- Đã kiểm tra `git diff --check`.

## 4. Việc còn lại

- Chạy lại `db/expense_reference_data.sql` trong Supabase.
- Khởi động lại ứng dụng sau khi SQL cập nhật xong.
