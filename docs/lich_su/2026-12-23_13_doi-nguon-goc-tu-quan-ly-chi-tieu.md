# Đổi nguồn gốc "Từ chi tiêu" thành "Từ Quản Lý Chi Tiêu" và hiển thị nguồn gốc dòng đồng bộ

- **Thời gian:** 2026-12-23 10:53
- **Loại:** Điều chỉnh UI / Dữ liệu
- **Tệp liên quan:** `static/cashflow.js`, `db/expense_reference_data.sql`, CSDL `expense_reference_data`, `templates/quanlydongtien.html`, `templates/sodautu.html`, `specs/spec-menu-nguon-tien.md`
- **Trạng thái:** Hoàn tất

## Yêu cầu (nguyên văn)

> nguồn gốc tiền : Từ chi tiêu sửa thành Từ Quản Lý Chi Tiêu
> xóa "từ quản lý chi tiêu" của cột  nguồn gốc tiền
> Nếu nguồn gốc tiền là từ quản lý chi tiêu thì hiển thị là Quản Lý Chi Tiêu

## 1. Nội dung hiện tại (trước khi sửa)

`static/cashflow.js` — dòng tiền đồng bộ từ Chi tiêu hiển thị phụ đề "Từ Quản lý chi tiêu" dưới badge Hành động; cột NGUỒN GỐC TIỀN vẫn hiển thị `r.source`:

```javascript
    html += '<td><span class="flow-badge" data-flow="' + esc(r.flow_type) + '"><i></i>' + esc(r.flow_label || NHAN_LOAI[r.flow_type] || r.flow_type) + '</span>' +
      (r.origin === 'expense'
        ? '<div class="action-sub">Từ Quản lý chi tiêu</div>'
        : (r.origin === 'investment'
          ? '<div class="action-sub">Từ Cổ phiếu</div>'
          : (r.sync_to_expense ? '<div class="action-sub">Đã đồng bộ chi tiêu</div>' : ''))) +
      '</td>';

    html += '<td class="cell-source"><b>' + esc(r.source || '—') + '</b>' +
      '<div class="ghi-chu">' + esc(r.category) + '</div></td>';
```

`db/expense_reference_data.sql` và CSDL `expense_reference_data` có lựa chọn nguồn gốc `Từ chi tiêu`.

## 2. Nội dung sau khi sửa

`static/cashflow.js` — thêm hàm hiển thị nguồn gốc, bỏ phụ đề "Từ Quản lý chi tiêu", dòng có nguồn gốc từ Chi tiêu hiển thị `Quản Lý Chi Tiêu` ở cột NGUỒN GỐC TIỀN (cả bảng, chi tiết và tìm kiếm):

```javascript
  function nguonGocHienThi(r) {
    if (r && r.origin === 'expense') return 'Quản Lý Chi Tiêu';
    return (r && r.source) || '—';
  }
```

```javascript
      truong('Nguồn gốc tiền', r.flow_type === 'inflow' ? nguonGocHienThi(r) : '—') +
```

```javascript
    html += '<td><span class="flow-badge" data-flow="' + esc(r.flow_type) + '"><i></i>' + esc(r.flow_label || NHAN_LOAI[r.flow_type] || r.flow_type) + '</span>' +
      (r.origin === 'investment'
        ? '<div class="action-sub">Từ Cổ phiếu</div>'
        : (r.origin !== 'expense' && r.sync_to_expense ? '<div class="action-sub">Đã đồng bộ chi tiêu</div>' : '')) +
      '</td>';

    html += '<td class="cell-source"><b>' + esc(nguonGocHienThi(r)) + '</b>' +
      '<div class="ghi-chu">' + esc(r.category) + '</div></td>';
```

```javascript
        var kho = [nguonGocHienThi(r), r.category, r.action, r.flow_label, r.note, ngayHien(r.tx_date)].join(' ').toLowerCase();
```

CSDL `expense_reference_data` — cập nhật dòng `fund_source` id 30: `Từ chi tiêu` → `Từ Quản Lý Chi Tiêu`. `db/expense_reference_data.sql` và `specs/spec-menu-nguon-tien.md` cập nhật theo.

Version JS: `cashflow.js?v=202612231053`; iframe Nguồn tiền trong Sổ đầu tư đổi `v=202612231053`.

## 3. Thay đổi chi tiết

| Hạng mục | Trước | Sau |
|---|---|---|
| Lựa chọn Nguồn gốc tiền | `Từ chi tiêu` | `Từ Quản Lý Chi Tiêu` |
| Phụ đề "Từ Quản lý chi tiêu" dưới badge Hành động | Có | Bỏ |
| Cột NGUỒN GỐC TIỀN của dòng đồng bộ Chi tiêu | Hiển thị `asset`/`cash_source` | Hiển thị `Quản Lý Chi Tiêu` |
| Chi tiết giao dịch — Nguồn gốc tiền | Hiển thị `r.source` | Hiển thị `Quản Lý Chi Tiêu` khi origin là expense |

## 4. Kiểm chứng

- CSDL `expense_reference_data` (`fund_source`) trả về: `Từ Tiền lương`, `Từ Cổ Phiếu`, `Từ Tiết Kiệm`, `Từ Nguồn khác`, `Từ Quản Lý Chi Tiêu`.
- Không còn chuỗi `Từ chi tiêu` / `Từ Quản lý chi tiêu` trong `templates/`, `static/`, `cash.py`, `chitieu.py`, `db/`, `specs/`.
- `node --check static/cashflow.js`: sạch.
- `python -m unittest discover -s tests`: 30/30 test đạt.
- Đã khởi động lại server `app.py` (PID 25892, 10:53:35).

## 5. Ghi chú / việc còn lại

- Cần tải lại trang Nguồn tiền (Ctrl+F5 nếu còn cache).
