# Thêm cột `NẠP VÀO` vào bảng lịch sử menu Nguồn tiền

- **Thời gian:** 2027-01-01 12:15
- **Loại:** Điều chỉnh UI / logic
- **Tệp liên quan:** `templates/quanlydongtien.html`, `static/cashflow.js`, `static/cashflow.css`, `cash.py`, `tests/test_expense_reference_data.py`, `tests/test_rut_tien_co_phieu.py`, `specs/spec-menu-nguon-tien.md`, `docs/4.quanlydongtien_tienmat.md`, `docs/Cau_truc_table.md`, `docs/quanhe__menu_table_file.md`
- **Trạng thái:** Hoàn tất

## Yêu cầu (nguyên văn)

> Thêm cột NẠP VÀO vào bảng lịch sử menu Nguồn tiền để biết khoản tiền được nạp vào Tài khoản NH / Thẻ tín dụng / Tiền mặt.
>
> Ảnh chú thích: `NẠP VÀO` (màu hồng) chèn giữa cột `NGUỒN GỐC TIỀN` và cột `SỐ TIỀN (VNĐ)` trong bảng lịch sử.

## 1. Nội dung hiện tại (trước khi sửa)

`templates/quanlydongtien.html` — bảng lịch sử 6 cột và form chưa có trường Nạp vào:

```html
<form id="cash-form" class="cash-form" data-form="add" autocomplete="off">
  ...
  <div class="field">
    <label for="cf-source-origin">Nguồn gốc tiền</label>
    <select id="cf-source-origin">
      <option value="">Chọn nguồn gốc</option>
    </select>
  </div>
  <div class="field">
    <label for="cf-withdraw-purpose">Mục đích rút</label>
    <select id="cf-withdraw-purpose" disabled>
      <option value="">Chọn mục đích</option>
    </select>
  </div>
  ...
</form>
```

```html
<table class="ledger cash-table" id="cash-table">
  <colgroup>
    <col style="width:92px">
    <col style="width:140px">
    <col>
    <col style="width:128px">
    <col style="width:190px">
    <col style="width:88px">
  </colgroup>
  <thead>
    <tr>
      <th>Ngày</th>
      <th>Hành động</th>
      <th>NGUỒN GỐC TIỀN</th>
      <th class="ta-r">Số tiền (VNĐ)</th>
      <th>Ghi chú</th>
      <th class="ta-c">Thao tác</th>
    </tr>
  </thead>
  <tfoot id="cash-tfoot">
    <tr class="total-row">
      <td colspan="3">Tổng theo bộ lọc</td>
      <td class="ta-r mono" id="tfoot-net">0 ₫</td>
      <td colspan="2" id="tfoot-detail" class="tfoot-detail"></td>
    </tr>
  </tfoot>
</table>
```

`static/cashflow.js` — bảng chỉ render 6 cột, chưa có trường nạp vào khi thêm/sửa/chi tiết:

```js
html += '<td class="cell-source"><b>' + esc(nguonGocHienThi(r)) + '</b>' +
  '<div class="ghi-chu">' + esc(r.category) + '</div></td>';

html += '<td class="ta-r amount-cell ' + tienHien.lop + '">' + tienHien.chu + '</td>';
html += '<td class="cell-note">' + esc(r.note || '—') + '</td>';
```

```js
var du = {
  tx_date: ngayISO($('#cf-date').value) || homNayISO(),
  action: action,
  source_origin: $('#cf-source-origin').value,
  withdraw_purpose: $('#cf-withdraw-purpose').value,
  amount: so($('#cf-amount').value),
  note: $('#cf-note').value.trim()
};
```

`static/cashflow.css`:

```css
.cash-form {
  display: grid;
  grid-template-columns: 120px 150px 150px minmax(150px, 1fr) minmax(150px, 1fr) minmax(180px, 1.2fr) auto;
  gap: 10px 12px;
  align-items: end;
}
```

```css
.form-grid.la-nguon-tien {
  grid-template-columns: repeat(6, minmax(0, 1fr));
  gap: 10px 8px;
}
```

`cash.py` — `chuan_bi_ghi` chỉ nhận nguồn gốc / mục đích rút, chưa có `nap_vao`; `doc_su_kien` chưa trả `nap_vao`:

```python
if action == "Nạp tiền":
    if not source_origin:
        raise ValueError("Chưa chọn Nguồn gốc tiền.")
    if source_origin not in cau_hinh["nguon_goc"]:
        raise ValueError("Nguồn gốc tiền không hợp lệ.")
    withdraw_purpose = ""
```

```python
"source": row.get("cash_source") or row.get("asset") or "",
"action": row.get("action"),
"amount": _so(row.get("total_amount")),
"note": row.get("note") or row.get("cash_purpose"),
```

