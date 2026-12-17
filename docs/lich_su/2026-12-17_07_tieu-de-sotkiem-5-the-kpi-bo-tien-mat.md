# Đổi tiêu đề trang, xóa phụ đề & dải tiền mặt, thay 4 thẻ KPI bằng 5 thẻ thống kê Tiết kiệm

- **Thời gian:** 2026-12-17 14:27
- **Loại:** Điều chỉnh UI
- **Tệp liên quan:** `templates/sodautu.html`, `static/ledger.css`, `static/ledger.js`
- **Trạng thái:** Hoàn tất

## Yêu cầu (nguyên văn)

> 1.Đổi tiêu đề trang thành **SỔ TIẾT KIỆM**
> 2.Xóa 2 chỗ bị gạch đỏ (phụ đề + dải tiền mặt)
> 3.Thay 4 thẻ KPI bằng 5 thẻ thống kê mới theo tên gợi ý đã chốt

Xác nhận qua hỏi đáp trước đó:
- Mục 2 = **cả 2**: phụ đề `Ghi chép giao dịch trên 5 kênh tài sản, tính theo giá thị trường.`
  **và** dải `cash-strip`.
- 5 thẻ chỉ tính **kênh Tiết kiệm** (không phải 5 kênh).
- `Tổng vốn đã gửi` = luỹ kế mọi lệnh `Gửi mới`; `Tổng vốn đang gửi` = vốn các sổ chưa tất toán.
- Đã tất toán = có giao dịch `Rút gốc` **hoặc** đã qua kỳ hạn không tái tục.
- Lãi chưa tất toán / lãi đã tất toán = lãi thực lãnh (`actual_interest`) theo từng nhóm sổ;
  tổng lãi thực lãnh = cộng cả hai.
- Tên 5 thẻ: `TỔNG VỐN ĐANG GỬI` · `TỔNG VỐN ĐÃ GỬI` · `LÃI CHƯA TẤT TOÁN` ·
  `LÃI ĐÃ TẤT TOÁN` · `TỔNG LÃI THỰC LÃNH`.

## 1. Nội dung hiện tại (trước khi sửa)

`templates/sodautu.html` — tiêu đề + phụ đề:

```html
      <div class="page-head">
        <div>
          <h1>Sổ đầu tư</h1>
          <p class="page-sub">Ghi chép giao dịch trên 5 kênh tài sản, tính theo giá thị trường.</p>
        </div>
```

`templates/sodautu.html` — 4 thẻ KPI (dòng 174–211):

```html
      <!-- 4 thẻ KPI -->
      <section class="kpi-grid">
        <article class="kpi kpi--primary">
          <div class="kpi__head">
            <div class="kpi__label">Tổng vốn ròng</div>
            <span class="kpi__icon" aria-hidden="true"><svg class="icon" viewBox="0 0 24 24"><use href="#i-wallet"></use></svg></span>
          </div>
          <div class="kpi__value" id="kpi-total">0 ₫</div>
          <div class="kpi__meta" id="kpi-total-meta">5 kênh tài sản</div>
        </article>
        <article class="kpi">
          <div class="kpi__head">
            <div class="kpi__label">Cổ phiếu &amp; Chứng chỉ quỹ</div>
            <span class="kpi__icon" aria-hidden="true"><svg class="icon" viewBox="0 0 24 24"><use href="#i-trending"></use></svg></span>
          </div>
          <div class="kpi__value" id="kpi-equity">0 ₫</div>
          <div class="kpi__meta" id="kpi-equity-meta">—</div>
        </article>
        <article class="kpi">
          <div class="kpi__head">
            <div class="kpi__label">Tiết kiệm &amp; Sinh lời</div>
            <span class="kpi__icon kpi__icon--pos" aria-hidden="true"><svg class="icon" viewBox="0 0 24 24"><use href="#i-bank"></use></svg></span>
          </div>
          <div class="kpi__value" id="kpi-fixed">0 ₫</div>
          <div class="kpi__meta" id="kpi-fixed-meta">—</div>
        </article>
        <article class="kpi">
          <div class="kpi__head">
            <div class="kpi__label">Lãi đã ghi nhận</div>
            <span class="kpi__icon kpi__icon--pos" aria-hidden="true"><svg class="icon" viewBox="0 0 24 24"><use href="#i-coins"></use></svg></span>
          </div>
          <div class="kpi__value kpi__value--pos" id="kpi-profit">0 ₫</div>
          <div class="kpi__meta-row">
            <span class="kpi__meta" id="kpi-profit-meta">Cổ tức, lãi suất &amp; chốt lời</span>
            <span class="pill pill--ok" id="kpi-profit-rate" hidden></span>
          </div>
        </article>
      </section>
```

