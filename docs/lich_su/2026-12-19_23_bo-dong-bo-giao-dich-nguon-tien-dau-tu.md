# Cập nhật số tiền mặt riêng của kênh khi rút từ Nguồn tiền

- **Thời gian:** 2026-12-19 21:06
- **Loại:** Chức năng / Dữ liệu
- **Tệp liên quan:** `cash.py`, `tests/test_expense_reference_data.py`, `specs/spec-menu-nguon-tien.md`
- **Trạng thái:** Hoàn tất

## Yêu cầu (nguyên văn)

> Ý tôi là chương trình đều chỉnh như spec nguồn tiền.

## Nội dung trước khi sửa

Rút tiền theo mục đích đầu tư tự tạo giao dịch Mua/Gửi mới/Nạp tiền trong kênh Cổ phiếu, Tiết kiệm, Chứng chỉ quỹ hoặc Tự động sinh lời.

## Nội dung sau khi sửa

- Chỉ Rút tiền Chi tiêu được đồng bộ sang Quản lý chi tiêu.
- - Rút tiền theo mục đích đầu tư không tạo dòng giao dịch trong menu kênh đích.
- Mỗi mục đích đầu tư cập nhật số dư tiền mặt riêng của kênh tương ứng.
- Khi tải dữ liệu Sổ đầu tư/Nguồn tiền, tự xóa các dòng đầu tư đồng bộ cũ còn sót.
- Giao dịch đầu tư đánh dấu dùng tiền mặt trừ số dư riêng của kênh.
- Sửa/xóa giao dịch đầu tư hoặc giao dịch Nguồn tiền được tính lại số dư riêng.
- Test kiểm tra bốn mục đích đầu tư không tạo giao dịch kênh đích và duy trì số dư riêng.
