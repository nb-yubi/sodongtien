/* ==========================================================================
   File: static/thongketaisan.js
   Menu Thống Kê Tài Sản — dashboard dạng Power BI.
   Nguồn dữ liệu: /sodautu/thong-ke-tai-san/api/data (cùng nguồn với Báo cáo
   lời lỗ cổ phiếu: investment_transactions kênh Cổ phiếu + stock_market_prices).
   ========================================================================== */
(function () {
  'use strict';

  var GOC = (window.TKT_GOC || '/sodautu/thong-ke-tai-san').replace(/\/+$/, '');
  var DATA_GOC = (window.TKT_DATA_GOC || '/sodautu').replace(/\/+$/, '');
  var API = {
    data: GOC + '/api/data',
    refresh: DATA_GOC + '/api/prices/refresh',
    prices: DATA_GOC + '/api/prices'
  };
  var QUYEN = window.TKT_QUYEN || {};

  var state = {
    records: [],
    prices: {},
    meta: null,
    loaded: false,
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
      /* giữ dấu chấm thập phân */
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

  function phanTram(n, dau) {
    var s = new Intl.NumberFormat('vi-VN', { maximumFractionDigits: 1 }).format(Math.abs(n));
    return (dau === false ? '' : (n > 0 ? '+' : n < 0 ? '-' : '')) + s + '%';
  }

  function dauTien(n) {
    return (n > 0 ? '+' : n < 0 ? '−' : '') + soGon(Math.abs(n));
  }

  function tienLaiLo(n) {
    if (n === null || n === undefined) return '—';
    return (n > 0 ? '+' : n < 0 ? '−' : '') + tien(Math.abs(n));
  }

  function tienGon(n) {
    var a = Math.abs(n);
    if (a >= 1e9) return new Intl.NumberFormat('vi-VN', { maximumFractionDigits: 2 }).format(n / 1e9) + ' tỷ ₫';
    if (a >= 1e6) return new Intl.NumberFormat('vi-VN', { maximumFractionDigits: 1 }).format(n / 1e6) + ' tr ₫';
    return soGon(n) + ' ₫';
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

  function pad2(n) { return ('0' + n).slice(-2); }

  function dinhDangNgay(d) {
    return d.getFullYear() + '/' + pad2(d.getMonth() + 1) + '/' + pad2(d.getDate());
  }

  function luiThang(d, soThang) {
    var y = d.getFullYear();
    var m = d.getMonth() - soThang;
    var ngay = d.getDate();
    var dauThang = new Date(y, m, 1);
    var soNgay = new Date(dauThang.getFullYear(), dauThang.getMonth() + 1, 0).getDate();
    dauThang.setDate(Math.min(ngay, soNgay));
    return dauThang;
  }

  function esc(s) {
    return String(s === null || s === undefined ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }

  function toast(thongBao, loai) {
    var hop = $('#toast-wrap');
    if (!hop) return;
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

  function curPrice(p) {
    var q = state.prices[p.ticker];
    var gia = q ? so(q.current_price) : 0;
    return gia > 0 ? gia : null;
  }

  /* --------------------------- Tính theo mã / đợt --------------------------- */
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
        if (r.action === 'Cổ tức' && qty > 0 && so(r.total_amount) === 0) {
          buyQty += qty;
        } else {
          realizedRef += so(r.total_amount);
        }
      }
    });

    list.forEach(function (r) {
      if (r.action === 'Mua' && so(r.ref_price) > 0) {
        target += (so(r.ref_price) - so(r.unit_price)) * so(r.quantity) - so(r.fee_amount);
      }
    });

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

  function sapXep(ds) {
    var s = state.sort;
    ds.sort(function (a, b) {
      if (s === 'ticker-asc') return a.ticker.localeCompare(b.ticker) || b.dot - a.dot;
      if (s === 'cost-desc') return (b.buyCost - a.buyCost) || a.ticker.localeCompare(b.ticker) || b.dot - a.dot;
      if (s === 'pnl-asc') return (a.netPnl - b.netPnl) || a.ticker.localeCompare(b.ticker) || b.dot - a.dot;
      if (s === 'pnl-desc') return (b.netPnl - a.netPnl) || a.ticker.localeCompare(b.ticker) || b.dot - a.dot;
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

  function tienMatCoPhieu() {
    return state.meta && state.meta.channel_cash_balances
      ? so(state.meta.channel_cash_balances['Cổ phiếu'] || 0) : 0;
  }

  /* ------------------------------- Render ------------------------------- */
  function renderRail(ds) {
    var thang = ds.filter(function (p) { return p.netPnl > 0; }).length;
    var pctThang = ds.length ? Math.round((thang / ds.length) * 100) : 0;
    $('#rail-win-rate').textContent = pctThang + '%';
    $('#rail-win-bar').style.width = pctThang + '%';
    $('#rail-loss-bar').style.width = (100 - pctThang) + '%';
  }

  function renderStatusCounts(all) {
    var open = all.filter(function (p) { return p.status === 'open'; }).length;
    var closed = all.length - open;
    $$('[data-status-count]').forEach(function (el) {
      var k = el.dataset.statusCount;
      el.textContent = k === 'all' ? all.length : k === 'open' ? open : closed;
    });
  }

  function renderKPI(ds) {
    var cp = thongKeCoPhieu(ds);

    $('#kpi-invested-capital').textContent = tien(cp.vonDauTu);
    $('#kpi-market-value').textContent = cp.giaTriThiTruong === null ? '—' : tien(cp.giaTriThiTruong);
    $('#kpi-unrealized').textContent = tienLaiLo(cp.laiLoChuaChot);
    $('#kpi-realized').textContent = tienLaiLo(cp.laiLoDaChot);
    $('#kpi-total-pnl').textContent = tienLaiLo(cp.tongLaiLo);

    var cash = tienMatCoPhieu();
    $('#kpi-cash').textContent = tien(cash);

    $('#kpi-market-value-meta').textContent = cp.giaTriThiTruong === null
      ? 'Thiếu giá hiện tại của mã đang giữ' : 'Giá hiện tại × SL đang giữ';
    $('#kpi-unrealized-meta').textContent = cp.phanTramChuaChot === null
      ? 'Chưa đủ dữ liệu để tính tỷ lệ' : phanTram(cp.phanTramChuaChot);
    $('#kpi-realized-meta').textContent = 'Σ (tiền bán − giá vốn − phí)';
    $('#kpi-total-pnl-meta').textContent = cp.tongLaiLo === null
      ? 'Chưa đủ dữ liệu để tính tổng lãi/lỗ' : 'Chưa chốt + Đã chốt';
    $('#kpi-cash-meta').textContent = cash > 0
      ? 'Số dư kênh Cổ phiếu chưa đầu tư' : 'Chưa có tiền mặt trong kênh Cổ phiếu';

    [['kpi-unrealized', cp.laiLoChuaChot], ['kpi-realized', cp.laiLoDaChot], ['kpi-total-pnl', cp.tongLaiLo]]
      .forEach(function (x) {
        var el = $('#' + x[0]);
        if (!el) return;
        el.className = 'kpi__value' + (x[1] > 0 ? ' pos' : x[1] < 0 ? ' neg' : '');
      });
  }

  var MAU_DONUT = ['#1b4965', '#0f766e', '#6d28d9', '#b45309', '#be123c', '#0369a1', '#4d7c0f', '#9333ea', '#c2410c', '#0e7490', '#475569', '#a16207'];

  function renderDonut(ds) {
    var hop = $('#tkt-donut');
    var map = {};
    var thieuGia = false;
    ds.forEach(function (p) {
      if (!(p.holdingQty > 0)) return;
      var gia = curPrice(p);
      var gt;
      if (gia === null) {
        thieuGia = true;
        gt = p.holdingCost || 0;
      } else {
        gt = gia * p.holdingQty;
      }
      map[p.ticker] = (map[p.ticker] || 0) + gt;
    });

    var items = Object.keys(map).map(function (ma) {
      return { label: ma, value: map[ma], laTienMat: false };
    }).filter(function (it) { return it.value > 0; });

    var cash = tienMatCoPhieu();
    if (cash > 0) items.push({ label: 'Tiền mặt', value: cash, laTienMat: true });

    items.sort(function (a, b) { return b.value - a.value || a.label.localeCompare(b.label); });

    var total = items.reduce(function (s, it) { return s + it.value; }, 0);
    if (!items.length || total <= 0) {
      hop.innerHTML = '<div class="chart__empty">Chưa có tài sản cổ phiếu hoặc tiền mặt để hiển thị.</div>';
      $('#tkt-donut-hint').textContent = 'Cơ cấu theo giá trị thị trường hiện tại';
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
        '<svg class="donut-svg" viewBox="0 0 180 180" role="img" aria-label="Cơ cấu tài sản theo giá trị thị trường">' +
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

    $('#tkt-donut-hint').textContent = items.length + ' phần · theo giá trị thị trường' +
      (thieuGia ? ' · có mã thiếu giá, tạm tính theo giá vốn' : '');
  }

  function renderBarChart(ds) {
    var hop = $('#tkt-bar-chart');
    if (!ds.length) {
      hop.innerHTML = '<div class="chart__empty">Chưa có dữ liệu cổ phiếu trong khoảng đã chọn.</div>';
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
        '<span class="tkt-bar-ticker" title="' + esc(nhanDot(p)) + '">' + esc(nhanDot(p)) + '</span>' +
        '<span class="tkt-bar-track">' +
          (p.netPnl !== 0
            ? '<span class="tkt-bar-fill tkt-bar-fill--' + loai + '" style="width:' + w + '%"></span>'
            : '') +
        '</span>' +
        '<span class="tkt-bar-val ' + (loai === 'zero' ? 'muted' : loai) + '">' +
          dauTien(p.netPnl) + ' ₫</span>' +
        '</div>';
    }).join('');

    $('#tkt-bar-hint').textContent = ds.length + ' mã/đợt · giảm dần theo lời / lỗ ròng';
  }

  function renderFlowChart(ds) {
    var hop = $('#tkt-flow-chart');
    var map = {};

    ds.forEach(function (p) {
      (p.list || []).forEach(function (r) {
        var ngay = String(r.tx_date || '').slice(0, 10);
        if (!ngay) return;
        var thang = ngay.slice(0, 7);
        var amt = so(r.total_amount);
        var act = String(r.action || '');
        if (!map[thang]) map[thang] = { vao: 0, ra: 0 };
        if (act === 'Mua') {
          map[thang].ra += amt || so(r.quantity) * so(r.unit_price);
        } else if (act === 'Bán') {
          map[thang].vao += amt;
        } else if (act === 'Cổ tức' || act === 'Nhận lãi') {
          if (amt > 0) map[thang].vao += amt;
        }
      });
    });

    var thangs = Object.keys(map).sort();
    if (!thangs.length) {
      hop.innerHTML = '<div class="chart__empty">Chưa có giao dịch cổ phiếu trong phạm vi lọc.</div>';
      $('#tkt-flow-hint').textContent = 'Mua / Bán / Cổ tức & lãi';
      return;
    }

    var maxV = 1;
    var tongVao = 0, tongRa = 0;
    thangs.forEach(function (t) {
      maxV = Math.max(maxV, map[t].vao, map[t].ra);
      tongVao += map[t].vao;
      tongRa += map[t].ra;
    });

    var CAO = 136;
    var cot = thangs.map(function (t) {
      var it = map[t];
      var phan = t.split('-');
      var nhan = phan[1] + '/' + phan[0];
      var hVao = it.vao > 0 ? Math.max(2, Math.round((it.vao / maxV) * CAO)) : 0;
      var hRa = it.ra > 0 ? Math.max(2, Math.round((it.ra / maxV) * CAO)) : 0;
      var title = 'Tháng ' + nhan + '&#10;Mua (tiền ra): ' + esc(tien(it.ra)) + '&#10;Bán, cổ tức & lãi (tiền vào): ' + esc(tien(it.vao));
      return '<div class="flow-month" title="' + title + '">' +
        '<div class="flow-cols">' +
          (hRa ? '<span class="flow-col flow-col--out" style="height:' + hRa + 'px"></span>' : '') +
          (hVao ? '<span class="flow-col flow-col--in" style="height:' + hVao + 'px"></span>' : '') +
        '</div>' +
        '<span class="flow-month__label">' + nhan + '</span>' +
        '</div>';
    }).join('');

    var rong = tongVao - tongRa;
    hop.innerHTML =
      '<div class="flow-legend">' +
        '<span class="flow-legend__item"><i class="flow-legend__dot flow-legend__dot--out"></i>Mua (tiền ra)</span>' +
        '<span class="flow-legend__item"><i class="flow-legend__dot flow-legend__dot--in"></i>Bán, cổ tức &amp; lãi (tiền vào)</span>' +
      '</div>' +
      '<div class="flow-bars">' + cot + '</div>' +
      '<div class="flow-summary">' +
        '<span>Tổng tiền mua: <b>' + esc(tien(tongRa)) + '</b></span>' +
        '<span>Tổng tiền vào: <b class="pos">' + esc(tien(tongVao)) + '</b></span>' +
        '<span>Dòng tiền ròng: <b class="' + (rong > 0 ? 'pos' : rong < 0 ? 'neg' : '') + '">' +
          (rong > 0 ? '+' : rong < 0 ? '−' : '') + esc(tien(Math.abs(rong))) + '</b></span>' +
      '</div>';

    $('#tkt-flow-hint').textContent = thangs.length + ' tháng · Mua / Bán / Cổ tức & lãi';
  }

  function renderHighlights(ds) {
    if (!ds.length) {
      $('#highlight-best-ticker').textContent = '—';
      $('#highlight-best-val').textContent = '—';
      $('#highlight-worst-ticker').textContent = '—';
      $('#highlight-worst-val').textContent = '—';
      $('#highlight-tx-count').textContent = '0';
      $('#highlight-win-pct').textContent = '0%';
      $('#highlight-fee-total').textContent = '0 ₫';
      $('#highlight-position-count').textContent = '0 đang giữ · 0 đã chốt';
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

    var txMua = 0, txBan = 0, thang = 0, phi = 0, open = 0, closed = 0;
    ds.forEach(function (p) {
      txMua += p.txMua;
      txBan += p.txBan;
      phi += p.fees || 0;
      if (p.netPnl > 0) thang++;
      if (p.status === 'open') open++; else closed++;
    });

    $('#highlight-tx-count').textContent = (txMua + txBan) + ' (' + txMua + ' mua · ' + txBan + ' bán)';
    $('#highlight-win-pct').textContent = Math.round((thang / ds.length) * 100) + '%';
    $('#highlight-fee-total').textContent = tien(phi);
    $('#highlight-position-count').textContent = open + ' đang giữ · ' + closed + ' đã chốt';
  }

  function chenhLechTicker(p, giaHien, qty) {
    if (!qty) return 0;
    return (giaHien - p.avgBuyPrice) * qty - (p.fees || 0);
  }

  function chenhLechBanTicker(p) {
    if (!(p.sellQty > 0) || !(p.avgSellPrice > 0)) return 0;
    return (p.avgSellPrice - p.avgBuyPrice) * p.sellQty - (p.sellFees || 0);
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

    html += '<td class="ta-r cell-num"><span class="price-cell">' +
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

  function renderTable(ds) {
    var tbody = $('#tkt-tbody');
    if (!ds.length) {
      tbody.innerHTML = '<tr><td colspan="12" class="empty"><b>Chưa có mã cổ phiếu nào</b>Thử đổi bộ lọc hoặc khoảng ngày.</td></tr>';
      ['tkt-total-spread', 'tkt-total-spread-sell'].forEach(function (id) {
        var el = $('#' + id);
        el.textContent = '0 ₫';
        el.className = 'ta-r mono';
      });
      $('#tkt-count').textContent = '0 mã/đợt';
      $('#tkt-table-count').textContent = '0 mã/đợt';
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

    var el = $('#tkt-total-spread');
    el.textContent = dauTien(tongChenh) + ' ₫';
    el.className = 'ta-r mono ' + (tongChenh > 0 ? 'pos' : tongChenh < 0 ? 'neg' : '');

    var elBan = $('#tkt-total-spread-sell');
    elBan.textContent = dauTien(tongChenhBan) + ' ₫';
    elBan.className = 'ta-r mono ' + (tongChenhBan > 0 ? 'pos' : tongChenhBan < 0 ? 'neg' : '');

    var dem = ds.length + ' / ' + state.all.length + ' mã/đợt';
    $('#tkt-count').textContent = dem;
    $('#tkt-table-count').textContent = dem;
  }

  function renderTatCa() {
    state.all = gop();
    renderStatusCounts(state.all);

    var ds = state.all;
    if (state.status) {
      ds = ds.filter(function (p) { return p.status === state.status; });
    }
    ds = locThem(ds);

    renderRail(ds);
    renderKPI(ds);
    renderDonut(ds);
    renderBarChart(ds);
    renderFlowChart(ds);
    renderHighlights(ds);
    renderTable(sapXep(ds.slice()));
  }

  /* ------------------------------ Nạp dữ liệu ------------------------------ */
  function napHanhDong() {
    var chon = $('#tkt-action-filter');
    var dsAct = [];
    state.records.forEach(function (r) {
      if (r.category === 'Cổ phiếu' && dsAct.indexOf(r.action) < 0) dsAct.push(r.action);
    });
    if (state.action && dsAct.indexOf(state.action) < 0) state.action = '';
    chon.innerHTML = '<option value="">Mọi hành động</option>' + dsAct.map(function (a) {
      return '<option value="' + esc(a) + '">' + esc(a) + '</option>';
    }).join('');
    chon.value = state.action;
  }

  function nap(laTaiLai) {
    var nut = $('#tkt-reload-btn');
    if (nut && laTaiLai) nut.disabled = true;
    return goiAPI(API.data).then(function (kq) {
      if (!kq.ok) throw new Error(kq.error || 'Không đọc được dữ liệu.');
      state.records = kq.records || [];
      state.prices = kq.prices || {};
      state.meta = kq.meta || {};
      state.loaded = true;
      napHanhDong();
      renderTatCa();
      if (laTaiLai) toast('Đã tải lại dữ liệu mới nhất.', 'ok');
    }).catch(function (e) {
      toast('<b>Không tải được dữ liệu.</b><br>' + esc(e.message), 'loi');
      if (!state.loaded) {
        $('#tkt-tbody').innerHTML = '<tr><td colspan="12" class="empty"><b>Không tải được dữ liệu</b>' +
          esc(e.message) + '</td></tr>';
      }
    }).then(function () {
      if (nut && laTaiLai) nut.disabled = false;
    });
  }

  /* -------------------------------- Hành vi -------------------------------- */
  function coQuyen(cot) { return !!QUYEN[cot]; }

  function lamMoiGia() {
    if (!coQuyen('can_edit')) return;
    var nut = $('#tkt-refresh-prices-btn');
    nut.disabled = true;
    nut.innerHTML = '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><use href="#i-refresh"></use></svg>Đang lấy giá…';

    goiAPI(API.refresh, { method: 'POST', body: '{}' }).then(function (kq) {
      if (kq.prices) state.prices = kq.prices;
      if (!kq.ok) {
        toast('<b>Chưa lấy được giá tự động.</b><br>' + esc(kq.error || ''), 'canh-bao');
        renderTatCa();
        return;
      }
      var soLoi = kq['lỗi'] ? Object.keys(kq['lỗi']).length : 0;
      var dsCapNhat = Array.isArray(kq['cập_nhật']) ? kq['cập_nhật'] : (Array.isArray(kq['cập nhật']) ? kq['cập nhật'] : []);
      toast('Đã cập nhật giá ' + dsCapNhat.length + ' mã.' +
        (soLoi ? ' ' + soLoi + ' mã lỗi.' : ''), soLoi ? 'canh-bao' : 'ok');
      renderTatCa();
    }).catch(function (e) {
      toast(esc(e.message), 'loi');
    }).then(function () {
      nut.disabled = false;
      nut.innerHTML = '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><use href="#i-refresh"></use></svg>Làm mới giá';
    });
  }

  function datNgay(inp, val) {
    inp.value = val;
    if (inp._flatpickr) {
      try {
        inp._flatpickr.setDate(val || null, false);
      } catch (e) { /* bỏ qua */ }
      inp.value = val;
    }
  }

  function boChipNhanh() {
    $$('.chip-btn[data-range]').forEach(function (x) { x.classList.remove('is-active'); });
  }

  function dongRail() {
    $('#category-rail').classList.remove('is-open');
    $('#rail-overlay').classList.remove('is-open');
  }

  function ganSuKien() {
    $('#hom-nay').textContent = ngayHien(homNayISO());

    var statusGroup = $('.seg-group');
    if (statusGroup) {
      statusGroup.addEventListener('click', function (e) {
        var nut = e.target.closest('[data-status]');
        if (!nut) return;
        state.status = nut.dataset.status;
        $$('[data-status]', statusGroup).forEach(function (x) {
          x.classList.toggle('is-active', x === nut);
        });
        renderTatCa();
      });
    }

    var henTimer = null;
    var oTim = $('#tkt-search');
    oTim.addEventListener('input', function () {
      clearTimeout(henTimer);
      var v = oTim.value;
      henTimer = setTimeout(function () { state.search = v; renderTatCa(); }, 120);
    });

    $('#tkt-action-filter').addEventListener('change', function (e) {
      state.action = e.target.value;
      renderTatCa();
    });

    $('#tkt-sort').addEventListener('change', function (e) {
      state.sort = e.target.value;
      renderTatCa();
    });

    var tu = $('#tkt-date-from');
    var den = $('#tkt-date-to');
    function dongBoNgay() {
      var f = tu.value || '';
      var t = den.value || '';
      if (state.from === f && state.to === t) return;
      state.from = f;
      state.to = t;
      boChipNhanh();
      renderTatCa();
    }
    if (typeof flatpickr === 'function') {
      var cfg = { dateFormat: 'Y/m/d', allowInput: true, disableMobile: true, onChange: dongBoNgay };
      flatpickr(tu, cfg);
      flatpickr(den, cfg);
    }
    tu.addEventListener('change', dongBoNgay);
    den.addEventListener('change', dongBoNgay);

    $('#tkt-date-clear').addEventListener('click', function () {
      datNgay(tu, '');
      datNgay(den, '');
      state.from = '';
      state.to = '';
      boChipNhanh();
      renderTatCa();
    });

    $$('.chip-btn[data-range]').forEach(function (nut) {
      nut.addEventListener('click', function () {
        var kieu = nut.dataset.range;
        boChipNhanh();
        nut.classList.add('is-active');
        if (kieu === 'all') {
          datNgay(tu, '');
          datNgay(den, '');
          state.from = '';
          state.to = '';
        } else {
          var soThang = kieu === '1m' ? 1 : kieu === '3m' ? 3 : 6;
          var homNay = new Date();
          var tuNgay = luiThang(homNay, soThang);
          var f = dinhDangNgay(tuNgay);
          var t = dinhDangNgay(homNay);
          datNgay(tu, f);
          datNgay(den, t);
          state.from = f;
          state.to = t;
        }
        renderTatCa();
      });
    });

    $('#tkt-reset-filters').addEventListener('click', function () {
      state.search = '';
      state.action = '';
      state.status = '';
      state.from = '';
      state.to = '';
      state.expanded = {};
      oTim.value = '';
      $('#tkt-action-filter').value = '';
      datNgay(tu, '');
      datNgay(den, '');
      boChipNhanh();
      if (statusGroup) {
        $$('[data-status]', statusGroup).forEach(function (x) {
          x.classList.toggle('is-active', x.dataset.status === '');
        });
      }
      renderTatCa();
    });

    $('#tkt-reload-btn').addEventListener('click', function () { nap(true); });

    var nutGia = $('#tkt-refresh-prices-btn');
    if (nutGia) {
      nutGia.hidden = !coQuyen('can_edit');
      nutGia.addEventListener('click', lamMoiGia);
    }

    $('#tkt-tbody').addEventListener('click', function (e) {
      var nut = e.target.closest('[data-toggle-ticker]');
      if (!nut) return;
      var khoa = nut.dataset.toggleTicker;
      state.expanded[khoa] = !state.expanded[khoa];
      renderTatCa();
    });

    $('#mobile-rail-toggle').addEventListener('click', function () {
      $('#category-rail').classList.add('is-open');
      $('#rail-overlay').classList.add('is-open');
    });
    $('#rail-close').addEventListener('click', dongRail);
    $('#rail-overlay').addEventListener('click', dongRail);
  }

  document.addEventListener('DOMContentLoaded', function () {
    ganSuKien();
    nap();
  });
})();
