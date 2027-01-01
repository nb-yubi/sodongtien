# Thêm thẻ KPI `TIỀN TKNH ĐÃ NẠP` vào menu Chi tiêu

- **Thời gian:** 2027-01-01 09:51
- **Loại:** Điều chỉnh UI
- **Tệp liên quan:** `templates/quanlychitieu.html`, `static/expense.js`, `static/expense.css`, `specs/spec-menu-chi-tieu.md`
- **Trạng thái:** Hoàn tất

## Yêu cầu (nguyên văn)

> điều chỉnh giúp tôi [Image 1] — thêm TIỀN TKNH ĐÃ NẠP

## 1. Nội dung hiện tại (trước khi sửa)

Khối KPI có 6 thẻ:

```html
<!-- templates/quanlychitieu.html -->
<section class="kpi-grid kpi-grid--6">
  <article class="kpi">
    <div class="kpi__head">
      <div class="kpi__label">TIỀN MẶT ĐÃ NẠP</div>
      <span class="kpi__icon kpi__icon--pos" aria-hidden="true"><svg class="icon" viewBox="0 0 24 24"><use href="#i-outbox"></use></svg></span>
    </div>
    <div class="kpi__value" id="kpi-total-topup">0 ₫</div>
    <div class="kpi__meta" id="kpi-topup-sub">Số dư quỹ: 0 ₫</div>
  </article>
  <article class="kpi">
    <div class="kpi__head">
      <div class="kpi__label">TIỀN MẶT CÒN LẠI</div>
      ...
```

```javascript
/* static/expense.js - renderKPI() */
var spent = 0, topup = 0, topupAll = 0, transfer = 0;
dsThang.forEach(function (r) {
  var a = so(r.amount);
  if (r.record_type === 'expense') { spent += a; }
  else if (r.record_type === 'income') {
    topupAll += a;
    if (r.payment_source === NGUON_VI_TIEN_MAT) topup += a;
  } else if (r.record_type === 'transfer_invest') transfer += a;
});
...
$('#kpi-total-topup').textContent = tien(topup);
```

```css
/* static/expense.css */
/* 6 thẻ KPI (bố cục 6→3→2→1 cột dùng .kpi-grid.kpi-grid--6 của ledger.css) */
```

## 2. Nội dung sau khi sửa

```html
<!-- templates/quanlychitieu.html -->
<section class="kpi-grid kpi-grid--7">
  <article class="kpi">
    <div class="kpi__head">
      <div class="kpi__label">TIỀN MẶT ĐÃ NẠP</div>
      <span class="kpi__icon kpi__icon--pos" aria-hidden="true"><svg class="icon" viewBox="0 0 24 24"><use href="#i-outbox"></use></svg></span>
    </div>
    <div class="kpi__value" id="kpi-total-topup">0 ₫</div>
    <div class="kpi__meta" id="kpi-topup-sub">Số dư quỹ: 0 ₫</div>
  </article>
  <article class="kpi">
    <div class="kpi__head">
      <div class="kpi__label">TIỀN TKNH ĐÃ NẠP</div>
      <span class="kpi__icon kpi__icon--pos" aria-hidden="true"><svg class="icon" viewBox="0 0 24 24"><use href="#i-bank"></use></svg></span>
    </div>
    <div class="kpi__value" id="kpi-total-topup-bank">0 ₫</div>
    <div class="kpi__meta" id="kpi-total-topup-bank-meta">Chưa có khoản nạp</div>
  </article>
  <article class="kpi">
    <div class="kpi__head">
      <div class="kpi__label">TIỀN MẶT CÒN LẠI</div>
      ...
```

```javascript
/* static/expense.js - renderKPI() */
var spent = 0, topup = 0, topupBank = 0, soNapBank = 0, topupAll = 0, transfer = 0;
dsThang.forEach(function (r) {
  var a = so(r.amount);
  if (r.record_type === 'expense') { spent += a; }
  else if (r.record_type === 'income') {
    topupAll += a;
    if (r.payment_source === NGUON_VI_TIEN_MAT) topup += a;
    if (r.payment_source === 'Tài khoản ngân hàng') { topupBank += a; soNapBank++; }
  } else if (r.record_type === 'transfer_invest') transfer += a;
});
...
$('#kpi-total-topup').textContent = tien(topup);
$('#kpi-total-topup-bank').textContent = tien(topupBank);
$('#kpi-total-topup-bank-meta').textContent = soNapBank ? soNapBank + ' khoản nạp' : 'Chưa có khoản nạp';
```

```css
/* static/expense.css */
.kpi-grid.kpi-grid--7 { grid-template-columns: repeat(7, minmax(0, 1fr)); }
@media (min-width: 1181px) {
  .kpi-grid--7 .kpi { padding: 10px 8px; }
  .kpi-grid--7 .kpi__label { white-space: normal; overflow: visible; text-overflow: clip; line-height: 12px; min-height: 24px; }
}
@media (max-width: 1350px) { .kpi-grid.kpi-grid--7 { grid-template-columns: repeat(4, minmax(0, 1fr)); } }
@media (max-width: 1180px) { .kpi-grid.kpi-grid--7 { grid-template-columns: repeat(3, minmax(0, 1fr)); } }
@media (max-width: 900px)  { .kpi-grid.kpi-grid--7 { grid-template-columns: repeat(2, minmax(0, 1fr)); } }
@media (max-width: 720px)  { .kpi-grid.kpi-grid--7 { grid-template-columns: 1fr; } }
```

Bump cache: `expense.css?v=202701010955`, `expense.js?v=202701010955`.

## 3. Thay đổi chi tiết

| Hạng mục | Trước | Sau |
|---|---|---|
| Số thẻ KPI | 6 | 7 |
| Thẻ mới | — | `TIỀN TKNH ĐÃ NẠP` đặt ngay sau `TIỀN MẶT ĐÃ NẠP`; giá trị = tổng `Nạp tiền` (`record_type = income`) nguồn `Tài khoản ngân hàng` trong tháng đang chọn; dòng phụ `N khoản nạp` / `Chưa có khoản nạp` |
| Bố cục KPI | `.kpi-grid--6` (6→3→2→1 cột) | `.kpi-grid--7` (7→4→3→2→1 cột) |

## 4. Kiểm chứng

- `node --check static/expense.js`: hợp lệ.
- Dữ liệu tháng hiện tại có khoản nạp nguồn `Tài khoản ngân hàng` 6.000.000 ₫ (thẻ hiển thị đúng số tiền và `1 khoản nạp`).