`templates/sodautu.html` — dải tiền mặt (dòng 213–238):

```html
      <!-- Dải tiền mặt -->
      <section class="cash-strip">
        <div class="cash-strip__main">
          <span class="cash-strip__icon" aria-hidden="true"><svg class="icon" viewBox="0 0 24 24"><use href="#i-wallet"></use></svg></span>
          <div class="cash-strip__text">
            <div class="cash-strip__label">
              Tiền mặt còn giữ (chờ đầu tư)
              <span class="pill pill--warn" id="cash-status">Chưa giải ngân</span>
            </div>
            <div class="cash-strip__value" id="cash-balance">0 ₫</div>
          </div>
          <div class="cash-strip__actions">
            <button class="btn btn--ghost btn--sm" type="button" data-nap-tien>
              <svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><use href="#i-in"></use></svg>Nạp tiền
            </button>
            <button class="btn btn--ghost btn--sm" type="button" data-rut-tien>
              <svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><use href="#i-out"></use></svg>Rút tiền
            </button>
          </div>
        </div>
        <dl class="cash-stats">
          <div><dt>Tiền về</dt><dd class="mono" id="cash-inflow">0 ₫</dd></div>
          <div><dt>Đã tái đầu tư</dt><dd class="mono" id="cash-reinvested">0 ₫</dd></div>
          <div><dt>Đã rút ra ngoài</dt><dd class="mono" id="cash-withdrawn">0 ₫</dd></div>
        </dl>
      </section>
```

`static/ledger.css`:

```css
.kpi-grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 12px;
}
```

```css
.kpi__value {
  font-family: var(--font-display);
  font-size: 24px;
  ...
}
```

```css
@media (max-width: 1180px) {
  .kpi-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  ...
}
```

```css
/* --- Dải tiền mặt --- */
.cash-strip { display: flex; flex-wrap: wrap; align-items: center; gap: 24px; padding: 14px 16px; background: var(--surface-lowest); border: 1px solid var(--outline-variant); border-radius: var(--r); }
.cash-strip__main { ... }
.cash-strip__label { ... }
.cash-strip__value { ... }
.cash-strip__actions { ... }
.cash-stats { ... }
.cash-stats div / dt / dd { ... }
```
(và 2 chỗ trong `@media`: `.cash-stats { margin-left: 0; }` ở 1023px,
`.cash-strip` + `.cash-stats` ở 720px)

`static/ledger.js`:

```javascript
  function renderKPI(t) {
    $('#kpi-total').textContent = tien(t.total);
    $('#kpi-total-meta').textContent = 'Cổ phiếu · Tiết kiệm · Tiền mặt';

    $('#kpi-equity').textContent = tien(t.equity);
    var soCp = state.records.filter(function (r) { return r.category === 'Cổ phiếu'; }).length;
    var soCcq = state.records.filter(function (r) { return r.category === 'Chứng chỉ quỹ'; }).length;
    $('#kpi-equity-meta').textContent = soCp + ' lệnh CP · ' + soCcq + ' lệnh CCQ';

    $('#kpi-fixed').textContent = tien(t.fixed);
    var soTk = state.records.filter(function (r) { return r.category === 'Tiết kiệm'; }).length;
    var soTd = state.records.filter(function (r) { return r.category === 'Tự động sinh lời'; }).length;
    $('#kpi-fixed-meta').textContent = soTk + ' sổ TK · ' + soTd + ' ví sinh lời';

    $('#kpi-profit').textContent = tien(t.profit);
    $('#kpi-profit-meta').textContent = t.profit > 0 ? 'Đã chốt và ghi nhận' : 'Chưa có lãi ghi nhận';
  }

  function renderTienMat(t) {
    $('#cash-balance').textContent = tien(t.cashBalance);
    $('#cash-inflow').textContent = tien(t.cashIn);
    $('#cash-reinvested').textContent = tien(t.cashReinvest);
    $('#cash-withdrawn').textContent = tien(t.cashOut);
  }
```

```javascript
  function homNayISO() {
    var d = new Date();
    return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2);
  }
```

```javascript
    renderKPI(t);
    renderTienMat(t);
```

## 2. Nội dung sau khi sửa

`templates/sodautu.html` — tiêu đề, bỏ phụ đề:

