# Làm rõ nguồn dữ liệu các ô trên form Chi tiêu

- **Thời gian:** 2026-12-19 10:22
- **Loại:** Kiểm tra
- **Tệp liên quan:** `static/expense.js`, `chitieu.py`, `templates/quanlychitieu.html`
- **Trạng thái:** Hoàn tất

## Yêu cầu (nguyên văn)

> ý tôi hỏi UI này

## 1. Nội dung hiện tại (trước khi sửa)

Chưa làm rõ nguồn dữ liệu của các giá trị đang hiển thị trong form “Thêm khoản chi”.

## 2. Nội dung sau khi sửa

Đã xác định: danh sách lựa chọn trong form lấy từ metadata hardcode phía server; giá trị mặc định khi thêm mới cũng được đặt trong `expense.js`. Khi sửa giao dịch, các giá trị được chọn được lấy từ bản ghi đã lưu.

## 3. Thay đổi chi tiết

| Trường | Nguồn lựa chọn / giá trị |
|---|---|
| Danh mục | Danh sách hardcode trả qua API; mặc định thêm mới là `Ăn uống` |
| Phân nhóm | Danh sách hardcode trả qua API; mặc định theo danh mục, ví dụ `Thiết yếu` |
| Nguồn tiền / Ví | Danh sách hardcode trả qua API; mặc định là `Tài khoản ngân hàng` |
| Khi sửa giao dịch | Lấy giá trị hiện tại từ bản ghi |

## 4. Kiểm chứng

Đối chiếu `dienLuaChonForm`, `nap` và `moDrawer` trong `static/expense.js`, cùng metadata API trong `chitieu.py`.

## 5. Ghi chú / việc còn lại

Không thay đổi chức năng hay mã nguồn.
