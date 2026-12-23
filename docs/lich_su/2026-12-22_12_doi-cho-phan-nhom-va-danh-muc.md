# Thêm khoản chi: đổi chỗ trường `Danh mục` và `Phân nhóm`

- **Thời gian:** 2026-12-22 13:21
- **Loại:** Điều chỉnh UI
- **Tệp liên quan:** `templates/quanlychitieu.html`
- **Trạng thái:** Hoàn tất

## Yêu cầu (nguyên văn)

> đổi vị trí Danh Mục và Phân Nhóm cho nhau

## 1. Nội dung hiện tại (trước khi sửa)

`templates/quanlychitieu.html`, trong `<form id="expense-form">`:

```html
        <div class="field">
          <label for="ef-date">Ngày giao dịch</label>
          <input id="ef-date" type="text" placeholder="YYYY/MM/DD">
        </div>
        <div class="field">
          <label for="ef-category">Danh mục</label>
          <select id="ef-category"></select>
        </div>
        <div class="field">
          <label for="ef-group">Phân nhóm</label>
          <select id="ef-group"></select>
        </div>
        <div class="field">
          <label for="ef-source">Nguồn tiền / Ví</label>
          <select id="ef-source"></select>
        </div>
```

Thứ tự: Ngày giao dịch → **Danh mục → Phân nhóm** → Nguồn tiền / Ví.

## 2. Nội dung sau khi sửa

```html
        <div class="field">
          <label for="ef-date">Ngày giao dịch</label>
          <input id="ef-date" type="text" placeholder="YYYY/MM/DD">
        </div>
        <div class="field">
          <label for="ef-group">Phân nhóm</label>
          <select id="ef-group"></select>
        </div>
        <div class="field">
          <label for="ef-category">Danh mục</label>
          <select id="ef-category"></select>
        </div>
        <div class="field">
          <label for="ef-source">Nguồn tiền / Ví</label>
          <select id="ef-source"></select>
        </div>
```

Thứ tự: Ngày giao dịch → **Phân nhóm → Danh mục** → Nguồn tiền / Ví.

## 3. Thay đổi chi tiết

| Vị trí | Trước | Sau |
|---|---|---|
| Ô 2 | Danh mục (`#ef-category`) | Phân nhóm (`#ef-group`) |
| Ô 3 | Phân nhóm (`#ef-group`) | Danh mục (`#ef-category`) |

Chỉ đổi thứ tự 2 khối HTML; `id`, nhãn, danh sách lựa chọn và logic JS (`expense.js`) không đổi. Không cần tăng version JS; template tự nạp lại nhờ `TEMPLATES_AUTO_RELOAD=True`.

## 4. Kiểm chứng

Trình duyệt headless (đã đăng nhập), mở drawer **Thêm khoản chi**, 0 lỗi console, 0 request thất bại. Thứ tự nhãn đọc từ DOM:

```
Ngày giao dịch, Phân nhóm, Danh mục, Nguồn tiền / Ví, Nội dung, Số tiền (VNĐ), Ghi chú
```

Danh sách lựa chọn vẫn đúng như mục 151: Phân nhóm `['Thiết yếu', 'Linh hoạt', 'Khẩn Cấp', 'Cố Định']`, Danh mục 8 khoản chi, Nguồn tiền 3 lựa chọn; lịch flatpickr vẫn hoạt động.

## 5. Ghi chú / việc còn lại

- Không có thay đổi dữ liệu hay công thức tính; chỉ bố cục biểu mẫu.
