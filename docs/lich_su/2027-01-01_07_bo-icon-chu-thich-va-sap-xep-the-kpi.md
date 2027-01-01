# Bỏ icon, bỏ dòng chú thích và sắp xếp lại thứ tự 7 thẻ KPI Chi tiêu

- **Thời gian:** 2027-01-01 09:58
- **Loại:** Điều chỉnh UI
- **Tệp liên quan:** `templates/quanlychitieu.html`, `static/expense.js`, `specs/spec-menu-chi-tieu.md`
- **Trạng thái:** Hoàn tất

## Yêu cầu (nguyên văn)

> xóa bỏ icon, xóa bỏ chú thích và sắp xếp thứ tự như hình

Thứ tự theo số trong ảnh: `TIỀN MẶT ĐÃ NẠP` (1), `CHI TIÊU TIỀN MẶT` (2), `TIỀN MẶT CÒN LẠI` (3), `TIỀN TKNH ĐÃ NẠP` (4), `CHI TIÊU TK NGÂN HÀNG` (5), `CHI TIÊU THẺ TÍN DỤNG` (6), `TỔNG CHI TIÊU (TM + TKNH + TD)` (7).

## 1. Nội dung hiện tại (trước khi sửa)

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
      <span class="kpi__icon" aria-hidden="true"><svg class="icon" viewBox="0 0 24 24"><use href="#i-wallet"></use></svg></span>
    </div>
    <div class="kpi__value" id="kpi-budget-remaining">0 ₫</div>
  </article>
  <article class="kpi">
    <div class="kpi__head">
      <div class="kpi__label kpi__label--error">CHI TIÊU TIỀN MẶT</div>
      <span class="kpi__icon" aria-hidden="true"><svg class="icon" viewBox="0 0 24 24"><use href="#i-coins"></use></svg></span>
    </div>
    <div class="kpi__value" id="kpi-cash-spent">0 ₫</div>
    <div class="kpi__meta" id="kpi-cash-spent-meta">Chưa có khoản chi</div>
  </article>
  <article class="kpi">
    <div class="kpi__head">
      <div class="kpi__label kpi__label--error">CHI TIÊU TK NGÂN HÀNG</div>
      <span class="kpi__icon" aria-hidden="true"><svg class="icon" viewBox="0 0 24 24"><use href="#i-bank"></use></svg></span>
    </div>
    <div class="kpi__value" id="kpi-bank-spent">0 ₫</div>
    <div class="kpi__meta" id="kpi-bank-spent-meta">Chưa có khoản chi</div>
  </article>
  <article class="kpi">
    <div class="kpi__head">
      <div class="kpi__label kpi__label--error">CHI TIÊU THẺ TÍN DỤNG</div>
      <span class="kpi__icon" aria-hidden="true"><svg class="icon" viewBox="0 0 24 24"><use href="#i-card"></use></svg></span>
    </div>
    <div class="kpi__value" id="kpi-card-spent">0 ₫</div>
    <div class="kpi__meta" id="kpi-card-spent-meta">Chưa có khoản chi</div>
  </article>
  <article class="kpi kpi--primary">
    <div class="kpi__head">
      <div class="kpi__label">TỔNG CHI TIÊU (TM + TKNH + TD)</div>
      <span class="kpi__icon" aria-hidden="true"><svg class="icon" viewBox="0 0 24 24"><use href="#i-trending"></use></svg></span>
    </div>
    <div class="kpi__value" id="kpi-total-all">0 ₫</div>
    <div class="kpi__meta" id="kpi-total-all-meta">Chưa có khoản chi</div>
  </article>
