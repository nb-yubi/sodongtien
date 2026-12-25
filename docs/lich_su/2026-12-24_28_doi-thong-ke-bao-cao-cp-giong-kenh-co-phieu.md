# Đổi phần thống kê báo cáo lời lỗ cổ phiếu giống kênh Cổ phiếu

- **Thời gian:** 2026-12-24 21:22
- **Loại:** Điều chỉnh UI
- **Tệp liên quan:** `templates/baocaoloilocophieu.html`, `static/pnl-report.js`, `docs/2.baocaoloilocophieu.md`
- **Trạng thái:** Hoàn tất

## Yêu cầu (nguyên văn)

> phần thống kê của báo biểu cổ phiếu điều chỉnh như kênh cổ phiếu

## 1. Nội dung hiện tại (trước khi sửa)

Khu vực thống kê trên báo cáo gồm **4 thẻ KPI** (`Tổng vốn đã mua`, `Lãi / Lỗ đã chốt`, `Kỳ vọng đang nắm giữ`, `Tổng phí & thuế`), `<section class="kpi-grid">` dùng lưới 5 cột; số liệu lấy từ `buyCost`, `realized`, `target`, `fees` của `aggregateByTicker`.

`templates/baocaoloilocophieu.html` (trước):

```html
      <!-- 4 thẻ KPI -->
      <section class="kpi-grid">
        <article class="kpi kpi--primary">
          <div class="kpi__head">
            <div class="kpi__label">Tổng vốn đã mua</div>
            <span class="kpi__icon" aria-hidden="true"><svg class="icon" viewBox="0 0 24 24"><use href="#i-wallet"></use></svg></span>
          </div>
          <div class="kpi__value" id="kpi-buy-cost">0 ₫</div>
          <div class="kpi__meta" id="kpi-buy-cost-meta">Chưa có lệnh mua</div>
        </article>
        <article class="kpi">
          <div class="kpi__head">
            <div class="kpi__label">Lãi / Lỗ đã chốt</div>
            <span class="kpi__icon" aria-hidden="true"><svg class="icon" viewBox="0 0 24 24"><use href="#i-trending"></use></svg></span>
          </div>
          <div class="kpi__value" id="kpi-realized">0 ₫</div>
          <div class="kpi__meta" id="kpi-realized-meta">Cổ tức &amp; lệnh bán</div>
        </article>
        <article class="kpi">
          <div class="kpi__head">
            <div class="kpi__label">Kỳ vọng đang nắm giữ</div>
            <span class="kpi__icon" aria-hidden="true"><svg class="icon" viewBox="0 0 24 24"><use href="#i-target"></use></svg></span>
          </div>
          <div class="kpi__value" id="kpi-target">0 ₫</div>
          <div class="kpi__meta" id="kpi-target-meta">Theo giá bán mục tiêu</div>
        </article>
        <article class="kpi">
          <div class="kpi__head">
            <div class="kpi__label">Tổng phí &amp; thuế</div>
            <span class="kpi__icon" aria-hidden="true"><svg class="icon" viewBox="0 0 24 24"><use href="#i-coins"></use></svg></span>
          </div>
          <div class="kpi__value" id="kpi-fees">0 ₫</div>
          <div class="kpi__meta" id="kpi-fees-meta">Toàn bộ lệnh cổ phiếu</div>
        </article>
      </section>
```

`templates/baocaoloilocophieu.html` — bộ icon chưa có `i-bank`, `i-in`; cache-bust:

```html
<link rel="stylesheet" href="{{ url_for('static', filename='pnl-report.css') }}?v=202612242113">
<script src="{{ url_for('static', filename='pnl-report.js') }}?v=202612242113"></script>
```

`static/pnl-report.js` (trước):

