# Chi tiêu — đưa lọc Danh mục trước Nguồn tiền và bỏ `Chuyển đầu tư` khỏi danh mục lọc

- **Thời gian:** 2026-12-23 09:12
- **Loại:** Điều chỉnh UI
- **Tệp liên quan:** `templates/quanlychitieu.html`, `static/expense.js`
- **Trạng thái:** Hoàn tất

## Yêu cầu (nguyên văn)

> điều kiện tra tìm theo danh mục để trước nguồn tiền, và dữ liệu danh mục xổ xuống bỏ mục chuyển đầu tư

## 1. Nội dung hiện tại (trước khi sửa)

`templates/quanlychitieu.html` — lọc theo danh mục đứng sau nguồn tiền:

```html
<select id="group-select" aria-label="Lọc theo nhóm chi">
  <option value="all">Mọi nhóm chi</option>
</select>
<select id="source-select" aria-label="Lọc theo nguồn tiền">
  <option value="all">Mọi nguồn tiền</option>
</select>
<select id="category-select" aria-label="Lọc theo danh mục">
  <option value="all">Mọi danh mục</option>
</select>
```

`static/expense.js` — danh mục lọc lấy toàn bộ `danhMuc`:

```javascript
    $('#category-select').innerHTML = '<option value="all">Mọi danh mục</option>' +
      danhMuc.map(function (c) {
        return '<option value="' + esc(c.name) + '">' + esc(c.name) + '</option>';
      }).join('');
```

## 2. Nội dung sau khi sửa

`templates/quanlychitieu.html` — danh mục đứng trước nguồn tiền:

```html
<select id="group-select" aria-label="Lọc theo nhóm chi">
  <option value="all">Mọi nhóm chi</option>
</select>
<select id="category-select" aria-label="Lọc theo danh mục">
  <option value="all">Mọi danh mục</option>
</select>
<select id="source-select" aria-label="Lọc theo nguồn tiền">
  <option value="all">Mọi nguồn tiền</option>
</select>
```

`static/expense.js` — bỏ mục `Chuyển đầu tư` khỏi dropdown danh mục:

```javascript
    $('#category-select').innerHTML = '<option value="all">Mọi danh mục</option>' +
      danhMuc.filter(function (c) {
        return c.name !== 'Chuyển đầu tư';
      }).map(function (c) {
        return '<option value="' + esc(c.name) + '">' + esc(c.name) + '</option>';
      }).join('');
```

`templates/quanlychitieu.html` — tăng phiên bản CSS/JS lên `v=202612230912`.

## 3. Thay đổi chi tiết

| Hạng mục | Trước | Sau |
|---|---|---|
| Thứ tự lọc | Tháng → Nhóm chi → Nguồn tiền → Danh mục → Sắp xếp | Tháng → Nhóm chi → Danh mục → Nguồn tiền → Sắp xếp |
| Danh mục lọc | Có mục `Chuyển đầu tư` | Bỏ mục `Chuyển đầu tư` |
| Cache CSS/JS | `v=202612230904` | `v=202612230912` |

## 4. Kiểm chứng

- Kiểm tra cú pháp `static/expense.js` bằng `node --check static/expense.js`.

## 5. Ghi chú / việc còn lại

- Người dùng cần tải lại trang (Ctrl+F5) để thấy thay đổi.