```html
      <div class="page-head">
        <div>
          <h1>SỔ TIẾT KIỆM</h1>
        </div>
```

`templates/sodautu.html` — 5 thẻ KPI mới (thay nguyên khối 4 thẻ cũ):

```html
      <!-- 5 thẻ KPI (thống kê kênh Tiết kiệm) -->
      <section class="kpi-grid">
        <article class="kpi kpi--primary">
          <div class="kpi__head">
            <div class="kpi__label">Tổng vốn đang gửi</div>
            <span class="kpi__icon" aria-hidden="true"><svg class="icon" viewBox="0 0 24 24"><use href="#i-bank"></use></svg></span>
          </div>
          <div class="kpi__value" id="kpi-von-dang-gui">0 ₫</div>
          <div class="kpi__meta">Các sổ chưa tất toán</div>
        </article>
        <article class="kpi">
          <div class="kpi__head">
            <div class="kpi__label">Tổng vốn đã gửi</div>
            <span class="kpi__icon" aria-hidden="true"><svg class="icon" viewBox="0 0 24 24"><use href="#i-wallet"></use></svg></span>
          </div>
          <div class="kpi__value" id="kpi-von-da-gui">0 ₫</div>
          <div class="kpi__meta">Luỹ kế mọi lệnh Gửi mới</div>
        </article>
        <article class="kpi">
          <div class="kpi__head">
            <div class="kpi__label">Lãi chưa tất toán</div>
            <span class="kpi__icon kpi__icon--pos" aria-hidden="true"><svg class="icon" viewBox="0 0 24 24"><use href="#i-trending"></use></svg></span>
          </div>
          <div class="kpi__value kpi__value--pos" id="kpi-lai-chua-tat-toan">0 ₫</div>
          <div class="kpi__meta">Lãi của sổ đang gửi</div>
        </article>
        <article class="kpi">
          <div class="kpi__head">
            <div class="kpi__label">Lãi đã tất toán</div>
            <span class="kpi__icon kpi__icon--pos" aria-hidden="true"><svg class="icon" viewBox="0 0 24 24"><use href="#i-in"></use></svg></span>
          </div>
          <div class="kpi__value kpi__value--pos" id="kpi-lai-da-tat-toan">0 ₫</div>
          <div class="kpi__meta">Lãi của sổ đã tất toán</div>
        </article>
        <article class="kpi">
          <div class="kpi__head">
            <div class="kpi__label">Tổng lãi thực lãnh</div>
            <span class="kpi__icon kpi__icon--pos" aria-hidden="true"><svg class="icon" viewBox="0 0 24 24"><use href="#i-coins"></use></svg></span>
          </div>
          <div class="kpi__value kpi__value--pos" id="kpi-tong-lai-thuc-lanh">0 ₫</div>
          <div class="kpi__meta">Đã tất toán + chưa tất toán</div>
        </article>
      </section>
```

Dải tiền mặt: **xóa toàn bộ** khối `<section class="cash-stats">` (dòng 213–238 cũ).

`static/ledger.css` — 5 cột, giá KPI co theo bề rộng (tránh cắt số), responsive:

```css
.kpi-grid {
  display: grid;
  grid-template-columns: repeat(5, minmax(0, 1fr));
  gap: 12px;
}
```

```css
.kpi__value {
  font-family: var(--font-display);
  font-size: clamp(20px, 1.4vw, 24px);
  ...
}
```

```css
@media (max-width: 1180px) {
  .kpi-grid { grid-template-columns: repeat(3, minmax(0, 1fr)); }
  ...
}
```

```css
@media (max-width: 900px) {
  .kpi-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
}
```

720px giữ `grid-template-columns: 1fr` như cũ. Toàn bộ CSS `.cash-strip` / `.cash-stats`
(≈ 45 dòng) và 2 chỗ trong `@media` bị xóa.

`static/ledger.js` — helper cộng tháng (đặt ngay sau `homNayISO`):

```javascript
  /* Cộng số tháng vào ngày ISO (vd: 2026-07-23 + 6 tháng => 2027-01-23). */
  function ngayCongThang(iso, soThang) {
    var s = ngayISO(iso);
    if (!s) return '';
    var p = s.split('-');
    var nam = Number(p[0]);
    var thang = Number(p[1]) - 1 + (Number(soThang) || 0);
    var ngay = Number(p[2]);
    var ngayCuoi = new Date(nam, thang + 1, 0).getDate();
    var d = new Date(nam, thang, Math.min(ngay, ngayCuoi));
    return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2);
  }
```