## 2. Nội dung sau khi sửa

- Thêm cột `NẠP VÀO` đúng vị trí giữa `NGUỒN GỐC TIỀN` và `SỐ TIỀN (VNĐ)`; bảng còn **7 cột**.
- Danh sách Nạp vào gồm 3 lựa chọn: `Tài khoản ngân hàng`, `Thẻ tín dụng`, `Tiền mặt` (hằng số `cash.NAP_VAO`, trả trong `meta.nap_vao`).
- Khi Hành động = `Nạp tiền`: bắt buộc chọn `Nạp vào`; khi `Rút tiền`: trường Nạp vào bị khóa/rỗng và bảng hiển thị `—`.
- Lưu giá trị Nạp vào vào cột `investment_transactions.cash_purpose` của dòng `Nạp tiền` (tận dụng cột sẵn có, không cần chạy migration CSDL mới). Dữ liệu Nạp tiền cũ chưa có giá trị hợp lệ hiển thị `—` và bị bắt chọn lại khi sửa.
- Dòng đồng bộ từ Sổ đầu tư / Chi tiêu giữ nguyên cơ chế chỉ đọc (chỉ có mũi tên xem chi tiết); dòng Nạp tiền đồng bộ từ Chi tiêu lấy Nạp vào theo kênh nhận `payment_source` (`Ví tiền mặt` → `Tiền mặt`), dòng không xác định được hiển thị `—`.

`templates/quanlydongtien.html`:

```html
<div class="field">
  <label for="cf-source-origin">Nguồn gốc tiền</label>
  <select id="cf-source-origin">
    <option value="">Chọn nguồn gốc</option>
  </select>
</div>
<div class="field">
  <label for="cf-nap-vao">Nạp vào</label>
  <select id="cf-nap-vao">
    <option value="">Chọn nơi nạp</option>
  </select>
</div>
<div class="field">
  <label for="cf-withdraw-purpose">Mục đích rút</label>
  <select id="cf-withdraw-purpose" disabled>
    <option value="">Chọn mục đích</option>
  </select>
</div>
```

```html
<colgroup>
  <col style="width:92px">
  <col style="width:140px">
  <col>
  <col style="width:150px">
  <col style="width:128px">
  <col style="width:190px">
  <col style="width:88px">
</colgroup>
<thead>
  <tr>
    <th>Ngày</th>
    <th>Hành động</th>
    <th>NGUỒN GỐC TIỀN</th>
    <th>NẠP VÀO</th>
    <th class="ta-r">Số tiền (VNĐ)</th>
    <th>Ghi chú</th>
    <th class="ta-c">Thao tác</th>
  </tr>
</thead>
<tfoot id="cash-tfoot">
  <tr class="total-row">
    <td colspan="4">Tổng theo bộ lọc</td>
    <td class="ta-r mono" id="tfoot-net">0 ₫</td>
    <td colspan="2" id="tfoot-detail" class="tfoot-detail"></td>
  </tr>
</tfoot>
```

Cache template được tăng:

```html
<link rel="stylesheet" href="{{ url_for('static', filename='cashflow.css') }}?v=202701011215">
...
<script src="{{ url_for('static', filename='cashflow.js') }}?v=202701011215"></script>
```

`static/cashflow.js` — thêm hàm hiển thị, cột bảng, chi tiết, form thêm/sửa và payload `nap_vao`:

```js
function napVaoHienThi(r) {
  if (r && r.flow_type === 'inflow') return r.nap_vao || '—';
  return '—';
}
```

```js
html += '<td class="cell-source"><b>' + esc(nguonGocHienThi(r)) + '</b>' +
  '<div class="ghi-chu">' + esc(r.category) + '</div></td>';

html += '<td class="cell-nap-vao">' + esc(napVaoHienThi(r)) + '</td>';
html += '<td class="ta-r amount-cell ' + tienHien.lop + '">' + tienHien.chu + '</td>';
html += '<td class="cell-note">' + esc(r.note || '—') + '</td>';
```

```js
truong('Nguồn gốc tiền', r.flow_type === 'inflow' ? nguonGocHienThi(r) : '—') +
truong('Nạp vào', napVaoHienThi(r)) +
truong('Mục đích rút', r.flow_type === 'withdraw' ? (mucDichRutHienThi(r) || '—') : '—') +
```

```js
function dongBoCheDo() {
  var action = $('#cf-action');
  var source = $('#cf-source-origin');
  var napVao = $('#cf-nap-vao');
  var purpose = $('#cf-withdraw-purpose');
  if (!action || !source || !napVao || !purpose) return;
  var rut = action.value === 'Rút tiền';
  source.disabled = rut;
  napVao.disabled = rut;
  purpose.disabled = !rut;
  if (rut) {
    source.value = '';
    napVao.value = '';
  } else {
    purpose.value = '';
  }
}
```

