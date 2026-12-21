# Chi tiêu: đổi tiêu đề, 6 thẻ KPI tiền mặt / ngân hàng / thẻ tín dụng / tổng chi, thu nhập đồng bộ hiển thị nguồn "Ví tiền mặt"

- **Thời gian:** 2026-12-21 22:02
- **Loại:** Điều chỉnh UI + dữ liệu đồng bộ
- **Tệp liên quan:** `templates/quanlychitieu.html`, `static/expense.css`, `static/expense.js`, `cash.py`, `chitieu.py`, `templates/sodautu.html`, `docs/3.quanlychitieu.md`
- **Trạng thái:** Hoàn tất

## Yêu cầu (theo ảnh chú thích)

> điều chỉnh theo nội dung của hình

Các ghi chú trên ảnh:

1. Tiêu đề `Quản lý chi tiêu` → **QUẢN LÝ CHI TIÊU**.
2. Thẻ ① `ĐÃ NẠP THÁNG CHỌN` → **ĐÃ NẠP TIỀN MẶT**; dòng phụ `Số dư quỹ: 783.700 ₫` → **Số thu chi theo tháng: 783.700 ₫**.
3. Thẻ ③ `CHI TIÊU THÁNG CHỌN` → **CHI TIÊU TIỀN MẶT**.
4. Thẻ ② `NGÂN SÁCH CÒN LẠI` → **NGÂN SÁCH TIỀN MẶT CÒN LẠI**.
5. Thêm 3 thẻ (tiếp số 4, 5, 6): **Chi tiêu từ tài khoản ngân hàng**, **Chi tiêu từ thẻ tín dụng**, **Tổng chi tiêu**.
6. Khi là khoản nạp tiền đồng bộ từ Nguồn tiền thì cột **Nguồn tiền** phải hiển thị **Ví tiền mặt** (không phải `Tiền rút từ đầu tư`).
7. Tiêu đề cột `NHÓM CHI` → **NHÓM** (cột có cả dòng `Thu nhập`).
8. Giữ nguyên dòng phụ đề trang.

Xác nhận của người dùng khi làm:
- Thẻ **Chi tiêu tiền mặt** và **Ngân sách tiền mặt còn lại** chỉ tính các khoản chi từ `Ví tiền mặt`.
- Dòng phụ thẻ 1: `Số thu chi theo tháng: 783.700 ₫`.

## 1. Nội dung hiện tại (trước khi sửa)

`templates/quanlychitieu.html`:

```html
          <h1>Quản lý chi tiêu</h1>
```

```html
      <!-- 3 thẻ KPI: 1 Đã nạp tháng chọn → 2 Chi tiêu tháng chọn → 3 Ngân sách còn lại -->
      <section class="kpi-grid kpi-grid--3">
        <article class="kpi">
          <div class="kpi__head">
            <div class="kpi__label">Đã nạp tháng chọn</div>
            <span class="kpi__icon kpi__icon--pos" aria-hidden="true"><svg class="icon" viewBox="0 0 24 24"><use href="#i-outbox"></use></svg></span>
          </div>
          <div class="kpi__value" id="kpi-total-topup">0 ₫</div>
          <div class="kpi__meta" id="kpi-topup-sub">Số dư quỹ: 0 ₫</div>
        </article>
        <article class="kpi kpi--primary">
          <div class="kpi__head">
            <div class="kpi__label">Chi tiêu tháng chọn</div>
            <span class="kpi__icon" aria-hidden="true"><svg class="icon" viewBox="0 0 24 24"><use href="#i-coins"></use></svg></span>
          </div>
          <div class="kpi__value" id="kpi-total-spent">0 ₫</div>
          <div class="kpi__meta" id="kpi-spent-meta">Chưa có khoản chi</div>
        </article>
        <article class="kpi">
          <div class="kpi__head">
            <div class="kpi__label">Ngân sách còn lại</div>
            <span class="kpi__icon" aria-hidden="true"><svg class="icon" viewBox="0 0 24 24"><use href="#i-wallet"></use></svg></span>
          </div>
          <div class="kpi__value" id="kpi-budget-remaining">0 ₫</div>
          <div class="kpi__meta"><span class="pill" id="kpi-budget-badge">Trong ngân sách</span> <span id="kpi-budget-source">Nguồn tiền · Chi tiêu: 0 ₫</span></div>
        </article>
      </section>
```

```html
                <th>Nhóm chi</th>
```

```html
<link rel="stylesheet" href="{{ url_for('static', filename='expense.css') }}?v=202612212108">
...
<script src="{{ url_for('static', filename='expense.js') }}?v=202612212108"></script>
```

`static/expense.css`:

