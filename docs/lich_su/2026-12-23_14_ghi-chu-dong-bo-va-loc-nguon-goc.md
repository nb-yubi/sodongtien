# Thêm ghi chú đồng bộ dưới Hành động và bộ lọc Nguồn gốc tiền

- **Thời gian:** 2026-12-23 10:57
- **Loại:** Điều chỉnh UI
- **Tệp liên quan:** `templates/quanlydongtien.html`, `static/cashflow.js`, `templates/sodautu.html`
- **Trạng thái:** Hoàn tất

## Yêu cầu (nguyên văn)

> nếu hành động là nạp tiền từ quản lý chi tiêu thì bên dưới nạp tiền thêm ghi chú: Đồng bộ từ chi tiêu
> điều kiện tra tìm thêm điều kiện tra tìm theo Nguồn gốc tiền, điều kiện này để sau điều kiện Hành động

## 1. Nội dung hiện tại (trước khi sửa)

`static/cashflow.js` — dòng đồng bộ từ Chi tiêu không có phụ đề dưới badge Hành động:

```javascript
    html += '<td><span class="flow-badge" data-flow="' + esc(r.flow_type) + '"><i></i>' + esc(r.flow_label || NHAN_LOAI[r.flow_type] || r.flow_type) + '</span>' +
      (r.origin === 'investment'
        ? '<div class="action-sub">Từ Cổ phiếu</div>'
        : (r.origin !== 'expense' && r.sync_to_expense ? '<div class="action-sub">Đã đồng bộ chi tiêu</div>' : '')) +
      '</td>';
```

`templates/quanlydongtien.html` — tầng tra tìm chỉ có lọc Hành động (`#flow-select`), không có lọc Nguồn gốc tiền:

```html
          <select id="flow-select" aria-label="Lọc theo Nạp/Rút tiền">
            <option value="all">Mọi hành động</option>
            <option value="inflow">Nạp tiền</option>
            <option value="withdraw">Rút tiền</option>
          </select>
```

## 2. Nội dung sau khi sửa

`static/cashflow.js` — thêm phụ đề "Đồng bộ từ chi tiêu" dưới badge Hành động cho dòng có `origin === 'expense'`:

```javascript
    html += '<td><span class="flow-badge" data-flow="' + esc(r.flow_type) + '"><i></i>' + esc(r.flow_label || NHAN_LOAI[r.flow_type] || r.flow_type) + '</span>' +
      (r.origin === 'expense'
        ? '<div class="action-sub">Đồng bộ từ chi tiêu</div>'
        : (r.origin === 'investment'
          ? '<div class="action-sub">Từ Cổ phiếu</div>'
          : (r.sync_to_expense ? '<div class="action-sub">Đã đồng bộ chi tiêu</div>' : ''))) +
      '</td>';
```

`templates/quanlydongtien.html` — thêm select Nguồn gốc tiền ngay sau select Hành động:

```html
          <select id="source-select" aria-label="Lọc theo Nguồn gốc tiền">
            <option value="all">Mọi nguồn gốc</option>
          </select>
```

`static/cashflow.js` — thêm state, điều kiện lọc, nạp danh sách lựa chọn và gắn sự kiện:

```javascript
    flow: 'all',
    nguonGoc: 'all',
```

```javascript
    if (state.nguonGoc !== 'all') {
      ds = ds.filter(function (r) {
        return r.flow_type === 'inflow' && nguonGocHienThi(r) === state.nguonGoc;
      });
    }
```

```javascript
    var locNguon = $('#source-select');
    var dsNguonGoc = (state.meta.nguon_goc || []).slice();
    if (dsNguonGoc.indexOf('Quản Lý Chi Tiêu') === -1) dsNguonGoc.push('Quản Lý Chi Tiêu');
    ...
    if (locNguon) {
      locNguon.innerHTML = '<option value="all">Mọi nguồn gốc</option>' + dsNguonGoc.map(function (n) {
        return '<option value="' + esc(n) + '">' + esc(n) + '</option>';
      }).join('');
      locNguon.value = state.nguonGoc;
    }
```

```javascript
    $('#source-select').addEventListener('change', function (e) {
      state.nguonGoc = e.target.value;
      renderTable();
    });
```

Version JS: `cashflow.js?v=202612231057`; iframe Nguồn tiền trong Sổ đầu tư đổi `v=202612231057`.

## 3. Thay đổi chi tiết

| Hạng mục | Trước | Sau |
|---|---|---|
| Ghi chú dưới badge Hành động của dòng đồng bộ Chi tiêu | Không có | `Đồng bộ từ chi tiêu` |
| Bộ lọc tầng tra tìm | Hành động, Sắp xếp, khoảng ngày | Thêm `Nguồn gốc tiền` ngay sau Hành động |
| Lựa chọn lọc Nguồn gốc tiền | Không có | `Mọi nguồn gốc`, danh sách `fund_source`, thêm `Quản Lý Chi Tiêu` |
| Phạm vi lọc Nguồn gốc tiền | Không có | Chỉ áp dụng dòng tiền vào (`inflow`) theo nguồn gốc hiển thị |

## 4. Kiểm chứng

- `node --check static/cashflow.js`: sạch.
- `python -m unittest discover -s tests`: 30/30 test đạt.
- Đã khởi động lại server `app.py` (PID 17604, 10:57:31).

## 5. Ghi chú / việc còn lại

- Cần tải lại trang Nguồn tiền (Ctrl+F5 nếu còn cache).
