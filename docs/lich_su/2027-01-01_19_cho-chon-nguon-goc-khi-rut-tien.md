# Cho chọn `Nguồn gốc tiền` khi Rút tiền và thêm `Từ Tài Khoản NH`

- **Thời gian:** 2027-01-01 12:57
- **Loại:** Điều chỉnh UI / logic / dữ liệu danh mục
- **Tệp liên quan:** `cash.py`, `static/cashflow.js`, `templates/quanlydongtien.html`, `db/expense_reference_data.sql`, `tests/test_expense_reference_data.py`, `tests/test_rut_tien_co_phieu.py`, `specs/spec-menu-nguon-tien.md`, `docs/4.quanlydongtien_tienmat.md`
- **Trạng thái:** Hoàn tất

## Yêu cầu (nguyên văn)

> điều chỉnh nếu là hành động rút tiền thì chức năng nguồn gốc tiền cho chọn, và nguồn gốc tiền cho thêm loại Từ Tài Khoản NH

## 1. Nội dung hiện tại (trước khi sửa)

`static/cashflow.js` — khi chọn Rút tiền thì ô `Nguồn gốc tiền` bị khóa/rỗng:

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
function editMode() {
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
function nguonGocHienThi(r) {
  if (r && r.origin === 'expense') return 'Từ Quản Lý Chi Tiêu';
  if (r && r.flow_type === 'withdraw' && r.action === 'Rút tiền') return mucDichRutHienThi(r) || '—';
  return (r && r.source) || '—';
}
```

`cash.py` — `chuan_bi_ghi` xóa Nguồn gốc tiền khi Rút tiền; `doc_su_kien` chưa trả riêng `source_origin`/`withdraw_purpose`:

```python
else:
    if not withdraw_purpose:
        raise ValueError("Chưa chọn Mục đích rút.")
    if withdraw_purpose not in cau_hinh["muc_dich_rut"] and not la_muc_dich_chi_tieu(withdraw_purpose):
        raise ValueError("Mục đích rút không hợp lệ.")
    source_origin = ""
    nap_vao = ""
```

```python
"source": row_source,
"nap_vao": nap_vao,
```

`db/expense_reference_data.sql` — danh sách `fund_source` có 8 giá trị, chưa có `Từ Tài Khoản NH`:

```sql
    ('fund_source', 'Hoàn tiền thẻ tín dụng', null, null, 7),
    ('fund_source', 'Đổi điểm hoàn tiền', null, null, 8),
```

```sql
      'Hoàn tiền thẻ tín dụng',
      'Đổi điểm hoàn tiền'
  );
