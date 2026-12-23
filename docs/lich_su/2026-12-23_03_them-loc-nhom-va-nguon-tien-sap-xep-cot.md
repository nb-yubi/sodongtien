# Chi tiêu — thêm lọc Nhóm chi, Nguồn tiền và sắp xếp lại thứ tự cột

- **Thời gian:** 2026-12-23 09:04
- **Loại:** Điều chỉnh UI
- **Tệp liên quan:** `templates/quanlychitieu.html`, `static/expense.js`
- **Trạng thái:** Hoàn tất

## Yêu cầu (nguyên văn)

> điều kiện tra tìm thêm tra tìm theo danh mục, điều kiện này để trước điều kiện tra tìm theo danh mục
> và thêm đều kiện tra tìm theo nguồn tiền, điều kiện này để trước danh mục 
> và sắp xếp thứ tự cột như hình

## 1. Nội dung hiện tại (trước khi sửa)

`templates/quanlychitieu.html` — thanh lọc chỉ có Tháng, Danh mục, Sắp xếp:

```html
<select id="month-select" aria-label="Chọn tháng">
  <option value="all">Tất cả các tháng</option>
</select>
<select id="category-select" aria-label="Lọc theo danh mục">
  <option value="all">Mọi danh mục</option>
</select>
<select id="sort-select" aria-label="Sắp xếp">
```

Bảng — thứ tự cột cũ:

```html
<colgroup>
  <col style="width:92px">
  <col style="width:120px">
  <col>
  <col style="width:92px">
  <col style="width:132px">
  <col style="width:126px">
  <col style="width:76px">
</colgroup>
<thead>
  <tr>
    <th>Ngày</th>
    <th>Danh mục</th>
    <th>Nội dung &amp; ghi chú</th>
    <th>Nhóm chi</th>
    <th>Nguồn tiền</th>
    <th class="ta-r">Số tiền (VNĐ)</th>
    <th class="ta-c">Thao tác</th>
  </tr>
</thead>
```

`static/expense.js` — chỉ lọc theo `state.cat`, thẻ `dongHTML` theo thứ tự cũ:

```javascript
    if (state.cat !== 'all') {
      ds = ds.filter(function (r) { return r.category === state.cat; });
    }
```

```javascript
    html += '<td class="cell-date">' + esc(ngayHien(r.tx_date)) + '</td>';
    html += '<td>' + badge(r) + '</td>';

    html += '<td class="cell-title"><b>' + esc(r.title) +
      (r.linked_cash_flow_id ? '<span class="sync-tag">đồng bộ</span>' : '') + '</b>' +
      (r.note ? '<div class="ghi-chu">' + esc(r.note) + '</div>' : '') + '</td>';

    html += '<td><span class="group-pill" data-group="' + esc(r.tx_group) + '">' + esc(r.tx_group) + '</span></td>';
    html += '<td class="cell-source">' + esc(r.payment_source) + '</td>';
    html += '<td class="ta-r amount-cell ' + tienHien.lop + '">' + tienHien.chu + '</td>';
```

## 2. Nội dung sau khi sửa

`templates/quanlychitieu.html` — thêm 2 bộ lọc trước Danh mục: Nhóm chi, Nguồn tiền:

```html
<select id="month-select" aria-label="Chọn tháng">
  <option value="all">Tất cả các tháng</option>
</select>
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

Bảng — thứ tự cột theo số trong ảnh: Ngày (1), Nhóm chi (2), Danh mục (3), Nguồn tiền (4), Nội dung & ghi chú (5), Số tiền (6), Thao tác (7):

```html
<colgroup>
  <col style="width:92px">
  <col style="width:92px">
  <col style="width:120px">
  <col style="width:132px">
  <col>
  <col style="width:126px">
  <col style="width:76px">
</colgroup>
<thead>
  <tr>
    <th>Ngày</th>
    <th>Nhóm chi</th>
    <th>Danh mục</th>
    <th>Nguồn tiền</th>
    <th>Nội dung &amp; ghi chú</th>
    <th class="ta-r">Số tiền (VNĐ)</th>
    <th class="ta-c">Thao tác</th>
  </tr>
</thead>
```

`static/expense.js` — thêm state và lọc:

```javascript
    month: thangHienTai(),
    group: 'all',
    source: 'all',
    cat: 'all',
```

```javascript
    if (state.group !== 'all') {
      ds = ds.filter(function (r) { return r.tx_group === state.group; });
    }

    if (state.source !== 'all') {
      ds = ds.filter(function (r) { return r.payment_source === state.source; });
    }

    if (state.cat !== 'all') {
      ds = ds.filter(function (r) { return r.category === state.cat; });
    }
```

Nạp lựa chọn cho 2 bộ lọc mới từ dữ liệu bản ghi + `state.meta` và gắn sự kiện `change` cho `#group-select`, `#source-select`.

Thẻ dữ liệu `dongHTML` sắp lại đúng thứ tự cột:

```javascript
    html += '<td class="cell-date">' + esc(ngayHien(r.tx_date)) + '</td>';

    html += '<td><span class="group-pill" data-group="' + esc(r.tx_group) + '">' + esc(r.tx_group) + '</span></td>';
    html += '<td>' + badge(r) + '</td>';
    html += '<td class="cell-source">' + esc(r.payment_source) + '</td>';

    html += '<td class="cell-title"><b>' + esc(r.title) +
      (r.linked_cash_flow_id ? '<span class="sync-tag">đồng bộ</span>' : '') + '</b>' +
      (r.note ? '<div class="ghi-chu">' + esc(r.note) + '</div>' : '') + '</td>';

    html += '<td class="ta-r amount-cell ' + tienHien.lop + '">' + tienHien.chu + '</td>';
```

`templates/quanlychitieu.html` — tăng phiên bản CSS/JS lên `v=202612230904`.

## 3. Thay đổi chi tiết

| Hạng mục | Trước | Sau |
|---|---|---|
| Bộ lọc mới | Chỉ có Tháng, Danh mục | Thêm Nhóm chi và Nguồn tiền, cả hai đặt trước Danh mục |
| Thứ tự lọc | Tháng → Danh mục → Sắp xếp | Tháng → Nhóm chi → Nguồn tiền → Danh mục → Sắp xếp |
| Thứ tự cột | Ngày, Danh mục, Nội dung & ghi chú, Nhóm chi, Nguồn tiền, Số tiền, Thao tác | Ngày, Nhóm chi, Danh mục, Nguồn tiền, Nội dung & ghi chú, Số tiền, Thao tác |
| Cache CSS/JS | `v=202612230830` | `v=202612230904` |

## 4. Kiểm chứng

- Kiểm tra cú pháp `static/expense.js` bằng `node --check static/expense.js`.

## 5. Ghi chú / việc còn lại

- Cụm "thêm tra tìm theo danh mục, điều kiện này để trước điều kiện tra tìm theo danh mục" được hiểu là thêm lọc theo **Nhóm chi** đặt trước lọc Danh mục; cùng với lọc **Nguồn tiền** cũng đặt trước Danh mục.
- Người dùng cần tải lại trang (Ctrl+F5) để thấy thay đổi.