`static/ledger.js` — hàm thống kê + `renderKPI` mới + `renderTienMat` có guard:

```javascript
  /* ------------------- Thống kê kênh Tiết kiệm (5 thẻ KPI) -------------------
     Một sổ được coi là ĐÃ TẤT TOÁN khi: giao dịch gần nhất của sổ là Rút gốc,
     hoặc đã qua ngày đáo hạn (ngày gửi + kỳ hạn) mà không tái tục.
     - Tổng vốn đã gửi : luỹ kế mọi lệnh Gửi mới.
     - Tổng vốn đang gửi: vốn của các sổ chưa tất toán.
     - Lãi chưa tất toán / lãi đã tất toán : lãi thực lãnh (actual_interest) theo
       từng nhóm sổ; tổng lãi thực lãnh = cộng cả hai. */
  function thongKeTietKiem() {
    var vonDangGui = 0, vonDaGui = 0, laiChua = 0, laiDa = 0;
    var nhom = {}, thuTu = 0;

    state.records.forEach(function (r) {
      if (r.category !== 'Tiết kiệm') return;
      var khoa = String(r.asset || r.institution_name || '(sổ chưa đặt tên)');
      var o = nhom[khoa];
      if (!o) { o = nhom[khoa] = { von: 0, lai: 0, suKien: [] }; }

      if (r.action === 'Gửi mới') {
        o.von += so(r.total_amount);
        vonDaGui += so(r.total_amount);
        o.suKien.push({ ngay: ngayISO(r.tx_date), ky: so(r.term_months) || 12, thuTu: thuTu++, rutGoc: false });
      } else if (r.action === 'Rút gốc') {
        o.suKien.push({ ngay: ngayISO(r.tx_date), thuTu: thuTu++, rutGoc: true });
      }
      o.lai += so(r.actual_interest);
    });

    var homNay = homNayISO();
    Object.keys(nhom).forEach(function (khoa) {
      var o = nhom[khoa];
      var suKien = o.suKien.slice().sort(function (a, b) {
        return String(a.ngay || '').localeCompare(String(b.ngay || '')) || a.thuTu - b.thuTu;
      });
      var cuoi = suKien[suKien.length - 1];
      var dangGui;
      if (!cuoi) dangGui = true;                       // chưa có lệnh gửi/rút -> chưa tất toán
      else if (cuoi.rutGoc) dangGui = false;           // đã rút gốc -> tất toán
      else {
        var dao = ngayCongThang(cuoi.ngay, cuoi.ky);
        dangGui = !dao || dao > homNay;                // chưa đáo hạn (hoặc không rõ ngày) -> đang gửi
      }
      if (dangGui) { vonDangGui += o.von; laiChua += o.lai; }
      else { laiDa += o.lai; }
    });

    return {
      vonDangGui: vonDangGui,
      vonDaGui: vonDaGui,
      laiChua: laiChua,
      laiDa: laiDa,
      tongLai: laiChua + laiDa
    };
  }

  /* Ghi giá trị vào thẻ KPI nếu thẻ còn tồn tại (template có thể chưa nạp lại). */
  function datThe(id, giaTri) {
    var el = document.getElementById(id);
    if (el) el.textContent = giaTri;
  }

  function renderKPI() {
    var tk = thongKeTietKiem();
    datThe('kpi-von-dang-gui', tien(tk.vonDangGui));
    datThe('kpi-von-da-gui', tien(tk.vonDaGui));
    datThe('kpi-lai-chua-tat-toan', tien(tk.laiChua));
    datThe('kpi-lai-da-tat-toan', tien(tk.laiDa));
    datThe('kpi-tong-lai-thuc-lanh', tien(tk.tongLai));
  }

  function renderTienMat(t) {
    // Dải tiền mặt đã gỡ khỏi trang — chỉ ghi khi các thẻ này còn tồn tại.
    if (!document.getElementById('cash-balance')) return;
    $('#cash-balance').textContent = tien(t.cashBalance);
    $('#cash-inflow').textContent = tien(t.cashIn);
    $('#cash-reinvested').textContent = tien(t.cashReinvest);
    $('#cash-withdrawn').textContent = tien(t.cashOut);
  }
```

Gọi hàm (`renderTatCa`):

```javascript
    renderKPI();
    renderTienMat(t);
```

> `tinhToan()` giữ nguyên: `net['Tiền mặt']`, thanh phân bổ vốn và số dư tiền mặt
> (dùng cho trang khác) vẫn tính như cũ; chỉ phần hiển thị dải tiền mặt bị gỡ.

