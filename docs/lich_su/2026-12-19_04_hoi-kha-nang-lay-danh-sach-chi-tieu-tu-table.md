# Lấy danh sách form Chi tiêu từ bảng dữ liệu cơ bản

- **Thời gian:** 2026-12-19 10:23
- **Loại:** Điều chỉnh UI
- **Tệp liên quan:** `db/expense_reference_data.sql`, `chitieu.py`, `static/expense.js`, `templates/quanlychitieu.html`
- **Trạng thái:** Chờ chạy migration trên Supabase

## Yêu cầu (nguyên văn)

> tôi muốn 3 cột cột phân nhóm , danh mục, nguồn tiền/ví này lấy dữ liệu động từ table , vậy có làm được không
>
> ý tôi là thêm table dữ liệu cơ bản cho 3 cột này

## 1. Nội dung hiện tại (trước khi sửa)

Danh sách bộ lọc Danh mục được khai báo trực tiếp trong HTML:

```html
<select id="category-select" aria-label="Lọc theo danh mục">
  <option value="all">Mọi danh mục</option>
  <option value="Nạp tiền">Nạp tiền</option>
  <option value="Chuyển đầu tư">Chuyển đầu tư</option>
  <option value="Ăn uống">Ăn uống</option>
  <option value="Nhà cửa">Nhà cửa</option>
  <option value="Di chuyển">Di chuyển</option>
  <option value="Mua sắm">Mua sắm</option>
  <option value="Gia đình &amp; Khác">Gia đình &amp; Khác</option>
</select>
```

Ba lựa chọn trong biểu mẫu được khai báo cứng phía server và mặc định trong JavaScript.

## 2. Nội dung sau khi sửa

HTML chỉ giữ lựa chọn “Mọi danh mục”; các danh mục còn lại được nạp từ `expense_reference_data`:

```html
<select id="category-select" aria-label="Lọc theo danh mục">
  <option value="all">Mọi danh mục</option>
</select>
```

Các ô Danh mục, Phân nhóm, Nguồn tiền/Ví và giá trị mặc định trong biểu mẫu được lấy từ bảng dữ liệu cơ bản. CSS không thay đổi.

## 3. Thay đổi chi tiết

| Hạng mục | Trước | Sau |
|---|---|---|
| Nguồn lựa chọn | Danh sách hardcode | Bảng `expense_reference_data`, có seed dữ liệu hiện tại |
| Phân nhóm mặc định | Mapping hardcode | `default_group` theo từng danh mục trong bảng |
| Kiểm tra khi lưu | So sánh với danh sách hardcode | Đối chiếu các lựa chọn đọc từ bảng |
| Bộ lọc và thống kê danh mục | Danh sách HTML/JS cố định | Nạp danh mục và loại giao dịch từ API |

## 4. Kiểm chứng

- 6 unit tests Python đạt.
- `node --check static\expense.js`, `py_compile` và `git diff --check` đạt.
- Chưa chạy migration SQL trên Supabase.

## 5. Ghi chú / việc còn lại

Chạy `db/expense_reference_data.sql` một lần trong Supabase SQL Editor rồi khởi động lại ứng dụng. Migration tạo bảng, nạp các lựa chọn hiện tại và bỏ CHECK liệt kê cứng Danh mục/Phân nhóm trên `expense_transactions`, để giá trị mới trong bảng cấu hình có thể được lưu.
