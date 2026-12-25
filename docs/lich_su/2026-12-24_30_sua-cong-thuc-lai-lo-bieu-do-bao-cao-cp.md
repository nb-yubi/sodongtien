# Sửa công thức lời/lỗ và biểu đồ báo cáo lời lỗ cổ phiếu theo hướng đã đề xuất

- **Thời gian:** 2026-12-24 21:36
- **Loại:** Sửa lỗi / Điều chỉnh logic
- **Tệp liên quan:** `static/pnl-report.js`, `templates/baocaoloilocophieu.html`, `docs/2.baocaoloilocophieu.md`
- **Trạng thái:** Hoàn tất

## Yêu cầu (nguyên văn)

> sửa theo ý bạn là đc

(Đồng ý với đề xuất tại `docs/lich_su/2026-12-24_29_kiem-tra-bieu-do-chi-so-hieu-suat-bao-cao-cp.md`.)

## 1. Nội dung hiện tại (trước khi sửa)

- `tinhMa` tính `realized`/`target` chỉ khi có `ref_price > 0`; `netPnl = closed ? realized : realized + target`. Cả 8 lệnh trong DB đều `ref_price = null` nên mọi mã ra `netPnl = 0`, biểu đồ toàn `0 ₫`, tỷ lệ thắng `0%`.
- `thongKeCoPhieu` (bảng KPI) duyệt lại lệnh và trả `null` cho `Lãi/Lỗ đã chốt` / `Tổng lãi/lỗ` khi thiếu `ref_price`.
- `renderHighlights` dùng `reduce` không có giá trị khởi tạo, nên khi mọi mã bằng 0 thì chọn cùng một mã (TCB) cho cả hai thẻ.

`static/pnl-report.js` — `tinhMa` (trước):

```js
  function tinhMa(ma, list) {
    var buyQty = 0, sellQty = 0, buyCost = 0, fees = 0, sellFees = 0;
    var realized = 0, target = 0;
    var buyVal = 0, sellVal = 0, sellRef = 0;
    var lastTarget = 0, lastTargetDate = '';
    var txMua = 0, txBan = 0;

    list.forEach(function (r) {
      var qty = so(r.quantity), price = so(r.unit_price), phi = so(r.fee_amount), ref = so(r.ref_price);
      fees += phi;

      if (r.action === 'Mua') {
        txMua++;
        buyQty += qty;
        buyVal += qty * price;
        buyCost += so(r.total_amount);
        if (ref > 0 && String(r.tx_date || '') >= lastTargetDate) {
          lastTarget = ref;
          lastTargetDate = String(r.tx_date || '');
        }
      } else if (r.action === 'Bán') {
        txBan++;
        sellQty += qty;
        sellVal += qty * price;
        sellFees += phi;
        if (ref > 0) {
          realized += (price - ref) * qty - phi;
          if (!sellRef) sellRef = ref;
        }
      } else if (r.action === 'Nhận lãi' || r.action === 'Cổ tức') {
        // Cổ tức bằng cổ phiếu: quantity > 0, không có tiền -> tăng số lượng nắm giữ.
        if (r.action === 'Cổ tức' && qty > 0 && so(r.total_amount) === 0) {
          buyQty += qty;
        } else {
          realized += so(r.total_amount);
        }
      }
    });

    /* Kỳ vọng của các lệnh mua có giá bán mục tiêu */
    list.forEach(function (r) {
      if (r.action === 'Mua' && so(r.ref_price) > 0) {
        target += (so(r.ref_price) - so(r.unit_price)) * so(r.quantity) - so(r.fee_amount);
      }
    });

    var closed = sellQty > 0 && buyQty <= sellQty;
    var avgBuyPrice = buyQty > 0 ? Math.round(buyVal / buyQty) : sellRef;
    var avgSellPrice = sellQty > 0 ? Math.round(sellVal / sellQty) : 0;
    var refOrSellPrice = avgSellPrice > 0 ? avgSellPrice : (closed ? sellRef : lastTarget);

    var netPnl = closed ? realized : realized + target;
    var holdingQty = Math.max(0, buyQty - sellQty);

    return {
      ticker: ma,
      list: list,
      txCount: txMua + txBan,
      txMua: txMua,
      txBan: txBan,
      buyQty: buyQty,
      sellQty: sellQty,
      holdingQty: holdingQty,
      buyCost: buyCost,
      fees: fees,
      sellFees: sellFees,
      realized: realized,
      target: target,
      avgBuyPrice: avgBuyPrice,
      avgSellPrice: avgSellPrice,
      refOrSellPrice: refOrSellPrice,
      netPnl: netPnl,
      status: closed ? 'closed' : 'open',
      roiPct: buyCost > 0 ? (netPnl / buyCost) * 100 : 0
    };
  }
```