</section>
```

```javascript
/* static/expense.js - renderKPI() có ghi các dòng meta */
var nguonChi = [
  { value: '#kpi-cash-spent', meta: '#kpi-cash-spent-meta', ten: 'Ví tiền mặt' },
  { value: '#kpi-bank-spent', meta: '#kpi-bank-spent-meta', ten: 'Tài khoản ngân hàng' },
  { value: '#kpi-card-spent', meta: '#kpi-card-spent-meta', ten: 'Thẻ tín dụng' }
];
...
$(n.meta).textContent = soNguon ? soNguon + ' khoản chi' : 'Chưa có khoản chi';
...
$('#kpi-total-all-meta').textContent = soBaNguon ? soBaNguon + ' khoản chi' : 'Chưa có khoản chi';
...
$('#kpi-total-topup-bank-meta').textContent = soNapBank ? soNapBank + ' khoản nạp' : 'Chưa có khoản nạp';
var fund = topupAll - spent - transfer;
$('#kpi-topup-sub').textContent = 'Số thu chi theo tháng: ' + tien(fund);
```

## 2. Nội dung sau khi sửa

```html
<!-- templates/quanlychitieu.html -->
<section class="kpi-grid kpi-grid--7">
  <article class="kpi">
    <div class="kpi__label">TIỀN MẶT ĐÃ NẠP</div>
    <div class="kpi__value" id="kpi-total-topup">0 ₫</div>
  </article>
  <article class="kpi">
    <div class="kpi__label kpi__label--error">CHI TIÊU TIỀN MẶT</div>
    <div class="kpi__value" id="kpi-cash-spent">0 ₫</div>
  </article>
  <article class="kpi">
    <div class="kpi__label">TIỀN MẶT CÒN LẠI</div>
    <div class="kpi__value" id="kpi-budget-remaining">0 ₫</div>
  </article>
  <article class="kpi">
    <div class="kpi__label">TIỀN TKNH ĐÃ NẠP</div>
    <div class="kpi__value" id="kpi-total-topup-bank">0 ₫</div>
  </article>
  <article class="kpi">
    <div class="kpi__label kpi__label--error">CHI TIÊU TK NGÂN HÀNG</div>
    <div class="kpi__value" id="kpi-bank-spent">0 ₫</div>
  </article>
  <article class="kpi">
    <div class="kpi__label kpi__label--error">CHI TIÊU THẺ TÍN DỤNG</div>
    <div class="kpi__value" id="kpi-card-spent">0 ₫</div>
  </article>
  <article class="kpi kpi--primary">
    <div class="kpi__label">TỔNG CHI TIÊU (TM + TKNH + TD)</div>
    <div class="kpi__value" id="kpi-total-all">0 ₫</div>
  </article>
</section>
```

```javascript
/* static/expense.js - renderKPI() */
function renderKPI(dsThang) {
  var topup = 0, topupBank = 0;
  dsThang.forEach(function (r) {
    if (r.record_type !== 'income') return;
    var a = so(r.amount);
    if (r.payment_source === NGUON_VI_TIEN_MAT) topup += a;
    if (r.payment_source === 'Tài khoản ngân hàng') topupBank += a;
  });

  // 3 thẻ chi tiêu theo nguồn thanh toán + thẻ tổng của 3 nguồn đó.
  var nguonChi = [
    { value: '#kpi-cash-spent', ten: 'Ví tiền mặt' },
    { value: '#kpi-bank-spent', ten: 'Tài khoản ngân hàng' },
    { value: '#kpi-card-spent', ten: 'Thẻ tín dụng' }
  ];
  var tongBaNguon = 0, chiTienMat = 0;
  nguonChi.forEach(function (n) {
    var tienNguon = 0;
    dsThang.forEach(function (r) {
      if (r.record_type === 'expense' && r.payment_source === n.ten) {
        tienNguon += so(r.amount);
      }
    });
    if (n.ten === 'Ví tiền mặt') chiTienMat = tienNguon;
    $(n.value).textContent = tien(tienNguon);
    tongBaNguon += tienNguon;
  });
  $('#kpi-total-all').textContent = tien(tongBaNguon);
  ...
  $('#kpi-total-topup').textContent = tien(topup);
  $('#kpi-total-topup-bank').textContent = tien(topupBank);
}
```

Bump cache: `expense.js?v=202701010958`.

## 3. Thay đổi chi tiết

| Hạng mục | Trước | Sau |
|---|---|---|
| Icon | Mỗi thẻ có 1 icon (`kpi__icon`) | Bỏ toàn bộ icon |
| Dòng chú thích | Có `kpi__meta` (`Số thu chi theo tháng`, `N khoản chi`, `Chưa có khoản chi`, `N khoản nạp`) | Bỏ toàn bộ, mỗi thẻ chỉ còn nhãn + số tiền |
| Thứ tự thẻ | Tiền mặt đã nạp, Tiền TKNH đã nạp, Tiền mặt còn lại, Chi tiêu tiền mặt, Chi tiêu TKNH, Chi tiêu thẻ tín dụng, Tổng chi tiêu | Tiền mặt đã nạp → Chi tiêu tiền mặt → Tiền mặt còn lại → Tiền TKNH đã nạp → Chi tiêu TKNH → Chi tiêu thẻ tín dụng → Tổng chi tiêu |
| Logic tính | Có tính thêm `Số thu chi theo tháng` (`topupAll - spent - transfer`) để hiển thị meta | Bỏ phần tính không còn hiển thị; giữ nguyên công thức các thẻ còn lại |
