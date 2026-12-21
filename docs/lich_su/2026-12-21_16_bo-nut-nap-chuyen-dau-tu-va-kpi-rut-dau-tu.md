# Chi tiêu: bỏ nút Nạp tiền/Chuyển đầu tư và thẻ KPI Rút từ đầu tư sang, cân lại 3 thẻ KPI

- **Thời gian:** 2026-12-21 11:29
- **Loại:** Điều chỉnh UI
- **Tệp liên quan:** `templates/quanlychitieu.html`, `static/expense.js`, `static/expense.css`, `templates/sodautu.html`, `docs/3.quanlychitieu.md`
- **Trạng thái:** Hoàn tất

## Yêu cầu (nguyên văn)

> điều chỉnh và xóa chức năng như hình giúp tôi

(Ảnh: gạch đỏ nút `Nạp tiền`, nút `Chuyển đầu tư` và thẻ KPI `RÚT TỪ ĐẦU TƯ SANG`; đánh số 2, 3 trên hai thẻ KPI còn lại để cân lại hàng thẻ.)

## 1. Nội dung trước khi sửa

`templates/quanlychitieu.html` — còn 2 nút thao tác và 4 thẻ KPI:

```html
          <button class="btn btn--ghost" id="btn-open-topup" type="button">
            <svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><use href="#i-outbox"></use></svg>Nạp tiền
          </button>
          <button class="btn btn--ghost" id="btn-open-invest-transfer" type="button">
            <svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><use href="#i-invest"></use></svg>Chuyển đầu tư
          </button>
          <button class="btn btn--primary" id="btn-open-expense" type="button">
```

```html
      <!-- 4 thẻ KPI -->
      <section class="kpi-grid">
```

```html
        <article class="kpi">
          <div class="kpi__head">
            <div class="kpi__label">Rút từ đầu tư sang</div>
            <span class="kpi__icon" aria-hidden="true"><svg class="icon" viewBox="0 0 24 24"><use href="#i-trending"></use></svg></span>
          </div>
          <div class="kpi__value" id="kpi-withdrawn-invest">0 ₫</div>
          <div class="kpi__meta" id="kpi-withdrawn-sub">Từ sổ đầu tư</div>
        </article>
```

`static/expense.js` — còn xử lý 2 chế độ thêm nhanh và cập nhật thẻ KPI Rút từ đầu tư sang:

```javascript
    if (mode === 'topup') {
      macDinh.category = timDanhMucTheoLoai('income');
      $('#drawer-title').textContent = 'Nạp tiền vào quỹ';
    } else if (mode === 'transfer') {
      macDinh.category = timDanhMucTheoLoai('transfer_invest');
      $('#drawer-title').textContent = 'Chuyển tiền sang quỹ đầu tư';
    } else if (r) {
```

```javascript
    $('#btn-open-expense').addEventListener('click', function () { moDrawer('expense'); });
    $('#btn-open-topup').addEventListener('click', function () { moDrawer('topup'); });
    $('#btn-open-invest-transfer').addEventListener('click', function () { moDrawer('transfer'); });
```

```javascript
    var rut = state.withdrawals.filter(function (w) {
      return state.month === 'all' || String(w.tx_date || '').slice(0, 7).replace('-', '/') === state.month;
    });
    var tongRut = rut.reduce(function (s, w) { return s + so(w.amount); }, 0);
    $('#kpi-withdrawn-invest').textContent = tien(tongRut);
    $('#kpi-withdrawn-sub').textContent = rut.length ? rut.length + ' khoản từ sổ đầu tư' : 'Từ sổ đầu tư';

    var nh = $('#kpi-withdrawn-invest');
    nh.className = 'kpi__value ' + (tongRut > 0 ? 'kpi__value--pos' : '');
```

## 2. Nội dung sau khi sửa

- Bỏ nút **Nạp tiền** và **Chuyển đầu tư** ở đầu trang; chỉ còn **Về sổ giao dịch** và **Thêm khoản chi**.
- Bỏ thẻ KPI **Rút từ đầu tư sang**; còn 3 thẻ KPI và được cân lại thành 3 cột (2 cột ở màn hình vừa, 1 cột ở mobile).
- Bỏ 2 chế độ thêm nhanh tương ứng trong ngăn kéo; chỉ còn **Thêm khoản chi** và **Sửa giao dịch**. Dữ liệu cũ vẫn xem/sửa/xóa bình thường.

`templates/quanlychitieu.html`:

```html
          <button class="btn btn--primary" id="btn-open-expense" type="button">
            <svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><use href="#i-coins"></use></svg>Thêm khoản chi
          </button>
```

```html
      <!-- 3 thẻ KPI -->
      <section class="kpi-grid kpi-grid--3">
```

```html
        <article class="kpi">
          <div class="kpi__head">
            <div class="kpi__label">Đã nạp tháng chọn</div>
            <span class="kpi__icon kpi__icon--pos" aria-hidden="true"><svg class="icon" viewBox="0 0 24 24"><use href="#i-outbox"></use></svg></span>
          </div>
          <div class="kpi__value" id="kpi-total-topup">0 ₫</div>
          <div class="kpi__meta" id="kpi-topup-sub">Số dư quỹ: 0 ₫</div>
        </article>
      </section>
```

`static/expense.js`:

```javascript
    if (r) {
      $('#drawer-title').textContent = 'Sửa giao dịch';
    } else {
      $('#drawer-title').textContent = 'Thêm khoản chi';
    }
```

```javascript
    $('#btn-open-expense').addEventListener('click', function () { moDrawer('expense'); });
```

```javascript
    $('#kpi-total-topup').textContent = tien(topup);
    var fund = topup - spent - transfer;
    $('#kpi-topup-sub').textContent = 'Số dư quỹ: ' + tien(fund);
  }
```

`static/expense.css`:

```css
.kpi-grid--3 { grid-template-columns: repeat(3, minmax(0, 1fr)); }

@media (max-width: 1023px) {
  .kpi-grid--3 { grid-template-columns: repeat(2, minmax(0, 1fr)); }
}

@media (max-width: 720px) {
  .kpi-grid--3 { grid-template-columns: 1fr; }
}
```

`templates/quanlychitieu.html` — cache-busting:

```html
<link rel="stylesheet" href="{{ url_for('static', filename='expense.css') }}?v=202612211129">
...
<script src="{{ url_for('static', filename='expense.js') }}?v=202612211129"></script>
```

`templates/sodautu.html`:

```html
              data-src="{{ url_for('chitieu.trang_chu') }}?embed=1&v=202612211129"></iframe>
```

## 3. Kiểm chứng

- `node --check static/expense.js` — không lỗi.
- `.\\WPy64-3.13.12.0\\python\\python.exe -m unittest discover -s tests` — 26/26 test đạt.
- Cập nhật `docs/3.quanlychitieu.md`; khởi động lại `app.py`.