`static/pnl-report.js` — `thongKeCoPhieu` (trước):

```js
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
```

`static/pnl-report.js` — `renderKPI` dòng meta đã chốt (trước):

```js
    $('#kpi-realized-meta').textContent = cp.laiLoDaChot === null
      ? 'Thiếu giá vốn của lệnh bán' : 'Σ (tiền bán − giá vốn − phí)';
```

`static/pnl-report.js` — `renderHighlights` (trước):

```js
    var best = ds.reduce(function (a, b) { return b.netPnl > a.netPnl ? b : a; });
    var worst = ds.reduce(function (a, b) { return b.netPnl < a.netPnl ? b : a; });

    $('#highlight-best-ticker').textContent = best.ticker;
    $('#highlight-best-val').textContent = dauTien(best.netPnl) + ' ₫';
    $('#highlight-worst-ticker').textContent = worst.ticker;
    $('#highlight-worst-val').textContent = dauTien(worst.netPnl) + ' ₫';
```

`static/pnl-report.js` — dòng phụ cột Lời/Lỗ ròng (trước):

```js
    html += '<td class="ta-r cell-num ' + (lai > 0 ? 'pos' : lai < 0 ? 'neg' : 'muted') + '"><b>' +
      dauTien(lai) + ' ₫</b><span class="sub">' + (p.status === 'open' ? 'gồm kỳ vọng' : 'đã chốt') + '</span></td>';
```

`templates/baocaoloilocophieu.html` (trước): `?v=202612242122` cho CSS/JS.

## 2. Nội dung sau khi sửa

### 2.1. `tinhMa` — bổ sung mô phỏng vốn còn giữ và lãi đã chốt theo dòng tiền

`static/pnl-report.js` (sau):

