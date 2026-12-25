# Tạo đặc tả menu Chi tiêu

- **Thời gian:** 2026-12-23 21:35
- **Loại:** Tài liệu
- **Tệp liên quan:** `specs/spec-menu-chi-tieu.md`, `templates/quanlychitieu.html`, `static/expense.js`, `static/expense.css`, `static/theme.js`, `chitieu.py`
- **Trạng thái:** Hoàn tất

## Yêu cầu (nguyên văn)

> bạn đọc chức năng của menu Chi tiêu ghi vào spec-menu-chi-tieu.md, file này để trong specs

## Nội dung trước khi tạo

Thư mục `specs` đã có đặc tả cho các menu Tiết kiệm, Nguồn tiền và Cổ phiếu, nhưng chưa có đặc tả độc lập cho menu Chi tiêu.

## Nội dung sau khi tạo

Đã tạo `specs/spec-menu-chi-tieu.md` bằng cách tổng hợp chức năng đang triển khai của màn hình Quản lý chi tiêu:

- Chế độ hiển thị trang đầy đủ và chế độ nhúng `?embed=1` trong Sổ đầu tư; đồng bộ giao diện Sáng/Tối.
- Cấu trúc ba tầng: thống kê, tra tìm, thao tác.
- Tầng thống kê: 6 thẻ KPI, hai bảng phân tích cơ cấu và chỉ báo `Đã dùng ngân sách`.
- Tầng tra tìm: tìm kiếm, chọn tháng, lọc nhóm chi/danh mục/nguồn tiền, sắp xếp, khoảng ngày `Từ ... Đến ...`.
- Tầng thao tác: thêm/sửa trong ngăn kéo, xóa có xác nhận, bảng 7 cột, chi tiết chỉ đọc, tổng cộng chân bảng.
- Quy tắc kiểm tra số tiền, `Rút tiền về Nguồn tiền`, đồng bộ hai chiều với Sổ đầu tư / Nguồn tiền, danh sách API và dữ liệu chính.

## Thay đổi chi tiết

| Hạng mục | Trước | Sau |
|---|---|---|
| Đặc tả menu Chi tiêu | Chưa có tệp độc lập trong `specs` | Thêm `specs/spec-menu-chi-tieu.md` |
| Phạm vi | Chỉ có tài liệu cũ `docs/3.quanlychitieu.md` | Bổ sung đặc tả theo định dạng Spec Kit trong `specs` |

## Kiểm chứng

- Đã đối chiếu template `templates/quanlychitieu.html`.
- Đã đối chiếu logic trong `static/expense.js`, `static/expense.css`, `static/theme.js` và `static/ledger.js`.
- Đã đối chiếu backend `chitieu.py`, dữ liệu tham chiếu `db/expense_reference_data.sql` và test `tests/test_expense_reference_data.py`.
- Không thay đổi mã nguồn ứng dụng.

## Ghi chú / việc còn lại

- Đặc tả phản ánh hành vi hiện tại; cập nhật lại khi có yêu cầu thay đổi nghiệp vụ hoặc giao diện menu Chi tiêu.