```css
/* --- KPI --- */
.kpi__meta .pill { margin-top: 2px; }
.pill--danger { background: var(--error-container); color: var(--on-error-container); }
.kpi-grid--3 { grid-template-columns: repeat(3, minmax(0, 1fr)); }

@media (max-width: 1023px) {
  .kpi-grid--3 { grid-template-columns: repeat(2, minmax(0, 1fr)); }
}

@media (max-width: 720px) {
  .kpi-grid--3 { grid-template-columns: 1fr; }
}
```

`static/expense.js`:

```js
  function tongChiTieu() {
    return state.records.reduce(function (s, r) {
      return r.record_type === 'expense' ? s + so(r.amount) : s;
    }, 0);
  }
```

```js
  function renderKPI(dsThang) {
    var spent = 0, topup = 0, transfer = 0, soChi = 0;
    dsThang.forEach(function (r) {
      var a = so(r.amount);
      if (r.record_type === 'expense') { spent += a; soChi++; }
      else if (r.record_type === 'income') topup += a;
      else if (r.record_type === 'transfer_invest') transfer += a;
    });

    var budget = so(state.nganSachChiTieu);
    var remaining = budget - tongChiTieu();

    $('#kpi-total-spent').textContent = tien(spent);
    $('#kpi-spent-meta').textContent = soChi ? soChi + ' khoản chi trong kỳ' : 'Chưa có khoản chi';

    var remEl = $('#kpi-budget-remaining');
    remEl.textContent = tien(remaining);
    remEl.className = 'kpi__value ' + (remaining < 0 ? 'neg' : 'kpi__value--pos');

    var badge = $('#kpi-budget-badge');
    badge.textContent = remaining < 0 ? 'Vượt ngân sách' : 'Trong ngân sách';
    badge.className = 'pill ' + (remaining < 0 ? 'pill--danger' : 'pill--ok');
    var nguonNganSach = $('#kpi-budget-source');
    if (nguonNganSach) nguonNganSach.textContent = 'Nguồn tiền · Chi tiêu: ' + tien(budget);

    $('#kpi-total-topup').textContent = tien(topup);
    var fund = topup - spent - transfer;
    $('#kpi-topup-sub').textContent = 'Số dư quỹ: ' + tien(fund);
  }
```

`cash.py`:

```python
            "payment_source": "Tiền rút từ đầu tư",
```

`chitieu.py`:

```python
                    "payment_source": "Tiền rút từ đầu tư",
```

`templates/sodautu.html`:

```html
              data-src="{{ url_for('chitieu.trang_chu') }}?embed=1&v=202612212108"></iframe>
```

Dữ liệu DB trước khi sửa: `expense_transactions` còn bản ghi `Rút tiền cho Chi tiêu` (`record_type=income`, `amount=1000000`) với `payment_source = 'Tiền rút từ đầu tư'`.

## 2. Nội dung sau khi sửa

`templates/quanlychitieu.html`:

```html
          <h1>QUẢN LÝ CHI TIÊU</h1>
```

```html
      <!-- 6 thẻ KPI: Đã nạp tiền mặt → Chi tiêu tiền mặt → Ngân sách tiền mặt còn lại
           → Chi tiêu từ tài khoản ngân hàng → Chi tiêu từ thẻ tín dụng → Tổng chi tiêu -->
      <section class="kpi-grid kpi-grid--6">
        <article class="kpi">
          <div class="kpi__head">
            <div class="kpi__label">Đã nạp tiền mặt</div>
            <span class="kpi__icon kpi__icon--pos" aria-hidden="true"><svg class="icon" viewBox="0 0 24 24"><use href="#i-outbox"></use></svg></span>
          </div>
          <div class="kpi__value" id="kpi-total-topup">0 ₫</div>
          <div class="kpi__meta" id="kpi-topup-sub">Số thu chi theo tháng: 0 ₫</div>
        </article>
        <article class="kpi kpi--primary">
          <div class="kpi__head">
            <div class="kpi__label">Chi tiêu tiền mặt</div>
            <span class="kpi__icon" aria-hidden="true"><svg class="icon" viewBox="0 0 24 24"><use href="#i-coins"></use></svg></span>
          </div>
          <div class="kpi__value" id="kpi-cash-spent">0 ₫</div>
          <div class="kpi__meta" id="kpi-cash-spent-meta">Chưa có khoản chi</div>
        </article>
        <article class="kpi">
          <div class="kpi__head">
            <div class="kpi__label">Ngân sách tiền mặt còn lại</div>
            <span class="kpi__icon" aria-hidden="true"><svg class="icon" viewBox="0 0 24 24"><use href="#i-wallet"></use></svg></span>
          </div>
          <div class="kpi__value" id="kpi-budget-remaining">0 ₫</div>
          <div class="kpi__meta"><span class="pill" id="kpi-budget-badge">Trong ngân sách</span> <span id="kpi-budget-source">Nguồn tiền · Chi tiêu: 0 ₫</span></div>
        </article>
        <article class="kpi">
          <div class="kpi__head">
            <div class="kpi__label">Chi tiêu từ tài khoản ngân hàng</div>
            <span class="kpi__icon" aria-hidden="true"><svg class="icon" viewBox="0 0 24 24"><use href="#i-invest"></use></svg></span>
          </div>
          <div class="kpi__value" id="kpi-bank-spent">0 ₫</div>
          <div class="kpi__meta" id="kpi-bank-meta">Chưa có khoản chi</div>
        </article>
        <article class="kpi">
          <div class="kpi__head">
            <div class="kpi__label">Chi tiêu từ thẻ tín dụng</div>
            <span class="kpi__icon" aria-hidden="true"><svg class="icon" viewBox="0 0 24 24"><use href="#i-trending"></use></svg></span>
          </div>
          <div class="kpi__value" id="kpi-card-spent">0 ₫</div>
          <div class="kpi__meta" id="kpi-card-meta">Chưa có khoản chi</div>
        </article>
        <article class="kpi">
          <div class="kpi__head">
            <div class="kpi__label">Tổng chi tiêu</div>
            <span class="kpi__icon" aria-hidden="true"><svg class="icon" viewBox="0 0 24 24"><use href="#i-coins"></use></svg></span>
          </div>
          <div class="kpi__value" id="kpi-total-spent">0 ₫</div>
          <div class="kpi__meta" id="kpi-spent-meta">Chưa có khoản chi</div>
        </article>
      </section>
```