```js
  function tinhMa(ma, list) {
    var buyQty = 0, sellQty = 0, buyCost = 0, fees = 0, sellFees = 0;
    var realizedRef = 0, target = 0;
    var buyVal = 0, sellVal = 0, sellRef = 0;
    var lastTarget = 0, lastTargetDate = '';
    var txMua = 0, txBan = 0;

    list.forEach(function (r) {
      var qty = so(r.quantity), price = so(r.unit_price), phi = so(r.fee_amount), ref = so(r.ref_price);
      fees += phi;

      if (r.action === 'Mua') {
        txMua++;
        buyQty += qty;
        buyVal += qty * price;
        buyCost += so(r.total_amount);
        if (ref > 0 && String(r.tx_date || '') >= lastTargetDate) {
          lastTarget = ref;
          lastTargetDate = String(r.tx_date || '');
        }
      } else if (r.action === 'Bán') {
        txBan++;
        sellQty += qty;
        sellVal += qty * price;
        sellFees += phi;
        if (ref > 0) {
          realizedRef += (price - ref) * qty - phi;
          if (!sellRef) sellRef = ref;
        }
      } else if (r.action === 'Nhận lãi' || r.action === 'Cổ tức') {
        // Cổ tức bằng cổ phiếu: quantity > 0, không có tiền -> tăng số lượng nắm giữ.
        if (r.action === 'Cổ tức' && qty > 0 && so(r.total_amount) === 0) {
          buyQty += qty;
        } else {
          realizedRef += so(r.total_amount);
        }
      }
    });

    /* Kỳ vọng của các lệnh mua có giá bán mục tiêu */
    list.forEach(function (r) {
      if (r.action === 'Mua' && so(r.ref_price) > 0) {
        target += (so(r.ref_price) - so(r.unit_price)) * so(r.quantity) - so(r.fee_amount);
      }
    });

    /* Mô phỏng tuần tự: vốn còn giữ (gồm phí mua) và lãi đã chốt theo dòng tiền thực
       khi thiếu ref_price (giá bán mục tiêu của lệnh Mua / giá vốn của lệnh Bán). */
    var holdingQty = 0, holdingCost = 0, realizedFallback = 0;
    var coTarget = false, coLenhBan = false, thieuRefBan = false;
    list.map(function (r, thuTu) { return { r: r, thuTu: thuTu }; })
      .sort(function (a, b) {
        return String(a.r.tx_date || '').localeCompare(String(b.r.tx_date || '')) || a.thuTu - b.thuTu;
      })
      .forEach(function (x) {
        var r = x.r;
        var qty = so(r.quantity);
        if (r.action === 'Mua') {
          holdingQty += qty;
          holdingCost += so(r.total_amount);
          if (so(r.ref_price) > 0) coTarget = true;
        } else if ((r.action === 'Cổ tức' || r.action === 'Nhận lãi') &&
          qty > 0 && !so(r.total_amount)) {
          holdingQty += qty;
        } else if (r.action === 'Bán') {
          coLenhBan = true;
          if (qty > 0) {
            if (!(so(r.ref_price) > 0)) thieuRefBan = true;
            var tru = Math.min(qty, holdingQty);
            var vonBan = holdingQty > 0 ? (holdingCost / holdingQty) * tru : 0;
            holdingCost -= vonBan;
            holdingQty -= tru;
            realizedFallback += so(r.total_amount) - vonBan;
          }
        } else if (r.action === 'Cổ tức' || r.action === 'Nhận lãi') {
          realizedFallback += so(r.total_amount);
        }
      });

    var closed = sellQty > 0 && buyQty <= sellQty;
    var avgBuyPrice = buyQty > 0 ? Math.round(buyVal / buyQty) : sellRef;
    var avgSellPrice = sellQty > 0 ? Math.round(sellVal / sellQty) : 0;
    var refOrSellPrice = avgSellPrice > 0 ? avgSellPrice : (closed ? sellRef : lastTarget);

    var realized = (coLenhBan && thieuRefBan) ? realizedFallback : realizedRef;
    var theoKyVong = holdingQty > 0 && coTarget;
    var chuaChot = 0;
    if (holdingQty > 0) {
      if (coTarget) {
        chuaChot = target;
      } else {
        var gia = curPrice({ ticker: ma });
        if (gia === null) gia = avgBuyPrice;
        chuaChot = gia * holdingQty - holdingCost;
      }
    }
    var netPnl = realized + chuaChot;

    return {
      ticker: ma,
      list: list,
      txCount: txMua + txBan,
      txMua: txMua,
      txBan: txBan,
      buyQty: buyQty,
      sellQty: sellQty,
      holdingQty: holdingQty,
      holdingCost: holdingCost,
      buyCost: buyCost,
      fees: fees,
      sellFees: sellFees,
      realized: realized,
      target: target,
      avgBuyPrice: avgBuyPrice,
      avgSellPrice: avgSellPrice,
      refOrSellPrice: refOrSellPrice,
      netPnl: netPnl,
      status: closed ? 'closed' : 'open',
      roiPct: buyCost > 0 ? (netPnl / buyCost) * 100 : 0,
      theoKyVong: theoKyVong
    };
  }
```

### 2.2. `thongKeCoPhieu` dùng kết quả `tinhMa`

`static/pnl-report.js` (sau):

```js
  /* Thống kê giống kênh Cổ phiếu (ledger.js — thongKeCoPhieu), dùng kết quả
     đã tính ở tinhMa: vốn còn giữ gồm phí mua, lãi đã chốt theo dòng tiền
     thực khi thiếu ref_price, phần chưa chốt theo giá hiện tại (hoặc target). */
  function thongKeCoPhieu(ds) {
    var laiLoDaChot = 0;
    var tongVonDauTu = 0;
    var tongGiaTriThiTruong = 0;
    var thieuGiaThiTruong = false;

    ds.forEach(function (p) {
      laiLoDaChot += p.realized || 0;
      if (!(p.holdingQty > 0)) return;

      tongVonDauTu += p.holdingCost || 0;

      var gia = curPrice(p);
      if (gia === null || gia <= 0) {
        thieuGiaThiTruong = true;
      } else {
        tongGiaTriThiTruong += gia * p.holdingQty;
      }
    });

    var vonDauTu = Math.round(tongVonDauTu);
    var giaTriThiTruong = thieuGiaThiTruong ? null : Math.round(tongGiaTriThiTruong);
    var laiLoChuaChot = giaTriThiTruong === null ? null : giaTriThiTruong - vonDauTu;
    var laiLoDaChotValue = Math.round(laiLoDaChot);

    return {
      vonDauTu: vonDauTu,
      giaTriThiTruong: giaTriThiTruong,
      laiLoChuaChot: laiLoChuaChot,
      phanTramChuaChot: laiLoChuaChot === null || vonDauTu <= 0
        ? null : (laiLoChuaChot / vonDauTu) * 100,
      laiLoDaChot: laiLoDaChotValue,
      tongLaiLo: laiLoChuaChot === null ? null : laiLoChuaChot + laiLoDaChotValue
    };
  }
```

