# Chi tiêu — lọc nhóm chi, nhãn Nhóm chi, tiêu đề in hoa và phụ đề theo tháng

- **Thời gian:** 2026-12-23 09:22
- **Loại:** Điều chỉnh UI
- **Tệp liên quan:** `templates/quanlychitieu.html`, `static/expense.js`
- **Trạng thái:** Hoàn tất

## Yêu cầu (nguyên văn)

> điều kiện tra tìm nhóm chi bỏ điều kiện : đầu tư, thu nhập
> chức năng thêm mới chữ phân nhóm sửa lại là Nhóm chi
> Tên tiêu đề: QUẢN LÝ CHI TIÊU hiển thị là chữ In Hoa
>
> Điều chỉnh tiêu đề : Sổ thu chi gia đình, theo dõi ngân sách chi tiêu từ Nguồn tiền và đồng bộ với sổ đầu tư thành  Sổ thu chi gia đình của tháng YYYY/MM 
>  YYYY/MM là tháng đang tra tìm

## 1. Nội dung hiện tại (trước khi sửa)

`templates/quanlychitieu.html`:

```html
<h1>Quản lý chi tiêu</h1>
<p class="page-sub">Sổ thu chi gia đình, theo dõi ngân sách chi tiêu từ Nguồn tiền và đồng bộ với sổ đầu tư.</p>
```

```html
<div class="field">
  <label for="ef-group">Phân nhóm</label>
  <select id="ef-group"></select>
</div>
```

`static/expense.js` — nhóm lọc lấy toàn bộ dữ liệu, gồm cả Thu nhập / Đầu tư:

```javascript
    var mangNhom = thuThap('tx_group', state.meta.nhom || []);
```

Phụ đề tĩnh, không đổi theo tháng tra tìm.

## 2. Nội dung sau khi sửa

`templates/quanlychitieu.html`:

```html
<h1>QUẢN LÝ CHI TIÊU</h1>
<p class="page-sub" id="expense-sub">Sổ thu chi gia đình của tháng</p>
```

```html
<div class="field">
  <label for="ef-group">Nhóm chi</label>
  <select id="ef-group"></select>
</div>
```

`static/expense.js` — bỏ `Thu nhập`, `Đầu tư` khỏi bộ lọc nhóm chi:

```javascript
    var mangNhom = thuThap('tx_group', state.meta.nhom || []).filter(function (g) {
      return NHOM_AN.indexOf(g) === -1;
    });
```

Cập nhật phụ đề theo tháng đang tra tìm trong `renderAll`:

```javascript
  function renderAll() {
    var sub = $('#expense-sub');
    if (sub) {
      sub.textContent = state.month === 'all'
        ? 'Sổ thu chi gia đình của tất cả các tháng'
        : 'Sổ thu chi gia đình của tháng ' + state.month;
    }
    var dsThang = banGhiThang();
    renderRail(dsThang);
```

`templates/quanlychitieu.html` — tăng phiên bản CSS/JS lên `v=202612230922`.

## 3. Thay đổi chi tiết

| Hạng mục | Trước | Sau |
|---|---|---|
| Lọc Nhóm chi | Có `Thu nhập`, `Đầu tư` | Đã bỏ `Thu nhập`, `Đầu tư` |
| Nhãn form Thêm mới | `Phân nhóm` | `Nhóm chi` |
| Tiêu đề chính | `Quản lý chi tiêu` | `QUẢN LÝ CHI TIÊU` |
| Phụ đề | Đoạn mô tả cố định | `Sổ thu chi gia đình của tháng YYYY/MM` theo tháng đang tra tìm (chọn tất cả → `của tất cả các tháng`) |
| Cache CSS/JS | `v=202612230912` | `v=202612230922` |

## 4. Kiểm chứng

- Kiểm tra cú pháp `static/expense.js` bằng `node --check static/expense.js`.

## 5. Ghi chú / việc còn lại

- Người dùng cần tải lại trang (Ctrl+F5) để thấy thay đổi.
