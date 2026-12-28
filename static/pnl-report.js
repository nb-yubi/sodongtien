/* ==========================================================================
   File: static/pnl-report.js
   Báo Cáo Lời Lỗ Cổ Phiếu (docs/2.baocaoloilocophieu.md)
   Dữ liệu: /sodautu/api/data (investment_transactions + stock_market_prices)
   ========================================================================== */
(function () {
  'use strict';

  var GOC = (window.PNL_GOC || '/sodautu').replace(/\/+$/, '');
  var API = {
    data: GOC + '/api/data',
    refresh: GOC + '/api/prices/refresh',
    prices: GOC + '/api/prices'
  };

  var state = {
    records: [],
    prices: {},
    meta: null,
    all: [],
    status: '',
    search: '',
    action: '',
    sort: 'recent-desc',
    from: '',
    to: '',
    expanded: {}
  };

  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  /* ------------------------------ Tiện ích ------------------------------ */
  function so(v) {
    if (v === null || v === undefined || v === '') return 0;
    if (typeof v === 'number') return isNaN(v) ? 0 : v;
    var s = String(v).trim().replace(/\s/g, '').replace(/₫/g, '');
    if (!s) return 0;
    if (s.indexOf(',') >= 0) {
      s = s.replace(/\./g, '').replace(',', '.');
    } else if (!/^\d{1,3}(\.\d{3})+$/.test(s) && s.indexOf('.') >= 0) {
      /* "5.5" => giữ nguyên dấu chấm thập phân */
    } else {
      s = s.replace(/\./g, '');
    }
    var n = parseFloat(s);
    return isNaN(n) ? 0 : n;
  }

  function tien(n) {
    return new Intl.NumberFormat('vi-VN', { maximumFractionDigits: 0 }).format(Math.round(so(n))) + ' ₫';
  }

  function soGon(n) {
    return new Intl.NumberFormat('vi-VN', { maximumFractionDigits: 0 }).format(Math.round(so(n)));
  }

  function soPhan(n) {
    return new Intl.NumberFormat('vi-VN', { maximumFractionDigits: 2 }).format(so(n));
  }

  /* Định dạng số cho ô nhập: dùng helper chung nếu đã tải number-input.js. */
  function dinhDangSo(n, soLe) {
    if (n === '' || n === null || n === undefined) return '';
    if (window.SoDinhDang) return window.SoDinhDang.dinhDang(n, soLe);
    return new Intl.NumberFormat('vi-VN', {
      maximumFractionDigits: soLe === 'any' ? 6 : (Number(soLe) || 0)
    }).format(Number(n));
  }

  function phanTram(n, dau) {
    var s = new Intl.NumberFormat('vi-VN', { maximumFractionDigits: 1 }).format(Math.abs(n));
    return (dau === false ? '' : (n > 0 ? '+' : n < 0 ? '-' : '')) + s + '%';
  }

  function dauTien(n) {
    return (n > 0 ? '+' : n < 0 ? '−' : '') + soGon(Math.abs(n));
  }

  function ngayHien(iso) {
    if (!iso) return '—';
    var phan = String(iso).slice(0, 10).split('-');
    return phan.length === 3 ? phan[0] + '/' + phan[1] + '/' + phan[2] : String(iso);
  }

  function ngayISO(chuoi) {
    if (!chuoi) return '';
    var s = String(chuoi).trim().replace(/[./]/g, '-');
    var m = s.match(/^(\d{4})-(\d{1,2})-(\d{1,2})$/);
    if (!m) return '';
    return m[1] + '-' + ('0' + m[2]).slice(-2) + '-' + ('0' + m[3]).slice(-2);
  }

  function homNayISO() {
    var d = new Date();
    return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2);
  }

  function esc(s) {
    return String(s === null || s === undefined ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }

  function toast(thongBao, loai) {
    var hop = $('#toast-wrap');
    var el = document.createElement('div');
    el.className = 'toast toast--' + (loai || 'ok');
    el.innerHTML = thongBao;
    hop.appendChild(el);
    setTimeout(function () { el.remove(); }, loai === 'loi' ? 8000 : 5000);
  }

  function goiAPI(url, tuyChon) {
    return fetch(url, Object.assign({ headers: { 'Content-Type': 'application/json' } }, tuyChon || {}))
      .then(function (r) { return r.json().catch(function () { return { ok: false, error: 'Phản hồi không hợp lệ.' }; }); });
  }

  function maCua(r) {
    return String(r.asset || '').trim().toUpperCase();
  }

  /* --------------------------- Gom nhóm theo mã --------------------------- */
  function tinhMa(ma, list, dotIndex, dotTotal) {
    var buyQty = 0, sellQty = 0, buyCost = 0, sellCost = 0, fees = 0, buyFees = 0, sellFees = 0;
    var realizedRef = 0, target = 0;
    var buyVal = 0, sellVal = 0, sellRef = 0;
    var lastTarget = 0, lastTargetDate = '';
    var txMua = 0, txBan = 0;
    var capNhat = '';
    var ngayMoiNhat = '';

    list.forEach(function (r) {
      var qty = so(r.quantity), price = so(r.unit_price), phi = so(r.fee_amount), ref = so(r.ref_price);
      fees += phi;
      var ngay = String(r.tx_date || '').slice(0, 10);
      if (ngay > ngayMoiNhat) ngayMoiNhat = ngay;
      var thoiDiem = String(r.updated_at || r.created_at || ngay);
      if (thoiDiem > capNhat) capNhat = thoiDiem;

      if (r.action === 'Mua') {
        txMua++;
        buyQty += qty;
        buyVal += qty * price;
        buyCost += so(r.total_amount);
        buyFees += phi;
        if (ref > 0 && String(r.tx_date || '') >= lastTargetDate) {
          lastTarget = ref;
          lastTargetDate = String(r.tx_date || '');
        }
      } else if (r.action === 'Bán') {
        txBan++;
        sellQty += qty;
        sellVal += qty * price;
        sellCost += so(r.total_amount);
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
      key: ma + '#' + dotIndex,
      ticker: ma,
      dot: dotIndex + 1,
      dotCount: dotTotal,
      capNhat: capNhat || ngayMoiNhat,
      ngayMoiNhat: ngayMoiNhat,
      list: list,
      txCount: txMua + txBan,
      txMua: txMua,
      txBan: txBan,
      buyQty: buyQty,
      sellQty: sellQty,
      holdingQty: holdingQty,
      holdingCost: holdingCost,
      buyCost: buyCost,
      buyFees: buyFees,
      sellCost: sellCost,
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

  /* Tách giao dịch của một mã thành từng đợt: sắp theo ngày, khi khối lượng
     đang giữ về 0 thì lần Mua kế tiếp mở đợt mới (tính lại giá vốn TB từ đầu). */
  function tachDot(list) {
    var sx = list.map(function (r, i) { return { r: r, i: i }; })
      .sort(function (a, b) {
        return String(a.r.tx_date || '').localeCompare(String(b.r.tx_date || '')) || a.i - b.i;
      })
      .map(function (x) { return x.r; });

    var dots = [];
    var cur = [];
    var giu = 0;

    sx.forEach(function (r) {
      var qty = so(r.quantity);
      var laMua = r.action === 'Mua';
      var laBan = r.action === 'Bán';
      var laCoTucCp = r.action === 'Cổ tức' && qty > 0 && so(r.total_amount) === 0;

      if (giu <= 0 && laMua && cur.length) {
        var coGiaoDich = cur.some(function (x) { return x.action === 'Mua' || x.action === 'Bán'; });
        if (coGiaoDich) { dots.push(cur); cur = []; }
      }
      cur.push(r);
      if (laMua || laCoTucCp) giu += qty;
      else if (laBan) giu = Math.max(0, giu - qty);
    });
    if (cur.length) dots.push(cur);
    return dots;
  }

  function gop() {
    var tu = ngayISO(state.from);
    var den = ngayISO(state.to);
    var map = {};

    state.records.forEach(function (r) {
      if (r.category !== 'Cổ phiếu') return;
      if (state.action && r.action !== state.action) return;
      var d = String(r.tx_date || '').slice(0, 10);
      if (tu && d < tu) return;
      if (den && d > den) return;
      var ma = maCua(r);
      if (!ma) return;
      if (!map[ma]) map[ma] = [];
      map[ma].push(r);
    });

    var ds = [];
    Object.keys(map).forEach(function (ma) {
      var dots = tachDot(map[ma]);
      dots.forEach(function (dotList, i) {
        ds.push(tinhMa(ma, dotList, i, dots.length));
      });
    });
    return ds;
  }

  function nhanDot(p) {
    return p.ticker + (p.dotCount > 1 ? ' (đợt ' + p.dot + ')' : '');
  }

  function curPrice(p) {
    var q = state.prices[p.ticker];
    var gia = q ? so(q.current_price) : 0;
    return gia > 0 ? gia : null;
  }

  function sapXep(ds) {
    var s = state.sort;
    ds.sort(function (a, b) {
      if (s === 'ticker-asc') return a.ticker.localeCompare(b.ticker) || b.dot - a.dot;
      if (s === 'cost-desc') return (b.buyCost - a.buyCost) || a.ticker.localeCompare(b.ticker) || b.dot - a.dot;
      if (s === 'pnl-asc') return (a.netPnl - b.netPnl) || a.ticker.localeCompare(b.ticker) || b.dot - a.dot;
      if (s === 'pnl-desc') return (b.netPnl - a.netPnl) || a.ticker.localeCompare(b.ticker) || b.dot - a.dot;
      /* recent-desc (mặc định): dữ liệu cập nhật mới nhất lên trên, cùng mã thì đợt mới hơn lên trên */
      return String(b.capNhat || '').localeCompare(String(a.capNhat || '')) ||
        String(b.ngayMoiNhat || '').localeCompare(String(a.ngayMoiNhat || '')) ||
        a.ticker.localeCompare(b.ticker) || b.dot - a.dot;
    });
    return ds;
  }

  function locThem(ds) {
    var q = state.search.trim().toLowerCase();
    if (!q) return ds;
    return ds.filter(function (p) { return p.ticker.toLowerCase().indexOf(q) !== -1; });
  }

  /* ------------------------------- Render ------------------------------- */
  function renderRail(all) {
    var open = all.filter(function (p) { return p.status === 'open'; }).length;
    var closed = all.length - open;
    var thang = all.filter(function (p) { return p.netPnl > 0; }).length;
    var pctThang = all.length ? Math.round((thang / all.length) * 100) : 0;

    $$('#status-filter [data-count]').forEach(function (el) {
      el.textContent = el.dataset.count === 'all' ? all.length
        : el.dataset.count === 'open' ? open : closed;
    });

    $('#rail-win-rate').textContent = pctThang + '%';
    $('#rail-win-bar').style.width = pctThang + '%';
    $('#rail-loss-bar').style.width = (100 - pctThang) + '%';
  }

  function tienLaiLo(n) {
    if (n === null) return '—';
    return (n > 0 ? '+' : n < 0 ? '−' : '') + tien(Math.abs(n));
  }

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
    $('#kpi-realized-meta').textContent = 'Σ (tiền bán − giá vốn − phí)';
    $('#kpi-total-pnl-meta').textContent = cp.tongLaiLo === null
      ? 'Chưa đủ dữ liệu để tính tổng lãi/lỗ' : 'Chưa chốt + Đã chốt';

    datMauKPI(cp);
  }

  function renderChart(ds) {
    var hop = $('#pnl-bar-chart');
    if (!ds.length) {
      hop.innerHTML = '<div class="chart__empty">Chưa có dữ liệu cổ phiếu trong khoảng đã chọn.</div>';
      $('#chart-hint').textContent = 'Chưa có dữ liệu';
      return;
    }

    var sapXepDS = ds.slice().sort(function (a, b) { return b.netPnl - a.netPnl; });
    var maxAbs = sapXepDS.reduce(function (m, p) { return Math.max(m, Math.abs(p.netPnl)); }, 0) || 1;

    hop.innerHTML = sapXepDS.map(function (p) {
      /* Nửa trục bên phải là lời, nửa trục bên trái là lỗ, gốc 0 ở giữa. */
      var w = p.netPnl === 0 ? 0 : Math.max(2, (Math.abs(p.netPnl) / maxAbs) * 50);
      var loai = p.netPnl > 0 ? 'pos' : p.netPnl < 0 ? 'neg' : 'zero';
      var bar = p.netPnl === 0
        ? '<span class="chart__zero-dot"></span>'
        : '<span class="chart__bar chart__bar--' + loai + '" style="width:' + w.toFixed(2) + '%"></span>';
      return '<div class="chart__row" title="' + esc(nhanDot(p)) + ': ' + esc(tienLaiLo(p.netPnl)) + '">' +
        '<span class="chart__ticker">' + esc(nhanDot(p)) + '</span>' +
        '<span class="chart__track">' + bar + '</span>' +
        '<span class="chart__val ' + (loai === 'zero' ? 'muted' : loai) + '">' + dauTien(p.netPnl) + ' ₫</span>' +
        '</div>';
    }).join('');

    $('#chart-hint').textContent = ds.length + ' mã/đợt · lời bên phải, lỗ bên trái';
  }

  /* ------------------------- Cơ cấu tài sản ------------------------- */
  var MAU_TAI_SAN = [
    '#2b6b84', '#11907a', '#7c3aed', '#c2410c', '#e11d48',
    '#2f6fed', '#f59e0b', '#0ea5e9', '#84cc16', '#a855f7'
  ];

  function tienGon(n) {
    var v = so(n), a = Math.abs(v);
    if (a >= 1e9) {
      return new Intl.NumberFormat('vi-VN', { maximumFractionDigits: 1 }).format(v / 1e9) + ' tỷ ₫';
    }
    if (a >= 1e6) {
      return new Intl.NumberFormat('vi-VN', { maximumFractionDigits: 1 }).format(v / 1e6) + ' tr ₫';
    }
    return tien(v);
  }

  function renderAssetMix(ds) {
    var hop = $('#asset-mix');
    if (!hop) return;

    var theoMa = {};
    ds.forEach(function (p) {
      if (!(p.holdingQty > 0)) return;
      var gia = curPrice(p);
      if (gia === null || gia <= 0) gia = p.avgBuyPrice || 0;
      var gt = gia * p.holdingQty;
      if (gt <= 0) return;
      theoMa[p.ticker] = (theoMa[p.ticker] || 0) + gt;
    });

    var dsTaiSan = Object.keys(theoMa).map(function (ma) {
      return { ten: ma, giaTri: theoMa[ma] };
    });
    dsTaiSan.sort(function (a, b) { return b.giaTri - a.giaTri; });

    var tienMat = state.meta && state.meta.channel_cash_balances
      ? so(state.meta.channel_cash_balances['Cổ phiếu'] || 0) : 0;
    if (tienMat > 0) dsTaiSan.push({ ten: 'Tiền mặt', giaTri: tienMat, laTienMat: true });

    var tong = dsTaiSan.reduce(function (s, x) { return s + x.giaTri; }, 0);
    if (!dsTaiSan.length || tong <= 0) {
      hop.innerHTML = '<div class="chart__empty">Chưa có tài sản cổ phiếu hoặc tiền mặt để phân bổ.</div>';
      $('#asset-mix-hint').textContent = 'Chưa có dữ liệu';
      return;
    }

    var demMau = 0;
    var phanTram = dsTaiSan.map(function (x) { return (x.giaTri / tong) * 100; });
    dsTaiSan.forEach(function (x, i) {
      x.mau = x.laTienMat ? '#94a3b8' : MAU_TAI_SAN[demMau++ % MAU_TAI_SAN.length];
      x.pct = phanTram[i];
    });

    /* Vòng donut SVG: mỗi phần một cung, chừa khe nhỏ giữa các phần. */
    var R = 46, CHU_VI = 2 * Math.PI * R, KHE = 1.5;
    var goc = 0;
    var cung = dsTaiSan.map(function (x) {
      var dai = Math.max(0, (x.pct / 100) * CHU_VI - KHE);
      var p = '<circle cx="60" cy="60" r="' + R + '" fill="none" stroke="' + x.mau +
        '" stroke-width="14" stroke-dasharray="' + dai.toFixed(2) + ' ' + (CHU_VI - dai).toFixed(2) +
        '" stroke-dashoffset="' + (-goc).toFixed(2) + '" transform="rotate(-90 60 60)"' +
        '><title>' + esc(x.ten + ': ' + tien(x.giaTri) + ' (' + x.pct.toFixed(1) + '%)') + '</title></circle>';
      goc += (x.pct / 100) * CHU_VI;
      return p;
    }).join('');

    var dsHien = dsTaiSan.slice(0, 8);
    var conLai = dsTaiSan.slice(8);
    if (conLai.length) {
      var gtConLai = conLai.reduce(function (s, x) { return s + x.giaTri; }, 0);
      dsHien.push({
        ten: 'Khác (' + conLai.length + ' mã)',
        giaTri: gtConLai,
        mau: '#64748b',
        pct: (gtConLai / tong) * 100
      });
    }

    var danhSach = dsHien.map(function (x) {
      return '<li title="' + esc(x.ten + ': ' + tien(x.giaTri) + ' (' + x.pct.toFixed(1) + '%)') + '">' +
        '<span class="asset-mix__dot" style="background:' + x.mau + '"></span>' +
        '<span class="asset-mix__name">' + esc(x.ten) + '</span>' +
        '<span class="asset-mix__val">' + esc(tien(x.giaTri)) + '</span>' +
        '<span class="asset-mix__pct">' + x.pct.toFixed(1).replace('.', ',') + '%</span>' +
        '</li>';
    }).join('');

    hop.innerHTML =
      '<div class="asset-mix__donut" role="img" aria-label="Biểu đồ cơ cấu tài sản">' +
      '<svg viewBox="0 0 120 120" aria-hidden="true">' +
      '<circle cx="60" cy="60" r="' + R + '" fill="none" stroke="var(--surface-low)" stroke-width="14"></circle>' +
      cung + '</svg>' +
      '<div class="asset-mix__center">' +
      '<span class="asset-mix__label">TỔNG TÀI SẢN</span>' +
      '<b class="asset-mix__total">' + esc(tienGon(tong)) + '</b>' +
      '<em class="asset-mix__parts">' + dsTaiSan.length + ' phần</em>' +
      '</div></div>' +
      '<ul class="asset-mix__list">' + danhSach + '</ul>';

    $('#asset-mix-hint').textContent = dsTaiSan.length + ' phần · theo giá trị thị trường';
  }

  /* ------------------- Dòng tiền giao dịch theo tháng ------------------- */
  function renderMonthlyFlow() {
    var hop = $('#monthly-flow');
    if (!hop) return;

    var tu = ngayISO(state.from);
    var den = ngayISO(state.to);
    var theoThang = {};

    state.records.forEach(function (r) {
      if (r.category !== 'Cổ phiếu') return;
      if (state.action && r.action !== state.action) return;
      var ngay = String(r.tx_date || '').slice(0, 10);
      if (!ngay) return;
      if (tu && ngay < tu) return;
      if (den && ngay > den) return;
      var thang = ngay.slice(0, 7);
      if (!theoThang[thang]) theoThang[thang] = { vao: 0, ra: 0 };
      var tienGd = so(r.total_amount);
      if (tienGd <= 0) tienGd = so(r.quantity) * so(r.unit_price);
      if (r.action === 'Bán') {
        theoThang[thang].vao += tienGd;
      } else if (r.action === 'Mua') {
        theoThang[thang].ra += tienGd;
      } else if (r.action === 'Cổ tức' || r.action === 'Nhận lãi') {
        theoThang[thang].vao += tienGd;
      }
    });

    var dsThang = Object.keys(theoThang).sort().map(function (k) {
      var x = theoThang[k];
      return { thang: k, vao: x.vao, ra: x.ra, rong: x.vao - x.ra };
    });
    if (dsThang.length > 12) dsThang = dsThang.slice(-12);

    if (!dsThang.length) {
      hop.innerHTML = '<div class="chart__empty">Chưa có giao dịch cổ phiếu trong khoảng đã chọn.</div>';
      $('#monthly-flow-hint').textContent = 'Chưa có dữ liệu';
      return;
    }

    var maxVal = dsThang.reduce(function (m, x) {
      return Math.max(m, x.vao, x.ra);
    }, 0) || 1;

    var cot = dsThang.map(function (x) {
      var caoVao = Math.round((x.vao / maxVal) * 100);
      var caoRa = Math.round((x.ra / maxVal) * 100);
      var phan = x.thang.split('-');
      var nhan = phan.length === 2 ? phan[1] + '/' + phan[0].slice(-2) : x.thang;
      var loaiRong = x.rong > 0 ? 'pos' : x.rong < 0 ? 'neg' : 'muted';
      return '<div class="flow__col" title="' + esc(nhan + ': vào ' + tien(x.vao) + ' · ra ' + tien(x.ra) +
        ' · ròng ' + tienLaiLo(x.rong)) + '">' +
        '<div class="flow__plot">' +
        '<span class="flow__bar flow__bar--in" style="height:' + Math.max(x.vao > 0 ? 2 : 0, caoVao) + '%"></span>' +
        '<span class="flow__bar flow__bar--out" style="height:' + Math.max(x.ra > 0 ? 2 : 0, caoRa) + '%"></span>' +
        '</div>' +
        '<span class="flow__month">' + esc(nhan) + '</span>' +
        '<span class="flow__net ' + loaiRong + '">' + dauTien(x.rong) + '</span>' +
        '</div>';
    }).join('');

    hop.innerHTML =
      '<div class="flow__legend">' +
      '<span><i class="flow__swatch flow__swatch--in"></i>Tiền vào (bán, cổ tức)</span>' +
      '<span><i class="flow__swatch flow__swatch--out"></i>Tiền ra (mua)</span>' +
      '</div>' +
      '<div class="flow__chart" role="img" aria-label="Biểu đồ dòng tiền giao dịch theo tháng">' + cot + '</div>' +
      '<div class="flow__note">Số ròng = tiền vào − tiền ra mỗi tháng (đơn vị: ₫, rút gọn).</div>';

    $('#monthly-flow-hint').textContent = dsThang.length + ' tháng gần nhất';
  }

  function renderHighlights(ds) {
    if (!ds.length) {
      $('#highlight-best-ticker').textContent = '—';
      $('#highlight-best-val').textContent = '—';
      $('#highlight-worst-ticker').textContent = '—';
      $('#highlight-worst-val').textContent = '—';
      $('#highlight-tx-count').textContent = '0';
      $('#highlight-win-pct').textContent = '0%';
      var oPhi = $('#highlight-total-fee');
      if (oPhi) oPhi.textContent = '0 ₫';
      var oViThe = $('#highlight-position');
      if (oViThe) oViThe.textContent = '0 đang giữ · 0 đã chốt';
      return;
    }

    var best = ds.filter(function (p) { return p.netPnl > 0; })
      .reduce(function (a, b) { return (a === null || b.netPnl > a.netPnl) ? b : a; }, null);
    var worst = ds.filter(function (p) { return p.netPnl < 0; })
      .reduce(function (a, b) { return (a === null || b.netPnl < a.netPnl) ? b : a; }, null);

    $('#highlight-best-ticker').textContent = best ? nhanDot(best) : '—';
    $('#highlight-best-val').textContent = best ? dauTien(best.netPnl) + ' ₫' : '—';
    $('#highlight-worst-ticker').textContent = worst ? nhanDot(worst) : '—';
    $('#highlight-worst-val').textContent = worst ? dauTien(worst.netPnl) + ' ₫' : '—';

    var txMua = 0, txBan = 0, thang = 0, tongPhi = 0, dangGiu = 0, daChot = 0;
    ds.forEach(function (p) {
      txMua += p.txMua;
      txBan += p.txBan;
      tongPhi += p.fees || 0;
      if (p.status === 'open') dangGiu++;
      else daChot++;
      if (p.netPnl > 0) thang++;
    });

    $('#highlight-tx-count').textContent = (txMua + txBan) + ' (' + txMua + ' mua · ' + txBan + ' bán)';
    $('#highlight-win-pct').textContent = Math.round((thang / ds.length) * 100) + '%';
    var oPhi = $('#highlight-total-fee');
    if (oPhi) oPhi.textContent = tien(tongPhi);
    var oViThe = $('#highlight-position');
    if (oViThe) oViThe.textContent = dangGiu + ' đang giữ · ' + daChot + ' đã chốt';
  }

  function chenhLechTicker(p, giaHien, qty) {
    if (!qty) return 0;
    return (giaHien - p.avgBuyPrice) * qty - (p.fees || 0);
  }

  function chenhLechBanTicker(p) {
    if (!(p.sellQty > 0) || !(p.avgSellPrice > 0)) return 0;
    return (p.avgSellPrice - p.avgBuyPrice) * p.sellQty - (p.sellFees || 0);
  }

  function dongHTML(p) {
    var cur = curPrice(p);
    var giaHien = cur !== null ? cur : p.avgBuyPrice;
    var lechPct = cur !== null && p.avgBuyPrice > 0
      ? ((cur - p.avgBuyPrice) / p.avgBuyPrice) * 100
      : null;
    var qtySpread = p.status === 'open' ? p.holdingQty : p.sellQty;
    var chenh = chenhLechTicker(p, giaHien, qtySpread);
    var moiCp = qtySpread > 0 ? chenh / qtySpread : 0;
    var coBan = p.sellQty > 0 && p.avgSellPrice > 0;
    var chenhBan = coBan ? chenhLechBanTicker(p) : 0;
    var moiCpBan = coBan ? chenhBan / p.sellQty : 0;

    var moRong = !!state.expanded[p.key];
    var lai = p.netPnl;

    var html = '<tr class="ticker-row' + (moRong ? ' is-open' : '') + '" data-ticker-row data-ticker="' + esc(p.key) + '">';

    html += '<td><div class="cell-ticker">' +
      '<button class="ticker-toggle' + (moRong ? ' is-open' : '') + '" type="button" data-toggle-ticker="' + esc(p.key) + '" ' +
      'aria-expanded="' + (moRong ? 'true' : 'false') + '" aria-label="' + (moRong ? 'Thu gọn' : 'Mở rộng') + ' chi tiết ' + esc(nhanDot(p)) + '">' +
      '<svg viewBox="0 0 24 24"><polyline points="9 18 15 12 9 6"></polyline></svg></button>' +
      '<span class="cell-ticker__text"><b>' + esc(p.ticker) + '</b>' +
      '<span class="sub">' + (p.dotCount > 1 ? 'Đợt ' + p.dot + ' · ' : '') + p.txCount + ' lệnh</span></span>' +
      '</div></td>';

    html += '<td><span class="status-pill status-pill--' + (p.status === 'open' ? 'open' : 'closed') + '">' +
      '<i></i>' + (p.status === 'open' ? 'Đang giữ' : 'Đã chốt') + '</span></td>';

    html += '<td class="ta-r qty-cell">' + soGon(p.buyQty) + ' / ' + soGon(p.sellQty) +
      '<span class="sub">giữ ' + soGon(p.holdingQty) + '</span></td>';

    html += '<td class="ta-r cell-num">' + (p.avgBuyPrice ? soGon(p.avgBuyPrice) : '—') + '</td>';

    html += '<td class="ta-r cell-num"><span class="price-cell" data-gia="' + esc(p.ticker) + '" title="Bấm để nhập giá thủ công">' +
      (giaHien ? soGon(giaHien) : '—') + '</span>' +
      (qtySpread
        ? '<span class="sub ' + (chenh > 0 ? 'pos' : chenh < 0 ? 'neg' : '') + '">' + dauTien(moiCp) + '/CP</span>'
        : '') +
      (lechPct !== null
        ? '<span class="sub ' + (lechPct > 0 ? 'pos' : lechPct < 0 ? 'neg' : '') + '">' + phanTram(lechPct) + '</span>'
        : '') + '</td>';

    html += '<td class="ta-r cell-num">' + (p.buyCost ? soGon(p.buyCost) : '—') + '</td>';

    html += '<td class="ta-r cell-num ' + (chenh > 0 ? 'pos' : chenh < 0 ? 'neg' : 'muted') + '">' +
      (qtySpread ? dauTien(chenh) : '—') +
      (qtySpread ? '' : '<span class="sub">không còn vị thế</span>') + '</td>';

    html += '<td class="ta-r cell-num">' + (p.refOrSellPrice ? soGon(p.refOrSellPrice) : '—') + '</td>';

    html += '<td class="ta-r cell-num">' + (p.sellCost ? soGon(p.sellCost) : '—') + '</td>';

    html += '<td class="ta-r cell-num ' + (coBan ? (chenhBan > 0 ? 'pos' : chenhBan < 0 ? 'neg' : 'muted') : 'muted') + '">' +
      (coBan
        ? dauTien(chenhBan) + '<span class="sub">' + dauTien(moiCpBan) + '/CP</span>'
        : '—') + '</td>';

    html += '<td class="ta-r cell-num ' + (lai > 0 ? 'pos' : lai < 0 ? 'neg' : 'muted') + '"><b>' +
      dauTien(lai) + ' ₫</b><span class="sub">' +
      (p.status === 'open' ? (p.theoKyVong ? 'gồm kỳ vọng' : 'theo giá hiện tại') : 'đã chốt') + '</span></td>';

    html += '<td class="ta-r cell-num ' + (p.roiPct > 0 ? 'pos' : p.roiPct < 0 ? 'neg' : 'muted') + '">' +
      phanTram(p.roiPct) + '</td>';

    html += '</tr>';

    if (moRong) {
      html += '<tr class="detail-row"><td colspan="12">' + chiTietHTML(p) + '</td></tr>';
    }
    return html;
  }

  function chiTietHTML(p) {
    var list = p.list.slice().sort(function (a, b) {
      return String(a.tx_date || '').localeCompare(String(b.tx_date || ''));
    });

    var dong = list.map(function (r) {
      var qty = so(r.quantity);
      var donVi = (r.action === 'Mua' || r.action === 'Bán') ? soGon(qty) + ' CP'
        : (r.action === 'Cổ tức' && qty > 0) ? soGon(qty) + ' CP' : '—';
      var gia = so(r.unit_price) ? soGon(r.unit_price) + ' ₫' : '—';
      var phiSo = so(r.fee_amount);
      var phi = phiSo
        ? soGon(phiSo) + ' ₫' + (qty > 0 ? ' (' + soPhan(phiSo / qty) + ' ₫/CP)' : '')
        : '—';
      var thanh = so(r.total_amount) ? soGon(r.total_amount) + ' ₫' : '—';
      return '<li>' +
        '<span class="tx-date">' + esc(ngayHien(r.tx_date)) + '</span>' +
        '<span class="tx-action" data-act="' + esc(r.action) + '">' + esc(r.action) + '</span>' +
        '<span class="tx-detail">' + donVi + ' · giá ' + gia + ' · phí ' + phi + '</span>' +
        '<span class="tx-total">' + thanh + '</span>' +
        '</li>';
    }).join('');

    return '<ul class="tx-list">' + dong + '</ul>';
  }

  function renderTable(ds) {
    var tbody = $('#report-tbody');
    if (!ds.length) {
      tbody.innerHTML = '<tr><td colspan="12" class="empty"><b>Chưa có mã cổ phiếu nào</b>Thử đổi bộ lọc hoặc khoảng ngày.</td></tr>';
      $('#report-total-spread').textContent = '0 ₫';
      $('#report-total-spread').className = 'ta-r mono';
      $('#report-total-spread-sell').textContent = '0 ₫';
      $('#report-total-spread-sell').className = 'ta-r mono';
      $('#report-count').textContent = '0 mã';
      return;
    }

    var tongChenh = 0;
    var tongChenhBan = 0;
    ds.forEach(function (p) {
      var cur = curPrice(p);
      var giaHien = cur !== null ? cur : p.avgBuyPrice;
      var qty = p.status === 'open' ? p.holdingQty : p.sellQty;
      tongChenh += chenhLechTicker(p, giaHien, qty);
      tongChenhBan += chenhLechBanTicker(p);
    });

    tbody.innerHTML = ds.map(dongHTML).join('');

    var el = $('#report-total-spread');
    el.textContent = dauTien(tongChenh) + ' ₫';
    el.className = 'ta-r mono ' + (tongChenh > 0 ? 'pos' : tongChenh < 0 ? 'neg' : '');

    var elBan = $('#report-total-spread-sell');
    elBan.textContent = dauTien(tongChenhBan) + ' ₫';
    elBan.className = 'ta-r mono ' + (tongChenhBan > 0 ? 'pos' : tongChenhBan < 0 ? 'neg' : '');

    $('#report-count').textContent = ds.length + ' / ' + state.all.length + ' mã/đợt';
  }

  function renderNote() {
    $('#report-price-note').textContent = '';
  }

  function renderTatCa() {
    state.all = gop();
    renderRail(state.all);

    var theoTrangThai = state.status
      ? state.all.filter(function (p) { return p.status === state.status; })
      : state.all;

    renderKPI(theoTrangThai);
    renderChart(theoTrangThai);
    renderHighlights(theoTrangThai);
    renderAssetMix(theoTrangThai);
    renderMonthlyFlow();
    renderTable(locThem(sapXep(theoTrangThai.slice())));
    renderNote();
  }

  /* ------------------------------ Nạp dữ liệu ------------------------------ */
  function nap() {
    return goiAPI(API.data).then(function (kq) {
      if (!kq.ok) throw new Error(kq.error || 'Không đọc được dữ liệu.');
      state.records = kq.records || [];
      state.prices = kq.prices || {};
      state.meta = kq.meta || {};
      var dsAct = [];
      state.records.forEach(function (r) {
        if (r.category === 'Cổ phiếu' && dsAct.indexOf(r.action) < 0) dsAct.push(r.action);
      });
      var chonHanhDong = $('#report-action-filter');
      chonHanhDong.innerHTML = '<option value="">Mọi hành động</option>' + dsAct.map(function (a) {
        return '<option value="' + esc(a) + '">' + esc(a) + '</option>';
      }).join('');
      chonHanhDong.value = state.action;
      renderTatCa();
    }).catch(function (e) {
      toast('<b>Không tải được dữ liệu.</b><br>' + esc(e.message), 'loi');
    });
  }

  /* -------------------------------- Hành vi -------------------------------- */
  var PNL_QUYEN = window.PNL_QUYEN || {};
  function coQuyen(cot) { return !!PNL_QUYEN[cot]; }

  function lamMoiGia() {
    if (!coQuyen('can_edit')) return;
    var nut = $('#refresh-prices-btn');
    nut.disabled = true;
    nut.textContent = 'Đang lấy giá…';

    goiAPI(API.refresh, { method: 'POST', body: '{}' }).then(function (kq) {
      if (kq.prices) state.prices = kq.prices;
      if (!kq.ok) {
        toast('<b>Chưa lấy được giá tự động.</b><br>' + esc(kq.error || '') +
          '<br><span style="opacity:.8">Bạn vẫn có thể bấm vào ô giá để nhập tay.</span>', 'canh-bao');
        renderTatCa();
        return;
      }
      var soLoi = kq.lỗi ? Object.keys(kq.lỗi).length : 0;
      toast('Đã cập nhật giá ' + (kq.cập_nhật || []).length + ' mã.' +
        (soLoi ? ' ' + soLoi + ' mã lỗi.' : ''), soLoi ? 'canh-bao' : 'ok');
      renderTatCa();
    }).catch(function (e) {
      toast(esc(e.message), 'loi');
    }).then(function () {
      nut.disabled = false;
      nut.innerHTML = '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><use href="#i-refresh"></use></svg>Làm mới giá';
    });
  }

  function suaGiaTaiCho(span) {
    if (!coQuyen('can_edit')) return;
    var ma = span.dataset.gia;
    var p = state.prices[ma] || {};
    var cu = p.current_price ? dinhDangSo(Math.round(p.current_price), 0) : '';
    var o = document.createElement('span');
    o.className = 'gia-nhap';
    o.innerHTML = '<input type="text" inputmode="numeric" data-so="1" data-thap-phan="0" value="' + esc(cu) +
      '" aria-label="Giá ' + esc(ma) + '">';
    span.replaceWith(o);
    var inp = o.querySelector('input');
    if (window.SoDinhDang) window.SoDinhDang.gan(inp);
    inp.focus();
    inp.select();

    function huy() { o.replaceWith(span); }

    function luu() {
      var gia = so(inp.value);
      if (gia <= 0) return huy();
      goiAPI(API.prices, { method: 'PUT', body: JSON.stringify({ ticker: ma, current_price: gia }) })
        .then(function (kq) {
          if (!kq.ok) return toast(kq.error || 'Không lưu được giá.', 'loi');
          state.prices = kq.prices;
          toast('Đã lưu giá <b>' + esc(ma) + '</b> = ' + tien(gia) + '.', 'ok');
          renderTatCa();
        });
    }

    inp.addEventListener('keydown', function (e) {
      if (e.key === 'Enter') { e.preventDefault(); luu(); }
      if (e.key === 'Escape') huy();
    });
    inp.addEventListener('blur', huy);
  }

  function dongRail() {
    $('#category-rail').classList.remove('is-open');
    $('#rail-overlay').classList.remove('is-open');
  }

  function ganSuKien() {
    $('#hom-nay').textContent = ngayHien(homNayISO());

    var statusFilter = $('#status-filter');
    if (statusFilter) {
      statusFilter.addEventListener('click', function (e) {
        var nut = e.target.closest('[data-status]');
        if (!nut) return;
        state.status = nut.dataset.status;
        $$('[data-status]', statusFilter).forEach(function (x) {
          x.classList.toggle('is-active', x === nut);
        });
        dongRail();
        renderTatCa();
      });
    }

    var henTimer = null;
    $('#report-search').addEventListener('input', function (e) {
      clearTimeout(henTimer);
      var v = e.target.value;
      henTimer = setTimeout(function () { state.search = v; renderTatCa(); }, 120);
    });

    $('#report-action-filter').addEventListener('change', function (e) {
      state.action = e.target.value;
      renderTatCa();
    });

    $('#report-sort').addEventListener('change', function (e) {
      state.sort = e.target.value;
      renderTatCa();
    });

    var tu = $('#rep-date-from');
    var den = $('#rep-date-to');
    if (typeof flatpickr === 'function') {
      flatpickr(tu, { dateFormat: 'Y/m/d', allowInput: true, disableMobile: true });
      flatpickr(den, { dateFormat: 'Y/m/d', allowInput: true, disableMobile: true });
    }
    tu.addEventListener('change', function () { state.from = tu.value; renderTatCa(); });
    den.addEventListener('change', function () { state.to = den.value; renderTatCa(); });
    $('#rep-date-clear').addEventListener('click', function () {
      tu.value = ''; den.value = ''; state.from = ''; state.to = '';
      renderTatCa();
    });

    var nutGia = $('#refresh-prices-btn');
    if (nutGia) {
      nutGia.hidden = !coQuyen('can_edit');
      nutGia.addEventListener('click', lamMoiGia);
    }

    $('#report-tbody').addEventListener('click', function (e) {
      var nut = e.target.closest('[data-toggle-ticker]');
      if (nut) {
        var khoa = nut.dataset.toggleTicker;
        state.expanded[khoa] = !state.expanded[khoa];
        renderTatCa();
        return;
      }
      var gia = e.target.closest('[data-gia]');
      if (gia) suaGiaTaiCho(gia);
    });

    $('#mobile-rail-toggle').addEventListener('click', function () {
      $('#category-rail').classList.add('is-open');
      $('#rail-overlay').classList.add('is-open');
    });
    $('#rail-close').addEventListener('click', dongRail);
    $('#rail-overlay').addEventListener('click', dongRail);

    $$('[data-chua-xay]').forEach(function (a) {
      a.addEventListener('click', function (e) {
        e.preventDefault();
        toast('Màn hình <b>' + esc(a.dataset.chuaXay) + '</b> chưa được xây dựng.', 'canh-bao');
      });
    });
  }

  document.addEventListener('DOMContentLoaded', function () {
    ganSuKien();
    nap();
  });
})();
