# Chống rút tiền vượt số tiền đã nạp

- **Thời gian:** 2026-12-19 15:25
- **Loại:** Chức năng / Kiểm tra dữ liệu
- **Tệp liên quan:** `cash.py`, `static/cashflow.js`, `specs/spec-menu-nguon-tien.md`, `tests/test_expense_reference_data.py`
- **Trạng thái:** Hoàn tất

## Yêu cầu (nguyên văn)

> Thêm khống chế số tiền rút không được lớn hơn số tiền nạp.

## Nội dung sau khi sửa

- Máy chủ tính số dư: tổng Nạp tiền trừ tổng Rút tiền.
- Khi thêm hoặc sửa Rút tiền, số tiền không được vượt số dư còn lại.
- Khi sửa một dòng Rút tiền, dòng hiện tại được loại khỏi phép tính trước khi kiểm tra.
- Giao diện kiểm tra trước khi gửi API và hiển thị số tiền còn lại.
- Đã cập nhật FR-004 và SC-003 trong Spec Kit.
