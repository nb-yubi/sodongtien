# Chi tiết giao dịch Chi tiêu — hiển thị giống Chi tiết sổ tiết kiệm

- **Thời gian:** 2026-12-23 08:23
- **Loại:** Điều chỉnh UI
- **Tệp liên quan:** `static/expense.js`, `static/expense.css`, `templates/quanlychitieu.html`
- **Trạng thái:** Hoàn tất

## Yêu cầu (nguyên văn)

> cách hiển thị bạn điều chỉnh hiển thị giống như sổ tiêt kiệm giúp tôi

## 1. Nội dung hiện tại (trước khi sửa)

`static/expense.js` — chi tiết dạng lưới nhãn/giá trị, không có nút đóng:

```javascript
  // Dòng chi tiết chỉ xem — không có ô nhập hay nút chỉnh sửa.
  function chiTietHTML(r) {
    var item = function (nhan, giaTri) {
      return '<div class="detail-item"><span>' + esc(nhan) + '</span><b>' + esc(giaTri || '—') + '</b></div>';
    };
    return '<div class="edit-card expense-detail">' +
      '<div class="edit-card__head"><span>Chi tiết giao dịch</span></div>' +
      '<div class="detail-view"><div class="detail-grid">' +
      item('Ngày giao dịch', ngayHien(r.tx_date)) +
      item('Phân nhóm', r.tx_group) +
      item('Danh mục', r.category) +
      item('Nguồn tiền', r.payment_source) +
      item('Nội dung', r.title) +
      item('Số tiền', tien(so(r.amount))) +
      item('Ghi chú', r.note) +
      '</div></div></div>';
  }
```

`static/expense.css`:

```css
/* Chi tiết giao dịch: 7 trường trên một hàng */
.expense-detail .detail-view { overflow-x: auto; }
.expense-detail .detail-grid {
  grid-template-columns: repeat(7, minmax(110px, 1fr));
  min-width: 770px;
}
.expense-detail .detail-item b { overflow-wrap: anywhere; }
```

## 2. Nội dung sau khi sửa

`static/expense.js` — dùng cấu trúc `.edit-card` + `.form-grid.la-chi-tieu` với nhãn trên, ô giá trị bo viền giống `Chi tiết sổ tiết kiệm`, thêm nút đóng `×`:

```javascript
  // Dòng chi tiết chỉ xem — trình bày dạng ô giống "Chi tiết sổ tiết kiệm".
  function chiTietHTML(r) {
    var o = function (nhan, giaTri, themLop) {
      return '<div class="field"><label>' + esc(nhan) + '</label>' +
        '<input type="text" class="' + (themLop || '') + '" value="' + esc(giaTri || '—') + '" disabled></div>';
    };
    return '<div class="edit-card">' +
      '<div class="edit-card__head"><span>Chi tiết giao dịch</span>' +
      '<button class="icon-btn icon-btn--sm" type="button" data-huy-chi-tiet title="Đóng">×</button></div>' +
      '<div class="form-grid la-chi-tieu">' +
      o('Ngày giao dịch', ngayHien(r.tx_date), 'mono-input') +
      o('Phân nhóm', r.tx_group) +
      o('Danh mục', r.category) +
      o('Nguồn tiền', r.payment_source) +
      o('Nội dung', r.title) +
      o('Số tiền', tien(so(r.amount))) +
      o('Ghi chú', r.note) +
      '</div></div>';
  }
```

Bắt sự kiện nút đóng trong bảng:

```javascript
      var dongChiTiet = e.target.closest('[data-huy-chi-tiet]');
      if (dongChiTiet) {
        state.expandedId = null;
        renderTable();
        return;
      }
```

`static/expense.css`:

```css
/* Chi tiết giao dịch: 7 trường trên một hàng, giống Chi tiết sổ tiết kiệm */
.form-grid.la-chi-tieu {
  grid-template-columns: repeat(7, minmax(0, 1fr));
  gap: 10px 8px;
}
.form-grid.la-chi-tieu .field input {
  padding-left: 8px;
  padding-right: 8px;
  color: var(--on-surface);
  background: var(--surface-lowest);
  cursor: default;
  opacity: 1;
  overflow: hidden;
  text-overflow: ellipsis;
}
.form-grid.la-chi-tieu .field input.mono-input {
  font-family: var(--font-mono);
  font-size: 12px;
}
```

`templates/quanlychitieu.html` — tăng phiên bản CSS/JS lên `v=202612230830`.

## 3. Thay đổi chi tiết

| Hạng mục | Trước | Sau |
|---|---|---|
| Kiểu hiển thị | Lưới `.detail-view/.detail-grid`, nhãn + chữ đậm căn phải | Form-grid kiểu sổ tiết kiệm: nhãn trên, ô giá trị bo viền bên dưới, căn trái |
| Nút đóng | Không có | Nút `×` ở góc phải tiêu đề, bấm để thu gọn |
| Hàng/cột | 7 trường trên 1 hàng | 7 trường trên 1 hàng (giữ nguyên thứ tự) |
| Cache CSS/JS | `v=202612230900` | `v=202612230830` |

## 4. Kiểm chứng

- Kiểm tra cú pháp `static/expense.js` bằng `node --check static/expense.js`.

## 5. Ghi chú / việc còn lại

- Người dùng cần tải lại trang (Ctrl+F5) để thấy giao diện mới.
