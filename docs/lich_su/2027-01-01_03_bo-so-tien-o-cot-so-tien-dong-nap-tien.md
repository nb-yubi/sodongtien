# Bỏ số tiền ở cột `Số tiền` đối với dòng `Nạp tiền` trong bảng Chi tiêu

- **Thời gian:** 2027-01-01 09:42
- **Loại:** Điều chỉnh UI
- **Tệp liên quan:** `static/expense.js`, `templates/quanlychitieu.html`, `specs/spec-menu-chi-tieu.md`
- **Trạng thái:** Hoàn tất

## Yêu cầu (nguyên văn)

> thêm vô bạn phải bỏ dữ liệu nạp bên phần chi tiêu chứ

## 1. Nội dung hiện tại (trước khi sửa)

Dòng `Nạp tiền` bị hiển thị số tiền ở cả 2 cột (cột Số tiền nạp và cột Số tiền):

```javascript
/* static/expense.js - dauTien() */
function dauTien(r) {
  var a = so(r.amount);
  if (r.record_type === 'income') return { lop: 'amount-cell--income', chu: '+' + soGon(a) + ' ₫' };
  if (r.record_type === 'transfer_invest') return { lop: 'amount-cell--transfer', chu: '−' + soGon(a) + ' ₫' };
  return { lop: 'amount-cell--expense', chu: soGon(a) + ' ₫' };
}
```

## 2. Nội dung sau khi sửa

```javascript
/* static/expense.js - dauTien() */
function dauTien(r) {
  var a = so(r.amount);
  // Khoản Nạp tiền chỉ hiển thị ở cột Số tiền nạp, để trống cột Số tiền.
  if (r.record_type === 'income') return { lop: '', chu: '' };
  if (r.record_type === 'transfer_invest') return { lop: 'amount-cell--transfer', chu: '−' + soGon(a) + ' ₫' };
  return { lop: 'amount-cell--expense', chu: soGon(a) + ' ₫' };
}
```

Bump cache: `expense.js?v=202701010943`.

## 3. Thay đổi chi tiết

| Dòng | Trước | Sau |
|---|---|---|
| `Nạp tiền` | Số tiền hiện ở cả cột Số tiền nạp và cột Số tiền (`+x ₫`, xanh lá) | Chỉ hiện ở cột Số tiền nạp; cột Số tiền để trống |
| `Chuyển đầu tư` / khoản chi | Giữ nguyên | Giữ nguyên |
| Tổng chân bảng | Tổng nạp và tổng chi tiêu | Giữ nguyên (tổng chi tiêu vốn đã không cộng `Nạp tiền`) |