```js
  function renderKPI(ds) {
    var buy = 0, realized = 0, target = 0, fees = 0, thang = 0, mo = 0, dong = 0;

    ds.forEach(function (p) {
      buy += p.buyCost;
      realized += p.realized;
      fees += p.fees;
      if (p.status === 'open') { target += p.target; mo++; } else { dong++; }
      if (p.netPnl > 0) thang++;
    });

    $('#kpi-buy-cost').textContent = tien(buy);
    $('#kpi-buy-cost-meta').textContent = ds.length ? ds.length + ' mã · ' + mo + ' đang giữ' : 'Chưa có lệnh mua';

    var realEl = $('#kpi-realized');
    realEl.textContent = tien(realized);
    realEl.className = 'kpi__value ' + (realized > 0 ? 'kpi__value--pos' : realized < 0 ? 'neg' : '');
    $('#kpi-realized-meta').textContent = dong ? dong + ' mã đã chốt' : 'Cổ tức & lệnh bán';

    var targetEl = $('#kpi-target');
    targetEl.textContent = tien(target);
    targetEl.className = 'kpi__value ' + (target > 0 ? 'kpi__value--pos' : target < 0 ? 'neg' : '');
    $('#kpi-target-meta').textContent = mo ? 'Trên ' + mo + ' mã đang nắm giữ' : 'Chưa có giá bán mục tiêu';

    $('#kpi-fees').textContent = tien(fees);
    $('#kpi-fees-meta').textContent = ds.length ? 'Trung bình ' + tien(fees / ds.length) + '/mã' : 'Chưa có giao dịch';
  }
```

## 2. Nội dung sau khi sửa

Khu vực thống kê đổi thành **6 thẻ KPI** giống kênh Cổ phiếu (`static/ledger.js` — `renderKPI()` / `thongKeCoPhieu()`): `Tổng vốn đầu tư`, `Giá trị thị trường`, `Lãi/Lỗ chưa chốt`, `Lãi/Lỗ đã chốt`, `Tổng lãi/lỗ`, `Tiền mặt`; lưới 6 cột `.kpi-grid.kpi-grid--6`, cùng icon, tooltip tiêu đề thẻ, màu `pos`/`neg`, meta mặc định và trạng thái `—` khi thiếu dữ liệu.

`templates/baocaoloilocophieu.html` (sau):

```html
  <symbol id="i-bank" viewBox="0 0 24 24">
    <line x1="3" x2="21" y1="22" y2="22"/>
    <line x1="6" x2="6" y1="18" y2="11"/>
    <line x1="10" x2="10" y1="18" y2="11"/>
    <line x1="14" x2="14" y1="18" y2="11"/>
    <line x1="18" x2="18" y1="18" y2="11"/>
    <polygon points="12 2 20 7 4 7 12 2"/>
  </symbol>
  <symbol id="i-in" viewBox="0 0 24 24">
    <path d="M12 3v12"/><path d="m7 10 5 5 5-5"/><path d="M5 21h14"/>
  </symbol>
```

