# Chi tiết giao dịch Chi tiêu — điều chỉnh vị trí, bỏ Mã giao dịch, gộp một hàng

- **Thời gian:** 2026-12-23 08:07
- **Loại:** Điều chỉnh UI
- **Tệp liên quan:** `static/expense.js`, `static/expense.css`, `templates/quanlychitieu.html`
- **Trạng thái:** Hoàn tất

## Yêu cầu (nguyên văn)

> menu chi tiêu điều chỉnh vị trí giống như hình và xóa cột gạch chéo, tất cả các cột hiển thị trên một dòng

## 1. Nội dung hiện tại (trước khi sửa)

`static/expense.js` — thứ tự trường và cột `Mã giao dịch`:

```javascript
      item('Ngày giao dịch', ngayHien(r.tx_date)) +
      item('Danh mục', r.category) +
      item('Phân nhóm', r.tx_group) +
      item('Nguồn tiền', r.payment_source) +
      item('Nội dung', r.title) +
      item('Ghi chú', r.note) +
      item('Số tiền', tien(so(r.amount))) +
      item('Mã giao dịch', r.id) +
      '</div></div></div>';
```

`static/ledger.css` — lưới chi tiết dùng chung 4 cột (2 hàng với 8 trường):

```css
.detail-grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 1px;
  background: var(--outline-variant);
}
```

`static/expense.css` — không có quy tắc riêng cho `.expense-detail`:

```css
.expense-table tfoot .total-row td { background: var(--surface-low); }
```

## 2. Nội dung sau khi sửa

`static/expense.js` — sắp xếp lại theo số thứ tự trong ảnh (1 → 7), bỏ `Mã giao dịch` (cột gạch chéo):

```javascript
      item('Ngày giao dịch', ngayHien(r.tx_date)) +
      item('Phân nhóm', r.tx_group) +
      item('Danh mục', r.category) +
      item('Nguồn tiền', r.payment_source) +
      item('Nội dung', r.title) +
      item('Số tiền', tien(so(r.amount))) +
      item('Ghi chú', r.note) +
      '</div></div></div>';
```

`static/expense.css` — 7 trường trên một hàng, cho phép cuộn ngang khi thiếu chỗ:

```css
.expense-table tfoot .total-row td { background: var(--surface-low); }

/* Chi tiết giao dịch: 7 trường trên một hàng */
.expense-detail .detail-view { overflow-x: auto; }
.expense-detail .detail-grid {
  grid-template-columns: repeat(7, minmax(110px, 1fr));
  min-width: 770px;
}
.expense-detail .detail-item b { overflow-wrap: anywhere; }
```

`templates/quanlychitieu.html` — tăng phiên bản để trình duyệt nạp lại CSS/JS mới:

```html
<link rel="stylesheet" href="{{ url_for('static', filename='expense.css') }}?v=202612230900">
...
<script src="{{ url_for('static', filename='expense.js') }}?v=202612230900"></script>
```

## 3. Thay đổi chi tiết

| Hạng mục | Trước | Sau |
|---|---|---|
| Thứ tự trường | Ngày, Danh mục, Phân nhóm, Nguồn tiền, Nội dung, Ghi chú, Số tiền, Mã giao dịch | Ngày, Phân nhóm, Danh mục, Nguồn tiền, Nội dung, Số tiền, Ghi chú |
| Cột Mã giao dịch | Có hiển thị | Đã xóa |
| Bố cục lưới | 4 cột, 2 hàng | 7 cột, 1 hàng |
| Cache CSS/JS | `v=202612221125` / `v=202612221215` | `v=202612230900` |

## 4. Kiểm chứng

- Kiểm tra cú pháp `static/expense.js` bằng `node --check static/expense.js`.
- Đối chiếu số lượng trường trong `chiTietHTML`: 7 trường, khớp 7 cột của `.expense-detail .detail-grid`.

## 5. Ghi chú / việc còn lại

- Người dùng cần tải lại trang (hoặc khởi động lại server nếu template chưa tự nạp) để thấy thay đổi.