```html
                <th>Nhóm</th>
```

```html
<link rel="stylesheet" href="{{ url_for('static', filename='expense.css') }}?v=202612212202">
...
<script src="{{ url_for('static', filename='expense.js') }}?v=202612212202"></script>
```

`static/expense.css`:

```css
/* --- KPI --- */
/* 6 thẻ KPI: cho phép nhãn / dòng phụ xuống dòng thay vì cắt cụt bằng dấu … */
.kpi__label { white-space: normal; overflow: visible; text-overflow: clip; line-height: 1.25; }
.kpi__meta { white-space: normal; overflow: visible; text-overflow: clip; }
.kpi__meta .pill { margin-top: 2px; }
.pill--danger { background: var(--error-container); color: var(--on-error-container); }
```

(Bố cục 6 cột → 3 → 2 → 1 dùng sẵn `.kpi-grid.kpi-grid--6` của `static/ledger.css`.)

`static/expense.js`:

```js
  function tongChiTieuTu(nguon) {
    return state.records.reduce(function (s, r) {
      return r.record_type === 'expense' && r.payment_source === nguon ? s + so(r.amount) : s;
    }, 0);
  }
```

```js
  function renderKPI(dsThang) {
    var spent = 0, topup = 0, transfer = 0, soChi = 0;
    var cash = 0, soCash = 0, bank = 0, soBank = 0, credit = 0, soCredit = 0;
    dsThang.forEach(function (r) {
      var a = so(r.amount);
      if (r.record_type === 'expense') {
        spent += a; soChi++;
        if (r.payment_source === 'Ví tiền mặt') { cash += a; soCash++; }
        else if (r.payment_source === 'Tài khoản ngân hàng') { bank += a; soBank++; }
        else if (r.payment_source === 'Thẻ tín dụng') { credit += a; soCredit++; }
      }
      else if (r.record_type === 'income') topup += a;
      else if (r.record_type === 'transfer_invest') transfer += a;
    });

    var budget = so(state.nganSachChiTieu);
    var remaining = budget - tongChiTieuTu('Ví tiền mặt');

    $('#kpi-total-spent').textContent = tien(spent);
    $('#kpi-spent-meta').textContent = soChi ? soChi + ' khoản chi trong kỳ' : 'Chưa có khoản chi';

    $('#kpi-cash-spent').textContent = tien(cash);
    $('#kpi-cash-spent-meta').textContent = soCash ? soCash + ' khoản chi tiền mặt' : 'Chưa có khoản chi';

    $('#kpi-bank-spent').textContent = tien(bank);
    $('#kpi-bank-meta').textContent = soBank ? soBank + ' khoản chi' : 'Chưa có khoản chi';

    $('#kpi-card-spent').textContent = tien(credit);
    $('#kpi-card-meta').textContent = soCredit ? soCredit + ' khoản chi' : 'Chưa có khoản chi';

    var remEl = $('#kpi-budget-remaining');
    remEl.textContent = tien(remaining);
    remEl.className = 'kpi__value ' + (remaining < 0 ? 'neg' : 'kpi__value--pos');

    var badge = $('#kpi-budget-badge');
    badge.textContent = remaining < 0 ? 'Vượt ngân sách' : 'Trong ngân sách';
    badge.className = 'pill ' + (remaining < 0 ? 'pill--danger' : 'pill--ok');
    var nguonNganSach = $('#kpi-budget-source');
    if (nguonNganSach) nguonNganSach.textContent = 'Nguồn tiền · Chi tiêu: ' + tien(budget);

    $('#kpi-total-topup').textContent = tien(topup);
    var fund = topup - spent - transfer;
    $('#kpi-topup-sub').textContent = 'Số thu chi theo tháng: ' + tien(fund);
  }
```