```html
      <!-- 6 thẻ KPI (giống kênh Cổ phiếu) -->
      <section class="kpi-grid kpi-grid--6" id="pnl-kpi-grid">
        <article class="kpi kpi--primary" data-pnl-kpi="1"
          title="Số tiền thực tế đã bỏ ra cho cổ phiếu đang giữ. Tính theo giá vốn bình quân gia quyền đã gồm phí mua, nhân số lượng còn giữ.">
          <div class="kpi__head">
            <div class="kpi__label">Tổng vốn đầu tư</div>
            <span class="kpi__icon" aria-hidden="true"><svg class="icon" viewBox="0 0 24 24"><use href="#i-bank"></use></svg></span>
          </div>
          <div class="kpi__value" id="kpi-invested-capital">0 ₫</div>
          <div class="kpi__meta" id="kpi-invested-capital-meta">Giá vốn BQ (gồm phí mua) × SL đang giữ</div>
        </article>
        <article class="kpi" data-pnl-kpi="2"
          title="Tổng giá trị thị trường hiện tại của các cổ phiếu đang nắm giữ.">
          <div class="kpi__head">
            <div class="kpi__label">Giá trị thị trường</div>
            <span class="kpi__icon" aria-hidden="true"><svg class="icon" viewBox="0 0 24 24"><use href="#i-wallet"></use></svg></span>
          </div>
          <div class="kpi__value" id="kpi-market-value">0 ₫</div>
          <div class="kpi__meta" id="kpi-market-value-meta">Giá hiện tại × SL đang giữ</div>
        </article>
        <article class="kpi" data-pnl-kpi="3"
          title="Lãi hoặc lỗ chưa chốt trên các cổ phiếu đang giữ: Giá trị thị trường trừ Tổng vốn đầu tư.">
          <div class="kpi__head">
            <div class="kpi__label">Lãi/Lỗ chưa chốt</div>
            <span class="kpi__icon kpi__icon--pos" aria-hidden="true"><svg class="icon" viewBox="0 0 24 24"><use href="#i-trending"></use></svg></span>
          </div>
          <div class="kpi__value kpi__value--pos" id="kpi-unrealized">0 ₫</div>
          <div class="kpi__meta" id="kpi-unrealized-meta">Giá trị thị trường − Tổng vốn đầu tư</div>
        </article>
        <article class="kpi" data-pnl-kpi="4"
          title="Lãi hoặc lỗ thực tế từ các lệnh bán, sau khi trừ giá vốn và phí giao dịch.">
          <div class="kpi__head">
            <div class="kpi__label">Lãi/Lỗ đã chốt</div>
            <span class="kpi__icon kpi__icon--pos" aria-hidden="true"><svg class="icon" viewBox="0 0 24 24"><use href="#i-in"></use></svg></span>
          </div>
          <div class="kpi__value kpi__value--pos" id="kpi-realized">0 ₫</div>
          <div class="kpi__meta" id="kpi-realized-meta">Σ (tiền bán − giá vốn − phí)</div>
        </article>
        <article class="kpi" data-pnl-kpi="5"
          title="Tổng lãi/lỗ toàn danh mục: Lãi/Lỗ chưa chốt cộng Lãi/Lỗ đã chốt.">
          <div class="kpi__head">
            <div class="kpi__label">Tổng lãi/lỗ</div>
            <span class="kpi__icon kpi__icon--pos" aria-hidden="true"><svg class="icon" viewBox="0 0 24 24"><use href="#i-coins"></use></svg></span>
          </div>
          <div class="kpi__value kpi__value--pos" id="kpi-total-pnl">0 ₫</div>
          <div class="kpi__meta" id="kpi-total-pnl-meta">Chưa chốt + Đã chốt</div>
        </article>
        <article class="kpi" data-pnl-kpi="6"
          title="Số tiền mặt riêng của kênh Cổ phiếu chưa đầu tư.">
          <div class="kpi__head">
            <div class="kpi__label">Tiền mặt</div>
            <span class="kpi__icon" aria-hidden="true"><svg class="icon" viewBox="0 0 24 24"><use href="#i-wallet"></use></svg></span>
          </div>
          <div class="kpi__value" id="kpi-cash">0 ₫</div>
          <div class="kpi__meta" id="kpi-cash-meta">Số tiền chưa đầu tư</div>
        </article>
      </section>
```

`templates/baocaoloilocophieu.html` — cache-bust:

```html
<link rel="stylesheet" href="{{ url_for('static', filename='pnl-report.css') }}?v=202612242122">
<script src="{{ url_for('static', filename='pnl-report.js') }}?v=202612242122"></script>
```

`static/pnl-report.js` (sau — thay `renderKPI` cũ bằng các hàm dưới, cùng công thức `thongKeCoPhieu` của `ledger.js`):

