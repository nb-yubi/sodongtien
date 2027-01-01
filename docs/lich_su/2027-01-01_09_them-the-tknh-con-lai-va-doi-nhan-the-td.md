# Đổi nhãn `CHI TIÊU THẺ TÍN DỤNG` thành `CHI TIÊU THẺ TD` và thêm thẻ KPI `TKNH CÒN LẠI`

- **Thời gian:** 2027-01-01 10:04
- **Loại:** Điều chỉnh UI
- **Tệp liên quan:** `templates/quanlychitieu.html`, `static/expense.js`, `static/expense.css`, `specs/spec-menu-chi-tieu.md`
- **Trạng thái:** Hoàn tất

## Yêu cầu (nguyên văn)

> CHI TIÊU THẺ TÍN DỤNG sửa thành CHI TIÊU THẺ TD và thêm cột TKNH CÒN LẠI sau cột CHI TIÊU TKNH

## 1. Nội dung hiện tại (trước khi sửa)

```html
<!-- templates/quanlychitieu.html -->
<section class="kpi-grid kpi-grid--7">
  ...
  <article class="kpi">
    <div class="kpi__label kpi__label--error">CHI TIÊU TKNH</div>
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
var tongBaNguon = 0, chiTienMat = 0;
nguonChi.forEach(function (n) {
  ...
  if (n.ten === 'Ví tiền mặt') chiTienMat = tienNguon;
  $(n.value).textContent = tien(tienNguon);
  tongBaNguon += tienNguon;
});
...
$('#kpi-total-topup').textContent = tien(topup);
$('#kpi-total-topup-bank').textContent = tien(topupBank);
```

```css
/* static/expense.css */
.kpi-grid.kpi-grid--7 { grid-template-columns: repeat(7, minmax(0, 1fr)); gap: 10px; }
.kpi-grid--7 .kpi { padding: 10px 8px; }
.kpi-grid--7 .kpi__value { font-size: clamp(13px, 1.05vw, 18px); letter-spacing: -0.2px; }
```

## 2. Nội dung sau khi sửa

```html
<!-- templates/quanlychitieu.html -->
<section class="kpi-grid kpi-grid--8">
  ...
  <article class="kpi">
    <div class="kpi__label kpi__label--error">CHI TIÊU TKNH</div>
    <div class="kpi__value" id="kpi-bank-spent">0 ₫</div>
  </article>
  <article class="kpi">
    <div class="kpi__label">TKNH CÒN LẠI</div>
    <div class="kpi__value" id="kpi-bank-remaining">0 ₫</div>
  </article>
  <article class="kpi">
    <div class="kpi__label kpi__label--error">CHI TIÊU THẺ TD</div>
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
var tongBaNguon = 0, chiTienMat = 0, chiTkNganHang = 0;
nguonChi.forEach(function (n) {
  ...
  if (n.ten === 'Ví tiền mặt') chiTienMat = tienNguon;
  if (n.ten === 'Tài khoản ngân hàng') chiTkNganHang = tienNguon;
  $(n.value).textContent = tien(tienNguon);
  tongBaNguon += tienNguon;
});
...
// TKNH còn lại = tiền TKNH đã nạp − chi tiêu TKNH.
var remainingBank = topupBank - chiTkNganHang;
var remBankEl = $('#kpi-bank-remaining');
remBankEl.textContent = tien(remainingBank);
remBankEl.className = 'kpi__value ' + (remainingBank < 0 ? 'neg' : 'kpi__value--pos');

$('#kpi-total-topup').textContent = tien(topup);
$('#kpi-total-topup-bank').textContent = tien(topupBank);
```

```css
/* static/expense.css */
.kpi-grid.kpi-grid--8 { grid-template-columns: repeat(8, minmax(0, 1fr)); gap: 8px; }
.kpi-grid--8 .kpi { padding: 10px 8px; }
.kpi-grid--8 .kpi__value { font-size: clamp(12px, 1vw, 18px); letter-spacing: -0.2px; }
```

Bump cache: `expense.css?v=202701011004`, `expense.js?v=202701011004`.

## 3. Thay đổi chi tiết

| Hạng mục | Trước | Sau |
|---|---|---|
| Nhãn thẻ | `CHI TIÊU THẺ TÍN DỤNG` | `CHI TIÊU THẺ TD` |
| Thẻ mới | — | `TKNH CÒN LẠI` đặt ngay sau `CHI TIÊU TKNH`, giá trị = `TIỀN TKNH ĐÃ NẠP` − `CHI TIÊU TKNH`; âm màu đỏ, không âm màu xanh lá |
| Số thẻ KPI | 7 | 8 |
| Bố cục KPI | `.kpi-grid--7` (7→4→3→2→1 cột) | `.kpi-grid--8` (8→4→3→2→1 cột, gap 8px, cỡ chữ giá trị `clamp(12px, 1vw, 18px)`) |
