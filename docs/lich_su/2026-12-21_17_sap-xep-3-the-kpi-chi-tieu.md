# Chi tiêu: sắp xếp lại 3 thẻ KPI theo thứ tự 1–2–3 trong ảnh, xác nhận đã bỏ 2 nút và thẻ Rút từ đầu tư sang

- **Thời gian:** 2026-12-21 20:24
- **Loại:** Điều chỉnh UI
- **Tệp liên quan:** `templates/quanlychitieu.html`, `templates/sodautu.html`, `docs/3.quanlychitieu.md`
- **Trạng thái:** Hoàn tất

## Yêu cầu (nguyên văn)

> menu chi tiêu đều chỉnh sắp xếp như giao diện và 2 chức năng như bị gạch trong hình

(Ảnh: gạch đỏ 2 nút `Nạp tiền`, `Chuyển đầu tư` và thẻ KPI `RÚT TỪ ĐẦU TƯ SANG`; đánh số **1** trên `ĐÃ NẠP THÁNG CHỌN`, **2** trên `CHI TIÊU THÁNG CHỌN`, **3** trên `NGÂN SÁCH CÒN LẠI`.)

## 1. Nội dung hiện tại (trước khi sửa)

`templates/quanlychitieu.html` — 3 thẻ KPI đã bỏ thẻ `Rút từ đầu tư sang` nhưng còn xếp theo thứ tự cũ:

```html
      <!-- 3 thẻ KPI -->
      <section class="kpi-grid kpi-grid--3">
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

`templates/quanlychitieu.html` (cache-busting cũ) và `templates/sodautu.html` (iframe nhúng):

```html
?v=202612211129
...
?embed=1&v=202612211129
```

`docs/3.quanlychitieu.md`:

```md
    2. **3 Thẻ KPI tổng quan**: Chi tiêu tháng chọn, Ngân sách còn lại (lấy từ Nguồn tiền, mục đích rút `Chi tiêu`, trừ tổng chi tiêu), Đã nạp tháng chọn (kèm Số dư quỹ). Không còn thẻ `Rút từ đầu tư sang`.
```

## 2. Nội dung sau khi sửa

`templates/quanlychitieu.html` — thứ tự mới: **1 Đã nạp tháng chọn → 2 Chi tiêu tháng chọn (giữ nền primary) → 3 Ngân sách còn lại**:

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

`templates/quanlychitieu.html` (cache-busting mới) và `templates/sodautu.html`:

```html
?v=202612212024
...
?embed=1&v=202612212024
```

`docs/3.quanlychitieu.md`:

```md
    2. **3 Thẻ KPI tổng quan** (theo thứ tự trái → phải): Đã nạp tháng chọn (kèm Số dư quỹ), Chi tiêu tháng chọn, Ngân sách còn lại (lấy từ Nguồn tiền, mục đích rút `Chi tiêu`, trừ tổng chi tiêu). Không còn thẻ `Rút từ đầu tư sang`.
```

## 3. Thay đổi chi tiết

| Hạng mục | Trước | Sau |
|---|---|---|
| Thứ tự 3 thẻ KPI | Chi tiêu tháng chọn → Ngân sách còn lại → Đã nạp tháng chọn | Đã nạp tháng chọn → Chi tiêu tháng chọn → Ngân sách còn lại |
| Nút `Nạp tiền`, `Chuyển đầu tư` | Đã bỏ ở lần sửa trước (`2026-12-21_16`), xác nhận không còn trong template/JS | Giữ nguyên không có |
| Thẻ `Rút từ đầu tư sang` | Đã bỏ ở lần sửa trước, xác nhận không còn trong template/JS | Giữ nguyên không có |
| Cache-busting CSS/JS & iframe nhúng | `?v=202612211129` | `?v=202612212024` |

## 4. Kiểm chứng

- `node --check static/expense.js` — không lỗi.
- `.\WPy64-3.13.12.0\python\python.exe -m unittest discover -s tests` — 26/26 test đạt.
- Rà soát `templates/*.html`, `static/*.js`: không còn `btn-open-topup`, `btn-open-invest-transfer`, `kpi-withdrawn-invest`.

## 5. Ghi chú / việc còn lại

- Nếu trình duyệt vẫn hiển thị thứ tự cũ, cần tải lại trang (Ctrl+F5) và khởi động lại `app.py` để nạp template/iframe với `?v=202612212024` mới.