```js
  function tienLaiLo(n) {
    if (n === null) return '—';
    return (n > 0 ? '+' : n < 0 ? '−' : '') + tien(Math.abs(n));
  }

  /* Thống kê giống kênh Cổ phiếu (ledger.js — thongKeCoPhieu):
     - Vốn đầu tư / Giá trị thị trường chỉ tính phần còn nắm giữ.
     - Lãi/Lỗ đã chốt cần giá vốn (ref_price) của lệnh Bán; thiếu thì null. */
  function thongKeCoPhieu(ds) {
    var laiLoDaChot = 0;
    var thieuGiaVon = false;
    var tongVonDauTu = 0;
    var tongGiaTriThiTruong = 0;
    var thieuGiaThiTruong = false;

    ds.forEach(function (p) {
      var soLuongDangGiu = 0;
      var vonDangGiu = 0;
      var suKien = (p.list || []).map(function (r, thuTu) {
        return { record: r, thuTu: thuTu };
      });
      suKien.sort(function (a, b) {
        return String(a.record.tx_date || '').localeCompare(String(b.record.tx_date || '')) ||
          a.thuTu - b.thuTu;
      }).forEach(function (x) {
        var r = x.record;
        var soLuong = so(r.quantity);
        if (r.action === 'Mua') {
          soLuongDangGiu += soLuong;
          vonDangGiu += so(r.total_amount);
        } else if ((r.action === 'Cổ tức' || r.action === 'Nhận lãi') &&
          soLuong > 0 && !so(r.total_amount)) {
          soLuongDangGiu += soLuong;
        } else if (r.action === 'Bán') {
          if (soLuong > 0) {
            var giaVon = r.ref_price === null || r.ref_price === undefined || r.ref_price === ''
              ? null : so(r.ref_price);
            if (giaVon === null) {
              thieuGiaVon = true;
            } else {
              laiLoDaChot += (so(r.unit_price) - giaVon) * soLuong - so(r.fee_amount);
            }
            var soLuongTru = Math.min(soLuong, soLuongDangGiu);
            if (soLuongDangGiu > 0) {
              vonDangGiu -= (vonDangGiu / soLuongDangGiu) * soLuongTru;
            }
            soLuongDangGiu -= soLuongTru;
          }
        }
      });
      if (!soLuongDangGiu) return;

      tongVonDauTu += vonDangGiu;

      var gia = curPrice(p);
      if (gia === null || gia <= 0) {
        thieuGiaThiTruong = true;
      } else {
        tongGiaTriThiTruong += gia * soLuongDangGiu;
      }
    });

    var vonDauTu = Math.round(tongVonDauTu);
    var giaTriThiTruong = thieuGiaThiTruong ? null : Math.round(tongGiaTriThiTruong);
    var laiLoChuaChot = giaTriThiTruong === null ? null : giaTriThiTruong - vonDauTu;
    var laiLoDaChotValue = thieuGiaVon ? null : Math.round(laiLoDaChot);

    return {
      vonDauTu: vonDauTu,
      giaTriThiTruong: giaTriThiTruong,
      laiLoChuaChot: laiLoChuaChot,
      phanTramChuaChot: laiLoChuaChot === null || vonDauTu <= 0
        ? null : (laiLoChuaChot / vonDauTu) * 100,
      laiLoDaChot: laiLoDaChotValue,
      tongLaiLo: laiLoChuaChot === null || laiLoDaChotValue === null
        ? null : laiLoChuaChot + laiLoDaChotValue
    };
  }

  function datMauKPI(thongKe) {
    var cacThe = [
      ['kpi-unrealized', thongKe.laiLoChuaChot],
      ['kpi-realized', thongKe.laiLoDaChot],
      ['kpi-total-pnl', thongKe.tongLaiLo]
    ];
    cacThe.forEach(function (x) {
      var el = $('#' + x[0]);
      if (!el) return;
      el.className = 'kpi__value ' + (x[1] > 0 ? 'pos' : x[1] < 0 ? 'neg' : '');
    });
  }

  function renderKPI(ds) {
    var cp = thongKeCoPhieu(ds);

    $('#kpi-invested-capital').textContent = tien(cp.vonDauTu);
    $('#kpi-market-value').textContent = cp.giaTriThiTruong === null ? '—' : tien(cp.giaTriThiTruong);
    $('#kpi-unrealized').textContent = tienLaiLo(cp.laiLoChuaChot);
    $('#kpi-realized').textContent = tienLaiLo(cp.laiLoDaChot);
    $('#kpi-total-pnl').textContent = tienLaiLo(cp.tongLaiLo);

    var tienMat = state.meta && state.meta.channel_cash_balances
      ? so(state.meta.channel_cash_balances['Cổ phiếu'] || 0) : 0;
    $('#kpi-cash').textContent = tien(tienMat);

    $('#kpi-market-value-meta').textContent = cp.giaTriThiTruong === null
      ? 'Thiếu giá hiện tại của mã đang giữ' : 'Giá hiện tại × SL đang giữ';
    $('#kpi-unrealized-meta').textContent = cp.phanTramChuaChot === null
      ? 'Chưa đủ dữ liệu để tính tỷ lệ' : phanTram(cp.phanTramChuaChot);
    $('#kpi-realized-meta').textContent = cp.laiLoDaChot === null
      ? 'Thiếu giá vốn của lệnh bán' : 'Σ (tiền bán − giá vốn − phí)';
    $('#kpi-total-pnl-meta').textContent = cp.tongLaiLo === null
      ? 'Chưa đủ dữ liệu để tính tổng lãi/lỗ' : 'Chưa chốt + Đã chốt';

    datMauKPI(cp);
  }
```

