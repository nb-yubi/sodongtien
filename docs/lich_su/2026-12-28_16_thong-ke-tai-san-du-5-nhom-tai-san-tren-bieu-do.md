# Thống Kê Tài Sản — hiển thị đủ 5 nhóm tài sản (kể cả 0% và Tiền mặt) trên 2 biểu đồ

- **Thời gian:** 2026-12-28 20:57
- **Loại:** Điều chỉnh UI / logic thống kê
- **Tệp liên quan:** `static/thongketaisan.js`, `static/thongketaisan.css`, `templates/thongketaisan.html`
- **Trạng thái:** Hoàn tất

## Yêu cầu (nguyên văn)

> bạn hiển thị các thông tin như hình giúp tôi

(Ảnh chụp màn hình Thống Kê Tài Sản nhúng trong Sổ Đầu Tư: thanh trái có khối **PHÂN BỔ VỐN** gồm `Cổ phiếu 45,8%`, `Tiết kiệm 50,8%`, `Chứng chỉ quỹ 0%`, `Tự động sinh lời 0%`, `Tiền mặt 3,4%`; khoanh đỏ 3 dòng cuối `Chứng chỉ quỹ`, `Tự động sinh lời`, `Tiền mặt` kèm 2 mũi tên chỉ vào 2 thẻ biểu đồ `Cơ cấu tài sản` và `Lời/Lỗ theo từng tài sản` — ý là 2 biểu đồ cần hiển thị đủ các nhóm này như trong Phân bổ vốn.)

## 1. Nội dung hiện tại (trước khi sửa)

- Khối **Cơ cấu tài sản** (donut) chỉ hiện các phần có giá trị > 0 (`Tiền gửi` 55,1%, `Cổ phiếu` 44,9%); bỏ qua `Chứng chỉ quỹ`, `Tự động sinh lời`, `Tiền mặt` khi bằng 0. Tiền mặt lấy từ `meta.channel_cash_balances` (hiện 0 ₫) và tiền mặt kênh Cổ phiếu bị cộng gộp vào phần `Cổ phiếu`.
- Khối **Lời/Lỗ theo từng tài sản** (bar) chỉ vẽ các nhóm trong `ds` (`Tiền gửi` +22.833.373 ₫, `Cổ phiếu` −13.042.903 ₫); không có dòng cho `Chứng chỉ quỹ`, `Tự động sinh lời`, `Tiền mặt`.
- Nhóm tiết kiệm gộp đang mang nhãn `Tiền gửi`.

Trích đoạn `templates/thongketaisan.html` trước khi sửa:

```html
<link rel="stylesheet" href="{{ url_for('static', filename='thongketaisan.css') }}?v=202612281520">
...
<script src="{{ url_for('static', filename='thongketaisan.js') }}?v=202612281950"></script>
```

Trích đoạn `static/thongketaisan.js` trước khi sửa:

```js
  var KENH_DAU_TU = ['Cổ phiếu', 'Tiết kiệm', 'Chứng chỉ quỹ', 'Tự động sinh lời'];
  var MAU_KENH = {
    'Cổ phiếu': '#1b4965',
    'Tiết kiệm': '#0f766e',
    'Chứng chỉ quỹ': '#6d28d9',
    'Tự động sinh lời': '#b45309'
  };
```

```js
  var NHOM_GOP = {
    'Cổ phiếu': 'Cổ phiếu',
    'Tiết kiệm': 'Tiền gửi'
  };
```

```js
  function tienMatBonKenh() {
    var soDu = state.meta && state.meta.channel_cash_balances
      ? state.meta.channel_cash_balances : {};
    var tong = 0;
    KENH_DAU_TU.forEach(function (k) { tong += so(soDu[k] || 0); });
    return tong;
  }
```