```

`templates/quanlydongtien.html`:

```html
<script src="{{ url_for('static', filename='cashflow.js') }}?v=202701011215"></script>
```

## 2. Nội dung sau khi sửa

`static/cashflow.js` — ô Nguồn gốc tiền luôn cho chọn; khi Rút tiền chỉ khóa Nạp vào, vẫn giữ Mục đích rút:

```js
function dongBoCheDo() {
  var action = $('#cf-action');
  var source = $('#cf-source-origin');
  var napVao = $('#cf-nap-vao');
  var purpose = $('#cf-withdraw-purpose');
  if (!action || !source || !napVao || !purpose) return;
  var rut = action.value === 'Rút tiền';
  source.disabled = false;
  napVao.disabled = rut;
  purpose.disabled = !rut;
  if (rut) {
    napVao.value = '';
  } else {
    purpose.value = '';
  }
}
```

```js
function editMode() {
  var rut = action.value === 'Rút tiền';
  source.disabled = false;
  napVao.disabled = rut;
  purpose.disabled = !rut;
  if (rut) {
    napVao.value = '';
  } else {
    purpose.value = '';
  }
}
```

```js
if (r.action === 'Nạp tiền') {
  source.value = r.source_origin || r.source || '';
  napVao.value = r.nap_vao || '';
}
if (r.action === 'Rút tiền') {
  source.value = r.source_origin || '';
  purpose.value = mucDichRutHienThi(r);
}
```

```js
function nguonGocHienThi(r) {
  if (r && r.origin === 'expense') return 'Từ Quản Lý Chi Tiêu';
  if (r && r.source_origin) return r.source_origin;
  if (r && r.flow_type === 'withdraw' && r.action === 'Rút tiền') return mucDichRutHienThi(r) || '—';
  return (r && r.source) || '—';
}
```

```js
truong('Nguồn gốc tiền', r.flow_type === 'inflow' ? nguonGocHienThi(r) : (r.source_origin || '—')) +
```

Bộ lọc `Mọi nguồn gốc` lọc được cả dòng Rút tiền theo `source_origin`; ô tìm kiếm thêm `source_origin`, `withdraw_purpose`.

`cash.py` — Rút tiền được phép chọn Nguồn gốc tiền (không bắt buộc, nếu chọn phải hợp lệ); lưu `cash_source` = Nguồn gốc tiền (nếu chọn, nếu không thì Mục đích rút) và `cash_purpose` = Mục đích rút:

```python
else:
    if not withdraw_purpose:
        raise ValueError("Chưa chọn Mục đích rút.")
    if withdraw_purpose not in cau_hinh["muc_dich_rut"] and not la_muc_dich_chi_tieu(withdraw_purpose):
        raise ValueError("Mục đích rút không hợp lệ.")
    # Rút tiền được phép chọn Nguồn gốc tiền (không bắt buộc).
    if source_origin and source_origin not in cau_hinh["nguon_goc"]:
        raise ValueError("Nguồn gốc tiền không hợp lệ.")
    nap_vao = ""
```

```python
row_source = (row.get("cash_source") or row.get("asset") or "").strip()
action_row = (row.get("action") or "").strip()
source_origin = row_source
withdraw_purpose = ""
if action_row == "Rút tiền":
    withdraw_purpose = (row.get("cash_purpose") or "").strip() or row_source
    source_origin = row_source if row_source and row_source != withdraw_purpose else ""
...
"source": row_source,
"source_origin": source_origin,
"withdraw_purpose": withdraw_purpose,
"nap_vao": nap_vao,
```

`db/expense_reference_data.sql` — thêm `Từ Tài Khoản NH` (sort_order 9):

```sql
    ('fund_source', 'Hoàn tiền thẻ tín dụng', null, null, 7),
    ('fund_source', 'Đổi điểm hoàn tiền', null, null, 8),
    ('fund_source', 'Từ Tài Khoản NH', null, null, 9),
```

```sql
-- Thêm nguồn gốc tiền "Từ Tài Khoản NH" (dùng cho cả Nạp tiền và Rút tiền).
insert into public.expense_reference_data
    (option_type, option_value, default_group, record_type, sort_order)
values
    ('fund_source', 'Từ Tài Khoản NH', null, null, 9)
on conflict (option_type, option_value) do nothing;
```

`templates/quanlydongtien.html` — tăng cache JS:

```html
<script src="{{ url_for('static', filename='cashflow.js') }}?v=202701011255"></script>
```

## 3. Kiểm thử & tài liệu

- Đã thêm `Từ Tài Khoản NH` vào Supabase `expense_reference_data` (`option_type = fund_source`, `sort_order = 9`); `doc_cau_hinh_nguon_tien()` trả 9 nguồn gốc.
- Thêm test cho `chuan_bi_ghi` (Rút tiền có Nguồn gốc tiền hợp lệ/không hợp lệ), `doc_su_kien` trả `source_origin`/`withdraw_purpose`, `ghi_giao_dich` lưu đúng `cash_source`/`cash_purpose`.
- Cập nhật `specs/spec-menu-nguon-tien.md`, `docs/4.quanlydongtien_tienmat.md`.
- Kết quả: `node --check static/cashflow.js` đạt; `python -m unittest discover -s tests` đạt **57/57**.
- Cần khởi động lại `app.py` để nạp mã Python mới và tải lại trang (Ctrl+F5).
