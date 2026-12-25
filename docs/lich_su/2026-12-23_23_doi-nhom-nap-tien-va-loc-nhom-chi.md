# Quản lý chi tiêu — đổi nhóm chi "Thu nhập" thành "Nạp tiền" và tra tìm theo nhóm chi "Nạp tiền"

- **Thời gian:** 2026-12-23 20:32
- **Loại:** Điều chỉnh UI + dữ liệu
- **Tệp liên quan:** `static/expense.js`, `static/expense.css`, `static/theme.css`, `templates/quanlychitieu.html`, `chitieu.py`, `cash.py`, `db/expense_reference_data.sql`, `docs/3.quanlychitieu.md`
- **Trạng thái:** Hoàn tất

## Yêu cầu (nguyên văn)

> menu chi tiêu, điều chỉnh nhóm chi là thu thập là Nạp tiền và tra tìm theo nhóm chi theo điều kiện là Nạp tiền

Diễn giải: nhóm chi "Thu nhập" (người dùng viết "thu thập") của khoản `Nạp tiền` đổi thành nhóm `Nạp tiền`; bộ lọc/tra tìm theo **Nhóm chi** có điều kiện `Nạp tiền` để lọc các khoản nạp tiền.

## 1. Nội dung hiện tại (trước khi sửa)

`static/expense.js` — nhóm `Thu nhập` bị ẩn khỏi cả form lẫn bộ lọc, bảng hiển thị nguyên `tx_group` từ dữ liệu:

```javascript
  var NHOM_AN = ['Thu nhập', 'Đầu tư'];
```

```javascript
    if (state.group !== 'all') {
      ds = ds.filter(function (r) { return r.tx_group === state.group; });
    }
```

```javascript
    var mangNhom = thuThap('tx_group', state.meta.nhom || []).filter(function (g) {
      return NHOM_AN.indexOf(g) === -1;
    });
```

```javascript
    html += '<td><span class="group-pill" data-group="' + esc(r.tx_group) + '">' + esc(r.tx_group) + '</span></td>';
```

`templates/quanlychitieu.html`:

```html
<link rel="stylesheet" href="{{ url_for('static', filename='expense.css') }}?v=202612231010">
<link rel="stylesheet" href="{{ url_for('static', filename='theme.css') }}">
...
<script src="{{ url_for('static', filename='expense.js') }}?v=202612232020"></script>
```

`static/expense.css` và `static/theme.css` — màu pill gắn với tên nhóm cũ:

```css
.group-pill[data-group="Thu nhập"] { background: var(--success-container); color: var(--on-success-container); }
```

```css
:root[data-theme="dark"] .group-pill[data-group="Thu nhập"] {
```

`chitieu.py` (đồng bộ Sổ đầu tư → Chi tiêu) và `cash.py` (đồng bộ Nguồn tiền → Chi tiêu) lưu nhóm cũ:

```python
                    "tx_group": "Thu nhập",
```

```python
            "tx_group": "Thu nhập",
```

CSDL `expense_reference_data` trước khi sửa: nhóm `Thu nhập`, danh mục `Nạp tiền` có `default_group = 'Thu nhập'`; bảng `expense_transactions` có 1 dòng `income` / `Nạp tiền` với `tx_group = 'Thu nhập'`.

## 2. Nội dung sau khi sửa

`static/expense.js` — tách danh sách ẩn của form và bộ lọc; thêm hàm hiển thị nhóm mới, vẫn tương thích dữ liệu cũ `Thu nhập`:

```javascript
  var DANH_MUC_AN = ['Nạp tiền', 'Chuyển đầu tư'];
  var NHOM_NAP = 'Nạp tiền';
  var NHOM_NAP_CU = 'Thu nhập';
  var NHOM_AN_FORM = [NHOM_NAP, NHOM_NAP_CU, 'Đầu tư'];
  var NHOM_AN_LOC = ['Đầu tư'];
```

```javascript
  // Phân nhóm "Thu nhập" cũ được hiển thị và tra tìm theo tên nhóm mới "Nạp tiền".
  function tenNhom(g) {
    g = String(g || '').trim();
    return g === NHOM_NAP_CU ? NHOM_NAP : g;
  }
```

```javascript
    if (state.group !== 'all') {
      ds = ds.filter(function (r) { return tenNhom(r.tx_group) === state.group; });
    }
```

```javascript
    var mangNhom = [];
    thuThap('tx_group', state.meta.nhom || []).forEach(function (g) {
      var ten = tenNhom(g);
      if (ten && mangNhom.indexOf(ten) === -1) mangNhom.push(ten);
    });
    mangNhom = mangNhom.filter(function (g) {
      return NHOM_AN_LOC.indexOf(g) === -1;
    });
```

```javascript
    $('#ef-group').innerHTML = (state.meta.nhom || []).map(tenNhom).filter(function (g, i, ds) {
      return g && NHOM_AN_FORM.indexOf(g) === -1 && ds.indexOf(g) === i;
    }).map(function (g) {
      return '<option value="' + esc(g) + '">' + esc(g) + '</option>';
    }).join('');
```

```javascript
    html += '<td><span class="group-pill" data-group="' + esc(tenNhom(r.tx_group)) + '">' + esc(tenNhom(r.tx_group)) + '</span></td>';
```

