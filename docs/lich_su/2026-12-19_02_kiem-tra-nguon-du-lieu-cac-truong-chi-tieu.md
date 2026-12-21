# Kiểm tra nguồn dữ liệu các trường Chi tiêu

- **Thời gian:** 2026-12-19 10:21
- **Loại:** Kiểm tra
- **Tệp liên quan:** `chitieu.py`, `static/expense.js`, `templates/quanlychitieu.html`
- **Trạng thái:** Hoàn tất

## Yêu cầu (nguyên văn)

> UI chi tiêu, những cột phân nhóm , danh mục, nguồn tiền/ví bạn lấy từ table hiện ra hay là dùng  harcode?

## 1. Nội dung hiện tại (trước khi sửa)

Chưa xác định nguồn dữ liệu cho các trường Phân nhóm, Danh mục và Nguồn tiền/Ví.

## 2. Nội dung sau khi sửa

Đã xác định: danh sách lựa chọn được khai báo cứng trong `chitieu.py`, trả về qua `meta` của `/api/data`; JavaScript dùng `meta` để tạo các lựa chọn trong biểu mẫu. Còn giá trị giao dịch hiển thị trên bảng được đọc từ các bản ghi `expense_transactions`.

## 3. Thay đổi chi tiết

| Hạng mục | Kết quả |
|---|---|
| Danh mục | Danh sách hằng `DANH_MUC` |
| Phân nhóm | Danh sách hằng `NHOM` |
| Nguồn tiền/Ví | Danh sách hằng `NGUON_TIEN` |
| Giá trị đã lưu và hiển thị | Đọc từ bản ghi bảng `expense_transactions` |

## 4. Kiểm chứng

Đối chiếu các hằng và API trong `chitieu.py`, phần dựng lựa chọn trong `static/expense.js`, và bảng/biểu mẫu trong `templates/quanlychitieu.html`.

## 5. Ghi chú / việc còn lại

Không thay đổi chức năng hay mã nguồn.