```js
var du = {
  tx_date: ngayISO($('#cf-date').value) || homNayISO(),
  action: action,
  source_origin: $('#cf-source-origin').value,
  nap_vao: $('#cf-nap-vao').value,
  withdraw_purpose: $('#cf-withdraw-purpose').value,
  amount: so($('#cf-amount').value),
  note: $('#cf-note').value.trim()
};

if (action === 'Nạp tiền' && !du.source_origin) return hienLoi('Chưa chọn Nguồn gốc tiền.');
if (action === 'Nạp tiền' && !du.nap_vao) return hienLoi('Chưa chọn Nạp vào.');
```

Hàng chi tiết và hàng sửa đổi `colspan="6"` thành `colspan="7"`; dòng trống `colspan="7"`; ô tìm kiếm bổ sung `r.nap_vao`.

`static/cashflow.css`:

```css
.cash-form {
  display: grid;
  grid-template-columns: 120px 150px 150px minmax(140px, 1fr) minmax(130px, 0.8fr) minmax(140px, 1fr) minmax(160px, 1.1fr);
  gap: 10px 12px;
  align-items: end;
}
```

```css
.form-grid.la-nguon-tien {
  grid-template-columns: repeat(7, minmax(0, 1fr));
  gap: 10px 8px;
}
```

```css
table.ledger.cash-table { min-width: 1080px; }
...
.cell-nap-vao { font-size: 12px; color: var(--on-surface); }
```

`cash.py`:

```python
NAP_VAO = (
    "Tài khoản ngân hàng",
    "Thẻ tín dụng",
    "Tiền mặt",
)


def nap_vao_cua_dong(row: dict) -> str:
    """Giá trị Nạp vào của một dòng Nguồn tiền (rỗng nếu là dòng Rút tiền)."""
    if (row.get("action") or "").strip() != "Nạp tiền":
        return ""
    gia_tri = (row.get("cash_purpose") or "").strip()
    if gia_tri in NAP_VAO:
        return gia_tri
    # Dòng Nạp tiền đồng bộ từ Chi tiêu lưu kênh nhận ở payment_source
    # (cash_source/asset), không có cột Nạp vào riêng.
    if row.get("linked_expense_id"):
        nguon = (row.get("cash_source") or row.get("asset") or "").strip()
        if nguon in NAP_VAO:
            return nguon
        if nguon == "Ví tiền mặt":
            return "Tiền mặt"
    return ""
```

```python
if action == "Nạp tiền":
    if not source_origin:
        raise ValueError("Chưa chọn Nguồn gốc tiền.")
    if source_origin not in cau_hinh["nguon_goc"]:
        raise ValueError("Nguồn gốc tiền không hợp lệ.")
    if not nap_vao:
        raise ValueError("Chưa chọn Nạp vào.")
    if nap_vao not in NAP_VAO:
        raise ValueError("Nạp vào không hợp lệ.")
    withdraw_purpose = ""
else:
    ...
    nap_vao = ""
```

```python
nap_vao = nap_vao_cua_dong(row)
ghi_chu = row.get("note")
if not ghi_chu:
    cash_purpose = (row.get("cash_purpose") or "").strip()
    # Dòng Nạp tiền mới lưu Nạp vào ở cash_purpose, không lặp lại ở Ghi chú.
    if cash_purpose and not (nap_vao and cash_purpose == nap_vao):
        ghi_chu = cash_purpose
...
"nap_vao": nap_vao,
...
"note": ghi_chu,
```

Ghi dữ liệu (`ghi_giao_dich` / `sua_giao_dich`):

```python
"cash_source": du["source_origin"] or du["withdraw_purpose"],
"cash_purpose": du["nap_vao"] or du["withdraw_purpose"],
```

```python
"nap_vao": du["nap_vao"],
```

`api_data` bổ sung:

```python
"nap_vao": list(NAP_VAO),
```

## 3. Kiểm thử & tài liệu

- Thêm test kiểm tra bắt buộc/validate `nap_vao`, lưu `cash_purpose`, trả `nap_vao` trong `doc_su_kien` và giữ fallback ghi chú cho dữ liệu cũ; cập nhật test cũ khi tạo/sửa Nạp tiền.
- Cập nhật `specs/spec-menu-nguon-tien.md`, `docs/4.quanlydongtien_tienmat.md`, `docs/Cau_truc_table.md`, `docs/quanhe__menu_table_file.md`.
- Kết quả: `node --check static/cashflow.js` đạt; `.\WPy64-3.13.12.0\python\python.exe -m unittest discover -s tests` đạt **55/55**.