```js
  var MAU_DONUT = ['#1b4965', '#0f766e', '#6d28d9', '#b45309', '#be123c', '#0369a1', '#4d7c0f', '#9333ea', '#c2410c', '#0e7490', '#475569', '#a16207'];

  function renderDonut(ds) {
    var hop = $('#tkt-donut');
    var map = {};
    var thieuGia = false;
    var soDuKenh = state.meta && state.meta.channel_cash_balances
      ? state.meta.channel_cash_balances : {};
    var cashCoPhieu = so(soDuKenh['Cổ phiếu'] || 0);
    ds.forEach(function (p) {
      var gt = p.giaTri;
      if (gt === null || gt === undefined) {
        if (p.category === 'Cổ phiếu' || p.category === 'Chứng chỉ quỹ') {
          thieuGia = true;
          gt = p.vonDauTu || 0;
        } else {
          return;
        }
      }
      if (!gt || gt <= 0) return;
      map[p.ticker] = (map[p.ticker] || 0) + gt;
    });

    /* Tiền mặt riêng của kênh Cổ phiếu được tính gộp vào phần Cổ phiếu. */
    if (cashCoPhieu > 0) map['Cổ phiếu'] = (map['Cổ phiếu'] || 0) + cashCoPhieu;

    var items = Object.keys(map).map(function (ma) {
      return { label: ma, value: map[ma], laTienMat: false };
    }).filter(function (it) { return it.value > 0; });

    var cash = tienMatBonKenh() - cashCoPhieu;
    if (cash > 0) items.push({ label: 'Tiền mặt', value: cash, laTienMat: true });

    items.sort(function (a, b) { return b.value - a.value || a.label.localeCompare(b.label); });

    var total = items.reduce(function (s, it) { return s + it.value; }, 0);
    if (!items.length || total <= 0) {
      hop.innerHTML = '<div class="chart__empty">Chưa có tài sản trong 4 kênh đầu tư để hiển thị.</div>';
      $('#tkt-donut-hint').textContent = 'Cơ cấu theo giá trị hiện tại';
      return;
    }

    items.forEach(function (it, i) {
      it.color = it.laTienMat ? '#8b9aa8' : MAU_DONUT[i % MAU_DONUT.length];
    });

    var R = 64;
    var C = 2 * Math.PI * R;
    var offset = 0;
    var segs = items.map(function (it) {
      var frac = it.value / total;
      var len = Math.max(0, frac * C);
      var dash = len.toFixed(2) + ' ' + (C - len).toFixed(2);
      var off = (-offset).toFixed(2);
      offset += len;
      return '<circle class="donut-svg__seg" cx="90" cy="90" r="' + R + '" fill="none" stroke="' + it.color +
        '" stroke-width="22" stroke-dasharray="' + dash + '" stroke-dashoffset="' + off +
        '" transform="rotate(-90 90 90)"><title>' + esc(it.label) + ': ' + esc(tien(it.value)) +
        ' (' + phanTram(frac * 100, false) + ')</title></circle>';
    }).join('');

    var legend = items.map(function (it) {
      var pct = new Intl.NumberFormat('vi-VN', { maximumFractionDigits: 1 }).format((it.value / total) * 100) + '%';
      return '<div class="donut-legend__row" title="' + esc(it.label) + ' · ' + esc(tien(it.value)) + '">' +
        '<span class="donut-legend__dot" style="background:' + it.color + '"></span>' +
        '<span class="donut-legend__name">' + esc(it.label) + '</span>' +
        '<span class="donut-legend__val">' + esc(tien(it.value)) + '</span>' +
        '<span class="donut-legend__pct">' + pct + '</span>' +
        '</div>';
    }).join('');

    hop.innerHTML =
      '<div class="donut-visual" title="Tổng tài sản: ' + esc(tien(total)) + '">' +
        '<svg class="donut-svg" viewBox="0 0 180 180" role="img" aria-label="Cơ cấu tài sản theo giá trị hiện tại">' +
          '<circle class="donut-svg__bg" cx="90" cy="90" r="' + R + '" fill="none" stroke-width="22"></circle>' +
          segs +
        '</svg>' +
        '<div class="donut-center">' +
          '<span class="donut-center__label">Tổng tài sản</span>' +
          '<b class="donut-center__value">' + esc(tienGon(total)) + '</b>' +
          '<span class="donut-center__sub">' + items.length + ' phần</span>' +
        '</div>' +
      '</div>' +
      '<div class="donut-legend">' + legend + '</div>';

    $('#tkt-donut-hint').textContent = items.length + ' phần · theo giá trị hiện tại' +
      (thieuGia ? ' · có mã thiếu giá, tạm tính theo giá vốn' : '');
  }

  function renderBarChart(ds) {
    var hop = $('#tkt-bar-chart');
    if (!ds.length) {
      hop.innerHTML = '<div class="chart__empty">Chưa có dữ liệu tài sản trong khoảng đã chọn.</div>';
      $('#tkt-bar-hint').textContent = 'Sắp xếp giảm dần theo lời / lỗ ròng';
      return;
    }

    var sapXepDS = ds.slice().sort(function (a, b) {
      return (b.netPnl - a.netPnl) || a.ticker.localeCompare(b.ticker) || b.dot - a.dot;
    });
    var maxAbs = sapXepDS.reduce(function (m, p) { return Math.max(m, Math.abs(p.netPnl)); }, 0) || 1;

    hop.innerHTML = sapXepDS.map(function (p) {
      var loai = p.netPnl > 0 ? 'pos' : p.netPnl < 0 ? 'neg' : 'zero';
      var w = p.netPnl === 0 ? 0 : Math.max(1.2, Math.round((Math.abs(p.netPnl) / maxAbs) * 500) / 10);
      return '<div class="tkt-bar-row">' +
        '<span class="tkt-bar-ticker" title="' + esc(nhanTaiSanDayDu(p)) + '">' + esc(nhanDot(p)) + '</span>' +
        '<span class="tkt-bar-track">' +
          (p.netPnl !== 0
            ? '<span class="tkt-bar-fill tkt-bar-fill--' + loai + '" style="width:' + w + '%"></span>'
            : '') +
        '</span>' +
        '<span class="tkt-bar-val ' + (loai === 'zero' ? 'muted' : loai) + '">' +
          dauTien(p.netPnl) + ' ₫</span>' +
        '</div>';
    }).join('');

    $('#tkt-bar-hint').textContent = ds.length + ' nhóm tài sản · giảm dần theo lời / lỗ ròng';
  }
```

