# Tách cột nạp tiền thành `Nạp tiền mặt` / `Nạp tiền TKNH` và đổi cột `Số tiền` thành `Số tiền chi`

- **Thời gian:** 2027-01-01 09:48
- **Loại:** Điều chỉnh UI
- **Tệp liên quan:** `templates/quanlychitieu.html`, `static/expense.js`, `static/expense.css`, `specs/spec-menu-chi-tieu.md`
- **Trạng thái:** Hoàn tất

## Yêu cầu (nguyên văn)

> bạn phân ra cột nạp tiền thành 2 loại là NẠP TIỀN MẶT và NẠP TIỀN TKNH
> còn cột SỐ TIỀN (VND) điều chỉnh thành SỐ TIỀN CHI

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
    <th class="ta-r">Nạp tiền mặt</th>
    <th class="ta-r">Nạp tiền TKNH</th>
    <th class="ta-r">Số tiền chi</th>
    <th class="ta-c">Thao tác</th>
  </tr>
</thead>
<tbody id="expense-tbody"></tbody>
<tfoot id="expense-tfoot">
  <tr class="total-row">
    <td colspan="5">Tổng cộng (theo bộ lọc)</td>
    <td class="ta-r mono amount-cell--income" id="tfoot-total-topup-cash">0 ₫</td>
    <td class="ta-r mono amount-cell--income" id="tfoot-total-topup-bank">0 ₫</td>
    <td class="ta-r mono" id="tfoot-total-amount">0 ₫</td>
    <td></td>
  </tr>
</tfoot>
```

```javascript
/* static/expense.js - cotNap() + dongHTML() */
function cotNap(r) {
  var nap = r.record_type === 'income' ? so(r.amount) : 0;
  if (!nap) return { mat: 0, tknh: 0 };
  if (r.payment_source === NGUON_VI_TIEN_MAT) return { mat: nap, tknh: 0 };
  if (r.payment_source === 'Tài khoản ngân hàng') return { mat: 0, tknh: nap };
  return { mat: 0, tknh: 0 };
}
...
html += '<td class="ta-r amount-cell amount-cell--income">' +
  (napHien.mat ? soGon(napHien.mat) + ' ₫' : '') + '</td>';

html += '<td class="ta-r amount-cell amount-cell--income">' +
  (napHien.tknh ? soGon(napHien.tknh) + ' ₫' : '') + '</td>';

html += '<td class="ta-r amount-cell ' + tienHien.lop + '">' + tienHien.chu + '</td>';
...
if (mo) html += '<tr class="edit-row expense-detail-row"><td colspan="9">' + chiTietHTML(r) + '</td></tr>';
```

```javascript
/* static/expense.js - renderTable() */
tbody.innerHTML = ds.length
  ? ds.map(dongHTML).join('')
  : '<tr><td colspan="9" class="empty"><b>Chưa có giao dịch nào</b>Bấm “Thêm khoản chi” hoặc đổi bộ lọc.</td></tr>';

var tong = 0, tongNapMat = 0, tongNapTknh = 0;
ds.forEach(function (r) {
  if (r.record_type === 'expense') {
    tong += so(r.amount);
  } else if (r.record_type === 'income') {
    var nap = cotNap(r);
    tongNapMat += nap.mat;
    tongNapTknh += nap.tknh;
  }
});

$('#tfoot-total-topup-cash').textContent = tien(tongNapMat);
$('#tfoot-total-topup-bank').textContent = tien(tongNapTknh);
$('#tfoot-total-amount').textContent = tien(tong);
```

```css
/* static/expense.css */
table.ledger.expense-table { min-width: 1140px; }
```

Bump cache: `expense.css?v=202701010948`, `expense.js?v=202701010948`.

## 3. Thay đổi chi tiết

| Hạng mục | Trước | Sau |
|---|---|---|
| Số cột bảng | 8 | 9 |
| Cột nạp tiền | 1 cột `Số tiền nạp (VNĐ)` gộp mọi khoản `Nạp tiền` | Tách 2 cột: `Nạp tiền mặt` (nguồn `Ví tiền mặt`) và `Nạp tiền TKNH` (nguồn `Tài khoản ngân hàng`) |
| Cột tiền chi | `Số tiền (VNĐ)` | `Số tiền chi` (dòng `Nạp tiền` vẫn để trống) |
| Chân bảng | Tổng cộng chi tiêu + 1 tổng nạp | `Tổng cộng (theo bộ lọc)` + tổng Nạp tiền mặt + tổng Nạp tiền TKNH + tổng Số tiền chi |
| Dòng chi tiết / rỗng | `colspan="8"` | `colspan="9"` |
| Chiều rộng tối thiểu bảng | 1020px | 1140px |

## 4. Kiểm chứng

- `node --check static/expense.js`: hợp lệ.
- Dữ liệu hiện tại: khoản nạp gồm `Ví tiền mặt` và `Tài khoản ngân hàng`, hiển thị đúng vào 2 cột tương ứng.