`cash.py`:

```python
            "payment_source": "Ví tiền mặt",
```

`chitieu.py`:

```python
                    "payment_source": "Ví tiền mặt",
```

`templates/sodautu.html`:

```html
              data-src="{{ url_for('chitieu.trang_chu') }}?embed=1&v=202612212202"></iframe>
```

Dữ liệu DB sau khi sửa: cập nhật `expense_transactions.payment_source` từ `'Tiền rút từ đầu tư'` → `'Ví tiền mặt'` cho bản ghi đã đồng bộ (`Rút tiền cho Chi tiêu`, 1.000.000 ₫).

`docs/3.quanlychitieu.md` — cập nhật mục 1 (6 thẻ KPI, tiêu đề, tên cột bảng) và mục 2 (công thức 6 thẻ KPI, ngân sách tiền mặt chỉ trừ chi từ `Ví tiền mặt`).

## 3. Thay đổi chi tiết

| Hạng mục | Trước | Sau |
|---|---|---|
| Tiêu đề trang | `Quản lý chi tiêu` | `QUẢN LÝ CHI TIÊU` |
| Số thẻ KPI | 3 thẻ (`kpi-grid--3`) | 6 thẻ (`kpi-grid--6`, responsive 6 → 3 → 2 → 1) |
| Thẻ 1 | `Đã nạp tháng chọn` + `Số dư quỹ: …` | `Đã nạp tiền mặt` + `Số thu chi theo tháng: …` |
| Thẻ 2 | `Chi tiêu tháng chọn` (mọi khoản chi) | `Chi tiêu tiền mặt` (chỉ chi từ `Ví tiền mặt`) |
| Thẻ 3 | `Ngân sách còn lại` = ngân sách − tổng chi | `Ngân sách tiền mặt còn lại` = ngân sách Nguồn tiền − chi từ `Ví tiền mặt` |
| Thẻ 4 | — | `Chi tiêu từ tài khoản ngân hàng` |
| Thẻ 5 | — | `Chi tiêu từ thẻ tín dụng` |
| Thẻ 6 | — | `Tổng chi tiêu` (mọi khoản chi trong tháng) |
| Cột bảng | `Nhóm chi` | `Nhóm` |
| Nguồn tiền của khoản đồng bộ từ Nguồn tiền | `Tiền rút từ đầu tư` | `Ví tiền mặt` (cả `cash.py` và `chitieu.py` + cập nhật DB) |
| Cache-busting | `?v=202612212108` | `?v=202612212202` |

## 4. Kiểm chứng

- `node --check static/expense.js` — không lỗi.
- `.\WPy64-3.13.12.0\python\python.exe -m unittest discover -s tests` — 28/28 test đạt.
- Render thử `/sodautu/chi-tieu/?embed=1` qua Flask test client: HTTP 200, có `kpi-grid--6`, đủ 6 thẻ (`kpi-total-topup`, `kpi-cash-spent`, `kpi-budget-remaining`, `kpi-bank-spent`, `kpi-card-spent`, `kpi-total-spent`), `<h1>QUẢN LÝ CHI TIÊU</h1>`, cột `<th>Nhóm</th>`.
- `/api/data`: bản ghi thu nhập đồng bộ trả về `payment_source = "Ví tiền mặt"`; ngân sách chi tiêu = 1.000.000 ₫.
- Với dữ liệu hiện tại (tháng 12/2026): Đã nạp tiền mặt 1.000.000 ₫ · Số thu chi theo tháng 783.700 ₫ · Chi tiêu tiền mặt 0 ₫ · Ngân sách tiền mặt còn lại 1.000.000 ₫ · Chi tiêu từ TK ngân hàng 216.300 ₫ · Chi tiêu từ thẻ tín dụng 0 ₫ · Tổng chi tiêu 216.300 ₫.

## 5. Ghi chú / việc còn lại

- Khởi động lại `app.py` và nhấn Ctrl+F5 để iframe Chi tiêu nhận `expense.js`/`expense.css` mới.
- `expense_reference_data` vẫn còn lựa chọn nguồn tiền `Tiền rút từ đầu tư` trong danh sách chọn tay; chưa xóa vì không thuộc yêu cầu.