Trích đoạn `static/thongketaisan.css` trước khi sửa:

```css
.donut-svg__seg {
  transition: stroke-dasharray var(--t-enter), stroke-dashoffset var(--t-enter);
}
...
.donut-legend__dot {
  width: 9px;
  height: 9px;
  border-radius: 9999px;
  flex: 0 0 auto;
}
...
.tkt-bar-ticker {
  font-family: var(--font-mono);
  font-size: 12px;
  font-weight: 700;
  letter-spacing: 0.2px;
  line-height: 1.25;
  color: var(--on-surface);
  white-space: normal;
  overflow-wrap: break-word;
}
```

## 2. Nội dung sau khi sửa

- 2 biểu đồ luôn hiển thị đủ **5 nhóm** theo đúng thứ tự/tên trong Phân bổ vốn: `Cổ phiếu`, `Tiết kiệm`, `Chứng chỉ quỹ`, `Tự động sinh lời`, `Tiền mặt` (kể cả nhóm 0 ₫ / 0%).
- **Cơ cấu tài sản (donut):**
  - Cộng giá trị hiện tại theo từng kênh (không còn gộp theo mã/ticker); nhóm `Tiết kiệm` đổi nhãn từ `Tiền gửi` thành `Tiết kiệm` cho khớp Phân bổ vốn.
  - `Tiền mặt` lấy theo công thức của Phân bổ vốn ở Sổ giao dịch (`tienMatPhanBo()`: Nạp tiền + Nhận lãi + Cổ tức + Bán + Rút gốc − Tái đầu tư/(Mua, Gửi mới có `use_cash`) − Rút tiền ngoài Cổ phiếu) → hiện `23.960.948 ₫` (3,4%), khớp dòng `Tiền mặt 3,4%` bên sidebar.
  - Danh sách chú thích hiển thị đủ 5 dòng cố định; nhóm 0 ₫ có lớp `is-zero` (mờ nhẹ, rê chuột rõ lại), màu chấm/biểu đồ lấy theo bộ màu `--cat-*` của Phân bổ vốn (đổi theo nền sáng/tối).
  - Dòng giữa vòng donut đổi thành `2/5 nhóm`; chú thích đầu thẻ `5 nhóm tài sản · theo giá trị hiện tại`.
- **Lời/Lỗ theo từng tài sản (bar):**
  - Gộp lời/lỗ ròng theo 5 nhóm danh mục; luôn có đủ 5 dòng, sắp xếp giảm dần (cùng giá trị thì theo thứ tự Phân bổ vốn).
  - Nhóm 0 ₫ hiện thanh rỗng, nhãn mờ (`is-zero`) và giá trị `0 ₫`; chú thích `5 nhóm tài sản · giảm dần theo lời / lỗ ròng`.