Các chỗ chi tiết/drawer cũng dùng `tenNhom(...)` để dòng chi tiết và form sửa hiển thị `Nạp tiền`.

`static/expense.css`:

```css
.group-pill[data-group="Nạp tiền"] { background: var(--success-container); color: var(--on-success-container); }
```

`static/theme.css`:

```css
:root[data-theme="dark"] .group-pill[data-group="Nạp tiền"] {
```

`templates/quanlychitieu.html` — tăng phiên bản cache:

```html
<link rel="stylesheet" href="{{ url_for('static', filename='expense.css') }}?v=202612232031">
<link rel="stylesheet" href="{{ url_for('static', filename='theme.css') }}?v=202612232031">
...
<script src="{{ url_for('static', filename='expense.js') }}?v=202612232031"></script>
```

`chitieu.py` và `cash.py` — đồng bộ dùng nhóm mới:

```python
                    "tx_group": "Nạp tiền",
```

```python
            "tx_group": "Nạp tiền",
```

`db/expense_reference_data.sql` — cập nhật seed và bổ sung đoạn chuyển đổi dữ liệu idempotent:

```sql
    ('group', 'Nạp tiền', null, null, 3),
    ('category', 'Nạp tiền', 'Nạp tiền', 'income', 1),
```

```sql
-- Đổi phân nhóm "Thu nhập" của khoản Nạp tiền thành "Nạp tiền".
update public.expense_reference_data
   set option_value = 'Nạp tiền', updated_at = now()
 where option_type = 'group'
   and option_value = 'Thu nhập';
update public.expense_reference_data
   set default_group = 'Nạp tiền', updated_at = now()
 where option_type = 'category'
   and option_value = 'Nạp tiền'
   and default_group = 'Thu nhập';
update public.expense_transactions
   set tx_group = 'Nạp tiền', updated_at = now()
 where tx_group = 'Thu nhập';
```

Đã chạy chuyển đổi trên Supabase thật: 1 dòng `category`, 1 dòng `group`, 1 dòng `expense_transactions` được cập nhật; không còn bản ghi `tx_group = 'Thu nhập'`.

## 3. Thay đổi chi tiết

| Hạng mục | Trước | Sau |
|---|---|---|
| Tên nhóm của khoản Nạp tiền (CSDL + giao diện) | `Thu nhập` | `Nạp tiền` |
| Bộ lọc Nhóm chi (`#group-select`) | Chỉ có `Thiết yếu`, `Linh hoạt`, `Khẩn Cấp`, `Cố Định` | Có thêm `Nạp tiền`; chọn `Nạp tiền` lọc đúng các khoản nạp tiền |
| Form Thêm khoản chi (`#ef-group`) | Ẩn `Thu nhập`, `Đầu tư` | Ẩn `Nạp tiền`, `Đầu tư` (không đưa nhóm Nạp tiền vào form thêm khoản chi) |
| Đồng bộ từ Sổ đầu tư / Nguồn tiền | Ghi `tx_group = 'Thu nhập'` | Ghi `tx_group = 'Nạp tiền'` |
| Màu pill nhóm | Selector `data-group="Thu nhập"` | Selector `data-group="Nạp tiền"` (sáng + tối) |
| Tương thích dữ liệu cũ | — | JS tự ánh xạ `Thu nhập` → `Nạp tiền` nếu còn bản ghi cũ |
| Cache CSS/JS | `202612231010` / `202612232020` / theme không version | `202612232031` cho cả expense.css, theme.css, expense.js |
| Tài liệu đặc tả | Nhóm `Thu nhập` | Cập nhật `docs/3.quanlychitieu.md` theo nhóm `Nạp tiền` |

## 4. Kiểm chứng

- Trình duyệt headless (đã đăng nhập bằng session cookie hợp lệ), mở `http://127.0.0.1:5000/sodautu/chi-tieu/`: 0 lỗi console, 0 request thất bại, không có toast lỗi.
- Danh sách `#group-select`: `Mọi nhóm chi`, `Thiết yếu`, `Linh hoạt`, `Khẩn Cấp`, `Nạp tiền`, `Cố Định`.
- Danh sách `#ef-group` trong form Thêm khoản chi: `Thiết yếu`, `Linh hoạt`, `Khẩn Cấp`, `Cố Định` (không có `Nạp tiền`).
- Bảng trước lọc: dòng `Nạp tiền` có cột Nhóm chi hiển thị `Nạp tiền` (data-group=`Nạp tiền`), số tiền `+1.000.000 ₫`.
- Chọn lọc Nhóm chi `Nạp tiền`: còn đúng 1 dòng `Nạp tiền` / `+1.000.000 ₫`; dòng tổng kết `1 / 8 giao dịch`; tổng chi tiêu theo bộ lọc `0 ₫`.
- `node --check static/expense.js`: cú pháp hợp lệ.
- `python -m unittest discover -s tests -v`: 36/36 test đạt.

## 5. Ghi chú / việc còn lại

- Cần khởi động lại server Flask để nạp thay đổi trong `chitieu.py` và `cash.py` (riêng giao diện, CSDL và bộ lọc đã có hiệu lực ngay; JS vẫn ánh xạ được nhóm cũ `Thu nhập` nếu còn).
- Người dùng tải lại trang Quản lý chi tiêu (Ctrl+F5) để nhận JS/CSS phiên bản mới.
