# Chi tiêu: làm lại từng mục theo ảnh — tiêu đề, phụ đề theo tháng, 6 thẻ KPI, nguồn "Ví tiền mặt", cột "Nhóm"

- **Thời gian:** 2026-12-21 22:13
- **Loại:** Điều chỉnh UI (làm từng mục, có xác nhận của người dùng sau mỗi mục)
- **Tệp liên quan:** `templates/quanlychitieu.html`, `static/expense.css`, `static/expense.js`, `cash.py`, `chitieu.py`, `templates/sodautu.html`, `docs/3.quanlychitieu.md`
- **Trạng thái:** Hoàn tất

## Yêu cầu (nguyên văn)

> bạn chưa làm đúng như hình, bạn làm từng mục rồi hỏi tôi

Thay đổi gộp ở lượt trước (log 21) đã được hoàn tác trước khi làm lại theo từng mục. Từng mục đều được người dùng xác nhận "đúng" rồi mới sang mục kế tiếp.

## 1. Nội dung trước khi sửa

`templates/quanlychitieu.html`:

```html
          <h1>Quản lý chi tiêu</h1>
          <p class="page-sub">Sổ thu chi gia đình, theo dõi ngân sách chi tiêu từ Nguồn tiền và đồng bộ với sổ đầu tư.</p>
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
<link rel="stylesheet" href="{{ url_for('static', filename='expense.css') }}?v=202612212202">
...
<script src="{{ url_for('static', filename='expense.js') }}?v=202612212202"></script>
```

`static/expense.css`:

```css
/* --- KPI --- */
/* 6 thẻ KPI (bố cục 6→3→2→1 cột dùng .kpi-grid.kpi-grid--6 của ledger.css) */
.kpi__label { white-space: normal; overflow: visible; text-overflow: clip; line-height: 1.25; }
.kpi__meta { white-space: normal; overflow: visible; text-overflow: clip; }
.kpi__meta .pill { margin-top: 2px; }
.pill--danger { background: var(--error-container); color: var(--on-error-container); }
```

`static/expense.js`:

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
    ...
    $('#kpi-total-topup').textContent = tien(topup);
    var fund = topup - spent - transfer;
    $('#kpi-topup-sub').textContent = 'Số dư quỹ: ' + tien(fund);
  }
```

`cash.py` / `chitieu.py`:

```python
            "payment_source": "Tiền rút từ đầu tư",
```

`templates/sodautu.html`:

```html
              data-src="{{ url_for('chitieu.trang_chu') }}?embed=1&v=202612212202"></iframe>
```

## 2. Nội dung sau khi sửa (từng mục)

### Mục 1 — Tiêu đề trang
```html
          <h1>QUẢN LÝ CHI TIÊU</h1>
```

### Mục 2 — Dòng phụ đề theo tháng
`templates/quanlychitieu.html`:
```html
          <p class="page-sub" id="page-sub">Số thu chi theo tháng …</p>
```

`static/expense.js`:
```js
  function renderPhuDe() {
    var el = $('#page-sub');
    if (!el) return;
    if (state.month === 'all') {
      el.textContent = 'Số thu chi theo tất cả các tháng';
      return;
    }
    var phan = String(state.month).split('/');
    el.textContent = phan.length === 2
      ? 'Số thu chi theo tháng ' + phan[1] + '/' + phan[0]
      : 'Số thu chi theo tháng ' + state.month;
  }

  function renderAll() {
    var dsThang = banGhiThang();
    renderPhuDe();
    renderRail(dsThang);
    renderKPI(dsThang);
    renderBreakdowns(dsThang);
    renderTable();
  }
```

### Mục 3 — Thẻ ① Đã nạp tiền mặt
```html
            <div class="kpi__label">Đã nạp tiền mặt</div>
...
          <div class="kpi__meta" id="kpi-topup-sub">Số thu chi theo tháng: 0 ₫</div>
```
```js
    $('#kpi-topup-sub').textContent = 'Số thu chi theo tháng: ' + tien(fund);
```

### Mục 4 — Thẻ ③ Chi tiêu tiền mặt
```html
            <div class="kpi__label">Chi tiêu tiền mặt</div>
```
(Số tiền vẫn là tổng chi trong tháng, id đổi thành `kpi-cash-spent` / `kpi-cash-spent-meta`.)

### Mục 5 — Thẻ ② Ngân sách tiền mặt còn lại
```html
            <div class="kpi__label">Ngân sách tiền mặt còn lại</div>
```
(Số tiền và cách tính giữ nguyên: ngân sách Nguồn tiền − tổng chi tiêu.)

### Mục 6 — Thêm 3 thẻ KPI nối tiếp bên phải
`templates/quanlychitieu.html`:
```html
      <!-- 6 thẻ KPI: Đã nạp tiền mặt → Chi tiêu tiền mặt → Ngân sách tiền mặt còn lại
           → Chi tiêu từ tài khoản ngân hàng → Chi tiêu từ thẻ tín dụng → Tổng chi tiêu -->
      <section class="kpi-grid kpi-grid--6">
        ...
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

`static/expense.css`: bỏ khối `.kpi-grid--3` (đã dùng `.kpi-grid--6` của `ledger.css`), thêm cho phép nhãn / dòng phụ xuống dòng:

```css
/* --- KPI --- */
/* 6 thẻ KPI (bố cục 6→3→2→1 cột dùng .kpi-grid.kpi-grid--6 của ledger.css) */
.kpi__label { white-space: normal; overflow: visible; text-overflow: clip; line-height: 1.25; }
.kpi__meta { white-space: normal; overflow: visible; text-overflow: clip; }
.kpi__meta .pill { margin-top: 2px; }
.pill--danger { background: var(--error-container); color: var(--on-error-container); }
```