## 3. Thay đổi chi tiết

| Hạng mục | Trước | Sau |
|---|---|---|
| Số thẻ KPI | 4 thẻ | 6 thẻ |
| Lưới | `.kpi-grid` (5 cột) | `.kpi-grid.kpi-grid--6` (6 cột) |
| Thẻ 1 | Tổng vốn đã mua | Tổng vốn đầu tư (vốn còn giữ, đã trừ phần đã bán) |
| Thẻ 2 | — | Giá trị thị trường (giá hiện tại × SL đang giữ) |
| Thẻ 3 | — | Lãi/Lỗ chưa chốt (GTTT − vốn đầu tư; meta `%`) |
| Thẻ 4 | Lãi/Lỗ đã chốt (cổ tức & lệnh bán) | Lãi/Lỗ đã chốt (Σ (tiền bán − giá vốn − phí), cần `ref_price`) |
| Thẻ 5 | Kỳ vọng đang nắm giữ | Tổng lãi/lỗ (chưa chốt + đã chốt) |
| Thẻ 6 | — | Tiền mặt (số dư kênh Cổ phiếu chưa đầu tư) |
| Tổng phí & thuế | Có thẻ riêng | Bỏ khỏi khu vực thống kê (vẫn có cột `Phí & Thuế` trong bảng) |

- Công thức kê khai giống `thongKeCoPhieu()` trong `static/ledger.js` (vốn đầu tư, giá trị thị trường, lãi/lỗ chưa chốt, lãi/lỗ đã chốt, tổng lãi/lỗ, tiền mặt).
- Cùng quy tắc hiển thị `—` và meta giống kênh Cổ phiếu khi thiếu giá hiện tại, thiếu giá vốn lệnh bán hoặc chưa đủ dữ liệu.
- Bộ icon bổ sung `i-bank`, `i-in`; màu `pos`/`neg` cho thẻ 3–5 cập nhật theo dấu giá trị.
- `docs/2.baocaoloilocophieu.md`: mục 1 (4 thẻ → 6 thẻ) và mục 2 (bảng KPI mới).

## 4. Kiểm chứng

- `node --check static/pnl-report.js` → JS OK.
- Đối chiếu template và JS: đủ 6 thẻ `kpi-invested-capital`, `kpi-market-value`, `kpi-unrealized`, `kpi-realized`, `kpi-total-pnl`, `kpi-cash` và 4 meta tương ứng; không còn tham chiếu `kpi-buy-cost`, `kpi-target`, `kpi-fees`.
- Cache-bust CSS/JS trong template đều `?v=202612242122`.

## 5. Ghi chú / việc còn lại

- Cần tải lại trang trên trình duyệt (Ctrl+F5) để kiểm tra trực quan.
- Số liệu thống kê vẫn tính trên tập mã đang xét (`theoTrangThai`) như trước nên khi lọc trạng thái/ngày/hành động, các thẻ KPI thay đổi theo bộ lọc.
- Với dữ liệu hiện tại (lệnh bán VAB có `ref_price = null`), thẻ `Lãi/Lỗ đã chốt` và `Tổng lãi/lỗ` hiển thị `—` kèm meta cảnh báo thiếu giá vốn, giống kênh Cổ phiếu.