## 3. Thay đổi chi tiết

| Hạng mục | Trước | Sau |
|---|---|---|
| Tiêu đề trang | `Sổ đầu tư` | `SỔ TIẾT KIỆM` |
| Phụ đề dưới tiêu đề | `Ghi chép giao dịch trên 5 kênh tài sản…` | Xóa |
| Dải tiền mặt (6 ô + 2 nút Nạp/Rút tiền) | Có | Xóa hoàn toàn (HTML + CSS) |
| Số thẻ KPI | 4 (Tổng vốn ròng, Cổ phiếu & CCQ, Tiết kiệm & Sinh lời, Lãi đã ghi nhận) | 5 theo tên đã chốt |
| Cột `.kpi-grid` | `repeat(4,…)` | `repeat(5,…)` · ≤1180px `repeat(3,…)` · ≤900px `repeat(2,…)` · ≤720px `1fr` |
| Cỡ chữ `.kpi__value` | `24px` cố định | `clamp(20px, 1.4vw, 24px)` |
| Phạm vi số liệu KPI | Toàn bộ 5 kênh | Chỉ kênh `Tiết kiệm` |
| Nút Nạp tiền / Rút tiền nhanh | Trên dải tiền mặt | Bị gỡ theo dải (vẫn thêm được qua form `+ Thêm giao dịch`) |
| Nguồn dữ liệu KPI | `tinhToan()` | Hàm mới `thongKeTietKiem()` (nhóm theo `asset`) |

## 4. Kiểm chứng

- `node --check static/ledger.js` → syntax OK.
- **Restart server** (dừng PID 24996, chạy lại `app.py` bằng `WPy64-3.13.12.0`) vì
  `debug=False` → template chỉ nạp lại khi restart. Server lên lại, cổng 5000 OK.
- Kiểm thử trình duyệt thật (headless, cookie phiên QA tạm), trang `/sodautu`:

  | Hạng mục | Kết quả |
  |---|---|
  | `<h1>` | `SỔ TIẾT KIỆM` |
  | `.page-sub` | không còn (`null`) |
  | `.cash-strip` | 0 phần tử |
  | Thẻ KPI cũ (`kpi-total`, `kpi-equity`, `kpi-fixed`, `kpi-profit`) | 0 phần tử |
  | Số thẻ | 5, đủ 5 nhãn đúng thứ tự |
  | Tổng vốn đang gửi | **50.000.000 ₫** |
  | Tổng vốn đã gửi | **50.000.000 ₫** |
  | Lãi chưa tất toán | **123 ₫** |
  | Lãi đã tất toán | **0 ₫** |
  | Tổng lãi thực lãnh | **123 ₫** |
  | Bố cục 5 cột | 188,8px × 5 (cửa sổ 1280), không tràn ngang (`scrollWidth` = `clientWidth`) |
  | Số dòng bảng / chân bảng | 8 dòng · `Tổng −199.322.972 \| +193.137.232` (giữ nguyên entry 58) |
  | Console lỗi / Request lỗi | 0 / 0 |

- Ảnh: [anh/2026-12-17_07_sotkiem-5-the-kpi.png](anh/2026-12-17_07_sotkiem-5-the-kpi.png)

## 5. Ghi chú / việc còn lại

- Server đã restart nên **template mới đã có hiệu lực**; vẫn nên **Ctrl+F5** một lần để
  trình duyệt nạp lại `ledger.js`/`ledger.css` mới (server `debug=False` bị cache).
- Số liệu 5 thẻ tính trên **toàn bộ** giao dịch kênh Tiết kiệm, không theo bộ lọc ngày
  hay ô tìm kiếm phía dưới (khác với 3 tổng ở chân bảng — tổng đó theo dòng đang hiển thị).
- Sổ NCB001: kỳ hạn 6 tháng từ 2026/07/23 → đáo hạn 2027/01/23, chưa có `Rút gốc`
  nên đang tính là **đang gửi**. Sau ngày đáo hạn (hoặc khi nhập `Rút gốc`), vốn sẽ tự
  chuyển từ "đang gửi" sang "đã tất toán" (khi đó `Tổng vốn đang gửi` = 0).
- Lấy lãi thực lãnh từ cột `actual_interest`; nếu chưa chạy `db/them_cot_actual_interest.sql`
  thì cả 2 thẻ lãi hiển thị `0 ₫` (JS tự chịu, không lỗi console).