- Các phần khác giữ nguyên: 6 thẻ KPI, Dòng tiền theo tháng, Chỉ số hiệu suất, Tỷ lệ tài sản có lãi (vẫn tính trên các nhóm có dữ liệu).

Trích đoạn `templates/thongketaisan.html` sau khi sửa:

```html
<link rel="stylesheet" href="{{ url_for('static', filename='thongketaisan.css') }}?v=202612282056">
...
<script src="{{ url_for('static', filename='thongketaisan.js') }}?v=202612282056"></script>
```

Trích đoạn `static/thongketaisan.js` sau khi sửa:

```js
  var KENH_DAU_TU = ['Cổ phiếu', 'Tiết kiệm', 'Chứng chỉ quỹ', 'Tự động sinh lời'];
  /* Đủ 5 nhóm như Phân bổ vốn ở Sổ giao dịch, kể cả nhóm 0% / Tiền mặt. */
  var NHOM_TAT_CA = ['Cổ phiếu', 'Tiết kiệm', 'Chứng chỉ quỹ', 'Tự động sinh lời', 'Tiền mặt'];
  var MAU_KENH = {
    'Cổ phiếu': '#1b4965',
    'Tiết kiệm': '#0f766e',
    'Chứng chỉ quỹ': '#6d28d9',
    'Tự động sinh lời': '#b45309'
  };
```

```js
  var NHOM_GOP = {
    'Cổ phiếu': 'Cổ phiếu',
    'Tiết kiệm': 'Tiết kiệm'
  };
```

```js
  /* Tiền mặt tính cùng công thức với Phân bổ vốn ở Sổ giao dịch:
     tiền vào (nạp, lãi, cổ tức, bán, rút gốc) trừ tiền tái đầu tư và rút tiền. */
  function tienMatPhanBo() {
    var vao = 0, taiDauTu = 0, rut = 0;
    state.records.forEach(function (r) {
      var act = String(r.action || '');
      var amt = so(r.total_amount);
      if (act === 'Nạp tiền' || act === 'Nhận lãi' || act === 'Cổ tức' || act === 'Bán' || act === 'Rút gốc') {
        vao += amt;
      }
      if (act === 'Tái đầu tư' || ((act === 'Mua' || act === 'Gửi mới') && r.use_cash)) {
        taiDauTu += amt;
      }
      if (act === 'Rút tiền' && r.category !== 'Cổ phiếu') {
        rut += amt;
      }
    });
    return Math.max(0, Math.round(vao - taiDauTu - rut));
  }
```

