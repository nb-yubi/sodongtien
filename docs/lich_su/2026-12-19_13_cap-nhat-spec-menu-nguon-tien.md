# Cập nhật Spec Kit menu Nguồn tiền

- **Thời gian:** 2026-12-19 14:20
- **Loại:** Tài liệu
- **Tệp liên quan:** `specs/spec-menu-nguon-tien.md`
- **Trạng thái:** Hoàn tất

## Yêu cầu (nguyên văn)

> Dựa vào menu nguồn tiền bạn điều chỉnh lại spec-menu-nguon-tien.md để giống chức năng hiện tại của UI

## 1. Nội dung hiện tại (trước khi sửa)

Spec mô tả các yêu cầu ban đầu nhưng chưa ghi đầy đủ hành vi UI đang triển khai: nút thêm inline, sửa inline, xem chi tiết, lọc/sắp xếp, thống kê theo bộ lọc và đồng bộ dữ liệu.

## 2. Nội dung sau khi sửa

Spec được cập nhật thành bản chính theo chức năng hiện tại:

- Đúng 3 tầng giao diện.
- Form thêm/sửa có 6 trường.
- Nạp/Rút khóa trường không liên quan.
- CRUD, chi tiết chỉ đọc và xác nhận xóa.
- KPI, bộ lọc, tìm kiếm, sắp xếp và tổng chân bảng.
- Danh mục nguồn gốc/mục đích lấy từ `expense_reference_data`.
- Đồng bộ Rút Chi tiêu và Rút Đầu tư theo mục đích.

## 3. Kiểm chứng

- Đối chiếu spec với template `quanlydongtien.html`.
- Đối chiếu spec với `cash.py`.
- Đối chiếu spec với `static/cashflow.js`.

## 4. Ghi chú

- Không thay đổi mã nguồn ứng dụng trong yêu cầu này.
