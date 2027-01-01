# Thêm cột Số tiền nạp và tổng Số tiền nạp vào bảng Chi tiêu

- **Thời gian:** 2027-01-01 09:40
- **Loại:** Điều chỉnh UI
- **Tệp liên quan:** `templates/quanlychitieu.html`, `static/expense.js`, `static/expense.css`, `specs/spec-menu-chi-tieu.md`
- **Trạng thái:** Hoàn tất

## Yêu cầu (nguyên văn)

> menu chi tiêu bạn thêm cột SỐ TIỀN NẠP và thêm cột tổng của số tiền nạp

## 1. Nội dung hiện tại (trước khi sửa)

```html
<!-- templates/quanlychitieu.html -->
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
<tbody id="expense-tbody"></tbody>
<tfoot id="expense-tfoot">
  <tr class="total-row">
    <td colspan="5">Tổng cộng chi tiêu (theo bộ lọc)</td>
    <td class="ta-r mono" id="tfoot-total-amount">0 ₫</td>
    <td></td>
  </tr>
</tfoot>
```

```javascript
/* static/expense.js - dongHTML() */
html += '<td class="cell-title"><b>' + esc(r.title) +
  (r.linked_cash_flow_id ? '<span class="sync-tag">đồng bộ</span>' : '') + '</b>' +
  (r.note ? '<div class="ghi-chu">' + esc(r.note) + '</div>' : '') + '</td>';

html += '<td class="ta-r amount-cell ' + tienHien.lop + '">' + tienHien.chu + '</td>';
...
if (mo) html += '<tr class="edit-row expense-detail-row"><td colspan="7">' + chiTietHTML(r) + '</td></tr>';
```

```javascript
/* static/expense.js - renderTable() */
tbody.innerHTML = ds.length
  ? ds.map(dongHTML).join('')
  : '<tr><td colspan="7" class="empty"><b>Chưa có giao dịch nào</b>Bấm “Thêm khoản chi” hoặc đổi bộ lọc.</td></tr>';

var tong = ds.reduce(function (s, r) {
  return r.record_type === 'expense' ? s + so(r.amount) : s;
}, 0);

$('#tfoot-total-amount').textContent = tien(tong);
```

```css
/* static/expense.css */
table.ledger.expense-table { min-width: 900px; }
```

## 2. Nội dung sau khi sửa

```html
<!-- templates/quanlychitieu.html -->
<colgroup>
  <col style="width:92px">
  <col style="width:92px">
  <col style="width:120px">
  <col style="width:132px">
  <col>
  <col style="width:126px">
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
    <th class="ta-r">Số tiền nạp (VNĐ)</th>
    <th class="ta-r">Số tiền (VNĐ)</th>
    <th class="ta-c">Thao tác</th>
  </tr>
</thead>
<tbody id="expense-tbody"></tbody>
<tfoot id="expense-tfoot">
  <tr class="total-row">
    <td colspan="5">Tổng cộng chi tiêu (theo bộ lọc)</td>
    <td class="ta-r mono amount-cell--income" id="tfoot-total-topup">0 ₫</td>
    <td class="ta-r mono" id="tfoot-total-amount">0 ₫</td>
    <td></td>
  </tr>
</tfoot>
```

```javascript
/* static/expense.js - dongHTML() */
html += '<td class="cell-title"><b>' + esc(r.title) +
  (r.linked_cash_flow_id ? '<span class="sync-tag">đồng bộ</span>' : '') + '</b>' +
  (r.note ? '<div class="ghi-chu">' + esc(r.note) + '</div>' : '') + '</td>';

html += '<td class="ta-r amount-cell amount-cell--income">' +
  (r.record_type === 'income' ? soGon(so(r.amount)) + ' ₫' : '') + '</td>';

html += '<td class="ta-r amount-cell ' + tienHien.lop + '">' + tienHien.chu + '</td>';
...
if (mo) html += '<tr class="edit-row expense-detail-row"><td colspan="8">' + chiTietHTML(r) + '</td></tr>';
```

```javascript
/* static/expense.js - renderTable() */
tbody.innerHTML = ds.length
  ? ds.map(dongHTML).join('')
  : '<tr><td colspan="8" class="empty"><b>Chưa có giao dịch nào</b>Bấm “Thêm khoản chi” hoặc đổi bộ lọc.</td></tr>';

var tong = ds.reduce(function (s, r) {
  return r.record_type === 'expense' ? s + so(r.amount) : s;
}, 0);
var tongNap = ds.reduce(function (s, r) {
  return r.record_type === 'income' ? s + so(r.amount) : s;
}, 0);

$('#tfoot-total-topup').textContent = tien(tongNap);
$('#tfoot-total-amount').textContent = tien(tong);
```

```css
/* static/expense.css */
table.ledger.expense-table { min-width: 1020px; }
```

Bump cache: `expense.css?v=202701010945`, `expense.js?v=202701010945`.

## 3. Thay đổi chi tiết

| Hạng mục | Trước | Sau |
|---|---|---|
| Số cột bảng | 7 | 8 |
| Cột mới | — | `Số tiền nạp (VNĐ)` đặt trước cột `Số tiền (VNĐ)`; chỉ bản ghi `income` (`Nạp tiền`) có giá trị, các dòng khác để trống |
| Chân bảng | 1 tổng chi tiêu | 2 tổng: tổng `Số tiền nạp` theo bộ lọc (`#tfoot-total-topup`) và `Tổng cộng chi tiêu (theo bộ lọc)` (`#tfoot-total-amount`) |
| Dòng chi tiết / rỗng | `colspan="7"` | `colspan="8"` |
| Chiều rộng tối thiểu bảng | 900px | 1020px |

## 4. Kiểm chứng

- `node --check static/expense.js`: hợp lệ.
- Chạy `.\\WPy64-3.13.12.0\\python\\python.exe -m unittest tests.test_expense_reference_data tests.test_rut_tien_co_phieu`: **36/36 test đạt**.