```js
  function renderDonut(ds) {
    var hop = $('#tkt-donut');
    var map = {};
    NHOM_TAT_CA.forEach(function (nhom) { map[nhom] = 0; });
    var thieuGia = false;
    ds.forEach(function (p) {
      var gt = p.giaTri;
      if (gt === null || gt === undefined) {
        if (p.category === 'Cổ phiếu' || p.category === 'Chứng chỉ quỹ') {
          thieuGia = true;
          gt = p.vonDauTu || 0;
        } else {
          return;
        }
      }
      if (!gt || gt <= 0) return;
      if (map[p.category] === undefined) map[p.category] = 0;
      map[p.category] += gt;
    });

    /* Tiền mặt lấy cùng số với Phân bổ vốn ở Sổ giao dịch (kể cả tiền bán CP chưa tái đầu tư). */
    map['Tiền mặt'] = tienMatPhanBo();

    var items = NHOM_TAT_CA.map(function (nhom) {
      return { label: nhom, category: nhom, value: map[nhom] || 0 };
    });

    var total = items.reduce(function (s, it) { return s + it.value; }, 0);
    if (!items.length || total <= 0) {
      hop.innerHTML = '<div class="chart__empty">Chưa có tài sản trong 4 kênh đầu tư để hiển thị.</div>';
      $('#tkt-donut-hint').textContent = 'Cơ cấu theo giá trị hiện tại';
      return;
    }

    var coGiaTri = items.filter(function (it) { return it.value > 0; });

    var R = 64;
    var C = 2 * Math.PI * R;
    var offset = 0;
    var segs = coGiaTri.map(function (it) {
      var frac = it.value / total;
      var len = Math.max(0, frac * C);
      var dash = len.toFixed(2) + ' ' + (C - len).toFixed(2);
      var off = (-offset).toFixed(2);
      offset += len;
      return '<circle class="donut-svg__seg" data-cat="' + esc(it.category) + '" cx="90" cy="90" r="' + R +
        '" fill="none" stroke-width="22" stroke-dasharray="' + dash + '" stroke-dashoffset="' + off +
        '" transform="rotate(-90 90 90)"><title>' + esc(it.label) + ': ' + esc(tien(it.value)) +
        ' (' + phanTram(frac * 100, false) + ')</title></circle>';
    }).join('');

    var legend = items.map(function (it) {
      var pct = new Intl.NumberFormat('vi-VN', { maximumFractionDigits: 1 }).format((it.value / total) * 100) + '%';
      var rong = it.value <= 0;
      return '<div class="donut-legend__row' + (rong ? ' is-zero' : '') + '" title="' + esc(it.label) + ' · ' +
        esc(tien(it.value)) + '">' +
        '<span class="donut-legend__dot" data-cat="' + esc(it.category) + '"></span>' +
        '<span class="donut-legend__name">' + esc(it.label) + '</span>' +
        '<span class="donut-legend__val">' + esc(tien(it.value)) + '</span>' +
        '<span class="donut-legend__pct">' + pct + '</span>' +
        '</div>';
    }).join('');

    hop.innerHTML =
      '<div class="donut-visual" title="Tổng tài sản: ' + esc(tien(total)) + '">' +
        '<svg class="donut-svg" viewBox="0 0 180 180" role="img" aria-label="Cơ cấu tài sản theo giá trị hiện tại">' +
          '<circle class="donut-svg__bg" cx="90" cy="90" r="' + R + '" fill="none" stroke-width="22"></circle>' +
          segs +
        '</svg>' +
        '<div class="donut-center">' +
          '<span class="donut-center__label">Tổng tài sản</span>' +
          '<b class="donut-center__value">' + esc(tienGon(total)) + '</b>' +
          '<span class="donut-center__sub">' + coGiaTri.length + '/' + items.length + ' nhóm</span>' +
        '</div>' +
      '</div>' +
      '<div class="donut-legend">' + legend + '</div>';

    $('#tkt-donut-hint').textContent = items.length + ' nhóm tài sản · theo giá trị hiện tại' +
      (thieuGia ? ' · có mã thiếu giá, tạm tính theo giá vốn' : '');
  }

  function renderBarChart(ds) {
    var hop = $('#tkt-bar-chart');
    var theoNhom = {};
    NHOM_TAT_CA.forEach(function (nhom, i) {
      theoNhom[nhom] = { ticker: nhom, category: nhom, netPnl: 0, thuTu: i };
    });
    ds.forEach(function (p) {
      if (!theoNhom[p.category]) return;
      theoNhom[p.category].netPnl += p.netPnl || 0;
    });
    if (!ds.length && tienMatPhanBo() <= 0) {
      hop.innerHTML = '<div class="chart__empty">Chưa có dữ liệu tài sản trong khoảng đã chọn.</div>';
      $('#tkt-bar-hint').textContent = 'Sắp xếp giảm dần theo lời / lỗ ròng';
      return;
    }

    var sapXepDS = NHOM_TAT_CA.map(function (nhom) { return theoNhom[nhom]; });
    sapXepDS.sort(function (a, b) {
      return (b.netPnl - a.netPnl) || (a.thuTu - b.thuTu);
    });
    var maxAbs = sapXepDS.reduce(function (m, p) { return Math.max(m, Math.abs(p.netPnl)); }, 0) || 1;

    hop.innerHTML = sapXepDS.map(function (p) {
      var loai = p.netPnl > 0 ? 'pos' : p.netPnl < 0 ? 'neg' : 'zero';
      var w = p.netPnl === 0 ? 0 : Math.max(1.2, Math.round((Math.abs(p.netPnl) / maxAbs) * 500) / 10);
      return '<div class="tkt-bar-row' + (loai === 'zero' ? ' is-zero' : '') + '">' +
        '<span class="tkt-bar-ticker" title="' + esc(p.ticker) + '">' + esc(p.ticker) + '</span>' +
        '<span class="tkt-bar-track">' +
          (p.netPnl !== 0
            ? '<span class="tkt-bar-fill tkt-bar-fill--' + loai + '" style="width:' + w + '%"></span>'
            : '') +
        '</span>' +
        '<span class="tkt-bar-val ' + (loai === 'zero' ? 'muted' : loai) + '">' +
          dauTien(p.netPnl) + ' ₫</span>' +
        '</div>';
    }).join('');

    $('#tkt-bar-hint').textContent = sapXepDS.length + ' nhóm tài sản · giảm dần theo lời / lỗ ròng';
  }
```

