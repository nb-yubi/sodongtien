# Bỏ lựa chọn trùng `Quản Lý Chi Tiêu` và đổi hiển thị thành `Từ Quản Lý Chi Tiêu`

- **Thời gian:** 2026-12-23 11:01
- **Loại:** Điều chỉnh UI
- **Tệp liên quan:** `static/cashflow.js`, `templates/quanlydongtien.html`, `templates/sodautu.html`
- **Trạng thái:** Hoàn tất

## Yêu cầu (nguyên văn)

> điều chỉnh xóa dòng bị gạch
> nguồn gốc tiền: Quản lý chi tiêu sửa thành Từ Quản Lý Chi Tiêu

## 1. Nội dung hiện tại (trước khi sửa)

`static/cashflow.js` — dòng đồng bộ Chi tiêu hiển thị nguồn gốc `Quản Lý Chi Tiêu`, và dropdown lọc bị thêm một lựa chọn trùng:

```javascript
  function nguonGocHienThi(r) {
    if (r && r.origin === 'expense') return 'Quản Lý Chi Tiêu';
    return (r && r.source) || '—';
  }
```

```javascript
    var locNguon = $('#source-select');
    var dsNguonGoc = (state.meta.nguon_goc || []).slice();
    if (dsNguonGoc.indexOf('Quản Lý Chi Tiêu') === -1) dsNguonGoc.push('Quản Lý Chi Tiêu');
```

## 2. Nội dung sau khi sửa

`static/cashflow.js`:

```javascript
  function nguonGocHienThi(r) {
    if (r && r.origin === 'expense') return 'Từ Quản Lý Chi Tiêu';
    return (r && r.source) || '—';
  }
```

```javascript
    var locNguon = $('#source-select');
    var dsNguonGoc = state.meta.nguon_goc || [];
```

Version JS: `cashflow.js?v=202612231101`; iframe Nguồn tiền trong Sổ đầu tư đổi `v=202612231101`.

## 3. Thay đổi chi tiết

| Hạng mục | Trước | Sau |
|---|---|---|
| Lựa chọn thừa trong dropdown Nguồn gốc tiền | Có thêm `Quản Lý Chi Tiêu` | Bỏ, chỉ dùng danh sách `fund_source` |
| Hiển thị nguồn gốc dòng đồng bộ Chi tiêu | `Quản Lý Chi Tiêu` | `Từ Quản Lý Chi Tiêu` |

## 4. Kiểm chứng

- `node --check static/cashflow.js`: sạch.
- `python -m unittest discover -s tests`: 30/30 test đạt.
- Đã khởi động lại server `app.py` (PID 12096, 11:01:21).

## 5. Ghi chú / việc còn lại

- Cần tải lại trang Nguồn tiền (Ctrl+F5 nếu còn cache).