`static/expense.js`:
```js
  function renderKPI(dsThang) {
    var spent = 0, topup = 0, transfer = 0, soChi = 0;
    var bank = 0, soBank = 0, credit = 0, soCredit = 0;
    dsThang.forEach(function (r) {
      var a = so(r.amount);
      if (r.record_type === 'expense') {
        spent += a; soChi++;
        if (r.payment_source === 'Tài khoản ngân hàng') { bank += a; soBank++; }
        else if (r.payment_source === 'Thẻ tín dụng') { credit += a; soCredit++; }
      }
      else if (r.record_type === 'income') topup += a;
      else if (r.record_type === 'transfer_invest') transfer += a;
    });

    var budget = so(state.nganSachChiTieu);
    var remaining = budget - tongChiTieu();

    $('#kpi-cash-spent').textContent = tien(spent);
    $('#kpi-cash-spent-meta').textContent = soChi ? soChi + ' khoản chi trong kỳ' : 'Chưa có khoản chi';

    $('#kpi-bank-spent').textContent = tien(bank);
    $('#kpi-bank-meta').textContent = soBank ? soBank + ' khoản chi' : 'Chưa có khoản chi';

    $('#kpi-card-spent').textContent = tien(credit);
    $('#kpi-card-meta').textContent = soCredit ? soCredit + ' khoản chi' : 'Chưa có khoản chi';

    $('#kpi-total-spent').textContent = tien(spent);
    $('#kpi-spent-meta').textContent = soChi ? soChi + ' khoản chi trong kỳ' : 'Chưa có khoản chi';
    ...
  }
```

### Mục 7 — Nguồn tiền của khoản nạp đồng bộ từ Nguồn tiền
`cash.py` / `chitieu.py`:
```python
            "payment_source": "Ví tiền mặt",
```
DB: cập nhật `expense_transactions.payment_source` từ `'Tiền rút từ đầu tư'` → `'Ví tiền mặt'` (bản ghi `Rút tiền cho Chi tiêu`, 1.000.000 ₫).

### Mục 8 — Tiêu đề cột
```html
                <th>Nhóm</th>
```

### Cache-busting
```html
?v=202612212213
...
?embed=1&v=202612212213
```

## 3. Thay đổi chi tiết

| Mục | Trước | Sau |
|---|---|---|
| 1 | `Quản lý chi tiêu` | `QUẢN LÝ CHI TIÊU` |
| 2 | Phụ đề tĩnh `Sổ thu chi gia đình, theo dõi ngân sách chi tiêu từ Nguồn tiền và đồng bộ với sổ đầu tư.` | `Số thu chi theo tháng 12/2026` (tự đổi theo tháng chọn; `all` → `Số thu chi theo tất cả các tháng`) |
| 3 | `Đã nạp tháng chọn` + `Số dư quỹ: …` | `Đã nạp tiền mặt` + `Số thu chi theo tháng: …` |
| 4 | `Chi tiêu tháng chọn` | `Chi tiêu tiền mặt` (số tiền vẫn là tổng chi trong tháng) |
| 5 | `Ngân sách còn lại` | `Ngân sách tiền mặt còn lại` (cách tính giữ nguyên) |
| 6 | 3 thẻ (`kpi-grid--3`) | 6 thẻ (`kpi-grid--6`): thêm `Chi tiêu từ tài khoản ngân hàng`, `Chi tiêu từ thẻ tín dụng`, `Tổng chi tiêu` |
| 7 | `payment_source = Tiền rút từ đầu tư` | `payment_source = Ví tiền mặt` (code + DB) |
| 8 | Cột `Nhóm chi` | Cột `Nhóm` |
| Cache | `?v=202612212202` | `?v=202612212213` |

## 4. Kiểm chứng

- `node --check static/expense.js` — không lỗi.
- `.\WPy64-3.13.12.0\python\python.exe -m unittest discover -s tests` — 28/28 test đạt.
- Render thử `/sodautu/chi-tieu/?embed=1` (Flask test client): HTTP 200, `<h1>QUẢN LÝ CHI TIÊU</h1>`, `#page-sub`, `kpi-grid--6`, đủ 6 thẻ (`kpi-total-topup`, `kpi-cash-spent`, `kpi-budget-remaining`, `kpi-bank-spent`, `kpi-card-spent`, `kpi-total-spent`), tiêu đề cột `Nhóm`, `#page-sub`.
- `/api/data`: bản ghi thu nhập đồng bộ trả `payment_source = "Ví tiền mặt"`; ngân sách 1.000.000 ₫.
- Số hiển thị với dữ liệu tháng 12/2026: Đã nạp tiền mặt 1.000.000 ₫ · Số thu chi theo tháng 783.700 ₫ · Chi tiêu tiền mặt 216.300 ₫ · Ngân sách tiền mặt còn lại 783.700 ₫ · Chi tiêu từ TK ngân hàng 216.300 ₫ · Chi tiêu từ thẻ tín dụng 0 ₫ · Tổng chi tiêu 216.300 ₫.

## 5. Ghi chú / việc còn lại

- `expense_reference_data` vẫn còn lựa chọn nguồn tiền `Tiền rút từ đầu tư` trong danh sách chọn tay.
- `docs/3.quanlychitieu.md` đã cập nhật theo kết quả cuối cùng.