Trích đoạn `static/thongketaisan.css` sau khi sửa:

```css
.donut-svg__seg {
  transition: stroke-dasharray var(--t-enter), stroke-dashoffset var(--t-enter);
}

/* Màu 5 nhóm tài sản — cùng bảng màu Phân bổ vốn ở Sổ giao dịch */
.donut-svg__seg[data-cat="Cổ phiếu"] { stroke: var(--cat-cp); }
.donut-svg__seg[data-cat="Tiết kiệm"] { stroke: var(--cat-tk); }
.donut-svg__seg[data-cat="Chứng chỉ quỹ"] { stroke: var(--cat-ccq); }
.donut-svg__seg[data-cat="Tự động sinh lời"] { stroke: var(--cat-td); }
.donut-svg__seg[data-cat="Tiền mặt"] { stroke: var(--cat-tm); }
...
.donut-legend__dot {
  width: 9px;
  height: 9px;
  border-radius: 9999px;
  flex: 0 0 auto;
}

.donut-legend__dot[data-cat="Cổ phiếu"] { background: var(--cat-cp); }
.donut-legend__dot[data-cat="Tiết kiệm"] { background: var(--cat-tk); }
.donut-legend__dot[data-cat="Chứng chỉ quỹ"] { background: var(--cat-ccq); }
.donut-legend__dot[data-cat="Tự động sinh lời"] { background: var(--cat-td); }
.donut-legend__dot[data-cat="Tiền mặt"] { background: var(--cat-tm); }

.donut-legend__row.is-zero { opacity: 0.6; }
.donut-legend__row.is-zero:hover { opacity: 1; }
...
.tkt-bar-ticker {
  font-family: var(--font-mono);
  font-size: 12px;
  font-weight: 700;
  letter-spacing: 0.2px;
  line-height: 1.25;
  color: var(--on-surface);
  white-space: normal;
  overflow-wrap: break-word;
}

.tkt-bar-row.is-zero .tkt-bar-ticker { color: var(--on-surface-variant); font-weight: 500; }
```

## 3. Kiểm chứng

- `node --check static/thongketaisan.js` đạt; `git diff --check` sạch.
- Trình duyệt headless (`pb.ngocbich`, 1440×1000, mở Sổ Đầu Tư rồi bấm `Thống Kê Tài Sản` để xem đúng khung nhúng như ảnh): không lỗi console/request.
- Phân bổ vốn bên trái giữ nguyên: Cổ phiếu 45,8% · Tiết kiệm 50,8% · Chứng chỉ quỹ 0% · Tự động sinh lời 0% · Tiền mặt 3,4%.
- **Cơ cấu tài sản:** Cổ phiếu 308.354.250 ₫ (43,4%) · Tiết kiệm 378.833.373 ₫ (53,3%) · Chứng chỉ quỹ 0 ₫ (0%) · Tự động sinh lời 0 ₫ (0%) · Tiền mặt 23.960.948 ₫ (3,4%); giữa vòng `711,1 tr ₫`, `2/5 nhóm`; hint `5 nhóm tài sản · theo giá trị hiện tại`.
- **Lời/Lỗ theo từng tài sản:** Tiết kiệm +22.833.373 ₫ · Chứng chỉ quỹ 0 ₫ · Tự động sinh lời 0 ₫ · Tiền mặt 0 ₫ · Cổ phiếu −13.042.903 ₫; hint `5 nhóm tài sản · giảm dần theo lời / lỗ ròng`.
- Màu 5 nhóm lấy từ token `--cat-cp/tk/ccq/td/tm` nên tự đổi theo nền Sáng/Tối.

## 4. Ghi chú / việc còn lại

- KPI `Tiền mặt` của Thống Kê Tài Sản vẫn dùng `meta.channel_cash_balances` (0 ₫) theo định nghĩa riêng của KPI; còn biểu đồ dùng số Tiền mặt của Phân bổ vốn (23.960.948 ₫) để khớp sidebar như ảnh. Nếu muốn đồng nhất KPI theo số này thì cần điều chỉnh riêng.