`static/pnl-report.js` — meta `Lãi/Lỗ đã chốt` (sau):

```js
    $('#kpi-realized-meta').textContent = 'Σ (tiền bán − giá vốn − phí)';
    $('#kpi-total-pnl-meta').textContent = cp.tongLaiLo === null
      ? 'Chưa đủ dữ liệu để tính tổng lãi/lỗ' : 'Chưa chốt + Đã chốt';
```

### 2.3. Chỉ số hiệu suất, dòng phụ bảng và cache-bust

`static/pnl-report.js` — `renderHighlights` (sau):

```js
    var best = ds.filter(function (p) { return p.netPnl > 0; })
      .reduce(function (a, b) { return (a === null || b.netPnl > a.netPnl) ? b : a; }, null);
    var worst = ds.filter(function (p) { return p.netPnl < 0; })
      .reduce(function (a, b) { return (a === null || b.netPnl < a.netPnl) ? b : a; }, null);

    $('#highlight-best-ticker').textContent = best ? best.ticker : '—';
    $('#highlight-best-val').textContent = best ? dauTien(best.netPnl) + ' ₫' : '—';
    $('#highlight-worst-ticker').textContent = worst ? worst.ticker : '—';
    $('#highlight-worst-val').textContent = worst ? dauTien(worst.netPnl) + ' ₫' : '—';
```

`static/pnl-report.js` — dòng phụ cột Lời/Lỗ ròng (sau):

```js
    html += '<td class="ta-r cell-num ' + (lai > 0 ? 'pos' : lai < 0 ? 'neg' : 'muted') + '"><b>' +
      dauTien(lai) + ' ₫</b><span class="sub">' +
      (p.status === 'open' ? (p.theoKyVong ? 'gồm kỳ vọng' : 'theo giá hiện tại') : 'đã chốt') + '</span></td>';
```

`templates/baocaoloilocophieu.html` (sau):

```html
<link rel="stylesheet" href="{{ url_for('static', filename='pnl-report.css') }}?v=202612242136">
<script src="{{ url_for('static', filename='pnl-report.js') }}?v=202612242136"></script>
```

`docs/2.baocaoloilocophieu.md`: cập nhật bảng KPI, quy tắc `holdingCost`/`holdingQty`/`realized`/`chuaChot`/`netPnl` và quy tắc thẻ hiệu suất (`—` khi không có mã lãi / lỗ).

## 3. Kết quả kiểm chứng với dữ liệu DB hiện tại

- `node --check static/pnl-report.js` → JS OK.
- Chạy thử trực tiếp logic `pnl-report.js` với 8 lệnh cổ phiếu và bảng giá hiện tại:

| Mã | Trạng thái | `realized` | `netPnl` |
|---|---|---:|---:|
| TCB | closed | +4.602.948 | +4.602.948 |
| VAB | closed | −2.400.188 | −2.400.188 |
| HCM | open | 0 | +25.705.938 |
| DPG | open | 0 | −20.710.100 |
| CTG | open | 0 | −7.172.755 |
| BSR | open | 0 | −5.641.196 |

- KPI: Tổng vốn đầu tư `321.797.213 ₫`, Giá trị thị trường `313.979.100 ₫`, Lãi/Lỗ chưa chốt `−7.818.113 ₫` (meta `-2,4%`), Lãi/Lỗ đã chốt `+2.202.760 ₫`, Tổng lãi/lỗ `−5.615.353 ₫`, Tiền mặt `0 ₫`.
- Chỉ số hiệu suất: Mã hiệu quả nhất `HCM +25.705.938 ₫`, Mã cần theo dõi / lỗ `DPG −20.710.100 ₫`, Tổng số giao dịch `8 (6 mua · 2 bán)`, Tỷ lệ mã thắng `33%`.
- Thử thiếu giá hiện tại: `Giá trị thị trường`, `Lãi/Lỗ chưa chốt`, `Tổng lãi/lỗ` đều `null` → hiển thị `—`.
- Thử trường hợp mọi mã `netPnl = 0`: hai thẻ hiệu suất đều `—` (không còn chọn trùng TCB).
