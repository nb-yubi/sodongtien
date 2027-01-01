/* ==========================================================================
   File: static/thongketaisan.js
   Menu Thống Kê Tài Sản — dashboard dạng Power BI tổng hợp 4 kênh đầu tư:
   Cổ phiếu, Tiết kiệm, Chứng chỉ quỹ, Tự động sinh lời.
   Nguồn dữ liệu: /sodautu/thong-ke-tai-san/api/data
   (investment_transactions + stock_market_prices).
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

  var KENH_DAU_TU = ['Cổ phiếu', 'Tiết kiệm', 'Chứng chỉ quỹ', 'Tự động sinh lời'];
  /* Đủ 5 nhóm như Phân bổ vốn ở Sổ giao dịch, kể cả nhóm 0% / Tiền mặt. */
  var NHOM_TAT_CA = ['Cổ phiếu', 'Tiết kiệm', 'Chứng chỉ quỹ', 'Tự động sinh lời', 'Tiền mặt'];
  var MAU_KENH = {
    'Cổ phiếu': '#1b4965',
    'Tiết kiệm': '#0f766e',
    'Chứng chỉ quỹ': '#6d28d9',
    'Tự động sinh lời': '#b45309'
  };

  var state = {
    records: [],
    prices: {},
    meta: null,
    loaded: false,
    all: [],
    status: '',
    search: '',
    category: '',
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

  function ngayCongThang(iso, soThang) {
    var s = ngayISO(iso);
    if (!s) return '';
    var p = s.split('-');
    var nam = Number(p[0]);
    var thang = Number(p[1]) - 1 + (Number(soThang) || 0);
    var ngay = Number(p[2]);
    var ngayCuoi = new Date(nam, thang + 1, 0).getDate();
    var d = new Date(nam, thang, Math.min(ngay, ngayCuoi));
    return d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate());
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

  function tenTaiSan(r) {
    var s = String(r.asset || '').trim();
    return r.category === 'Cổ phiếu' ? s.toUpperCase() : s;
  }

  function maCua(r) {
    return tenTaiSan(r);
  }

  function curPrice(p) {
    var q = state.prices[p.ticker];
    var gia = q ? so(q.current_price) : 0;
    return gia > 0 ? gia : null;
  }

  /* --------------------------- Tính theo mã / đợt --------------------------- */
  function tinhMa(ma, list, dotIndex, dotTotal, category) {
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
      key: (category || 'Cổ phiếu') + ':' + ma + '#' + dotIndex,
      category: category || 'Cổ phiếu',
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

  /* --- Tiết kiệm: mỗi sổ (asset) là một tài sản --- */
  function tinhTietKiem(ma, list, idx) {
    var capNhat = '', ngayMoiNhat = '';
    var suKien = [], thuTu = 0, lai = 0, tongGoc = 0;

    list.forEach(function (r) {
      var ngay = String(r.tx_date || '').slice(0, 10);
      if (ngay > ngayMoiNhat) ngayMoiNhat = ngay;
      var thoiDiem = String(r.updated_at || r.created_at || ngay);
      if (thoiDiem > capNhat) capNhat = thoiDiem;

      if (r.action === 'Gửi mới') {
        var tienGui = so(r.total_amount);
        suKien.push({ ngay: ngayISO(r.tx_date), ky: so(r.term_months) || 12, thuTu: thuTu++, rutGoc: false, tien: tienGui });
        tongGoc += tienGui;
      } else if (r.action === 'Rút gốc') {
        suKien.push({ ngay: ngayISO(r.tx_date), thuTu: thuTu++, rutGoc: true, tien: so(r.total_amount) });
      }
      lai += so(r.actual_interest);
    });

    suKien.sort(function (a, b) {
      return String(a.ngay || '').localeCompare(String(b.ngay || '')) || a.thuTu - b.thuTu;
    });

    var vonHienTai = 0, vonDaTatToan = 0;
    suKien.forEach(function (sk) {
      if (sk.rutGoc) { vonDaTatToan += vonHienTai; vonHienTai = 0; }
      else { vonHienTai += sk.tien; }
    });

    var cuoi = suKien[suKien.length - 1];
    var dangGui;
    if (!cuoi) dangGui = true;
    else if (cuoi.rutGoc) dangGui = false;
    else {
      var dao = ngayCongThang(cuoi.ngay, cuoi.ky);
      dangGui = !dao || dao > homNayISO();
    }
    if (!dangGui) { vonDaTatToan += vonHienTai; vonHienTai = 0; }

    var vonDauTu = Math.round(vonHienTai);
    var laiChua = dangGui ? lai : 0;
    var laiDa = dangGui ? 0 : lai;

    return {
      key: 'Tiết kiệm:' + ma + '#' + idx,
      category: 'Tiết kiệm',
      ticker: ma,
      dot: 1,
      dotCount: 1,
      capNhat: capNhat || ngayMoiNhat,
      ngayMoiNhat: ngayMoiNhat,
      list: list,
      txCount: list.length,
      txMua: 0,
      txBan: 0,
      buyQty: 0,
      sellQty: 0,
      holdingQty: 0,
      holdingCost: vonDauTu,
      buyCost: Math.round(tongGoc),
      fees: 0,
      realized: laiDa,
      chuaChot: laiChua,
      netPnl: lai,
      status: dangGui ? 'open' : 'closed',
      roiPct: tongGoc > 0 ? (lai / tongGoc) * 100 : 0,
      theoKyVong: dangGui,
      // số liệu hiển thị chung: giá trị tài sản chỉ tính tiền gốc đang gửi,
      // lãi được tính riêng ở phần lời/lỗ (laiChuaChot / laiDaChot)
      vonDauTu: vonDauTu,
      giaTri: vonDauTu,
      laiChuaChot: laiChua,
      laiDaChot: laiDa
    };
  }

  /* --- Tự động sinh lời: mỗi ví (asset) là một tài sản --- */
  function tinhTuDong(ma, list, idx) {
    var capNhat = '', ngayMoiNhat = '';
    var vonVao = 0, vonRa = 0, lai = 0;

    list.forEach(function (r) {
      var ngay = String(r.tx_date || '').slice(0, 10);
      if (ngay > ngayMoiNhat) ngayMoiNhat = ngay;
      var thoiDiem = String(r.updated_at || r.created_at || ngay);
      if (thoiDiem > capNhat) capNhat = thoiDiem;

      var amt = so(r.total_amount);
      if (r.action === 'Nạp tiền' || r.action === 'Tái đầu tư') vonVao += amt;
      else if (r.action === 'Rút tiền') vonRa += amt;
      else if (r.action === 'Nhận lãi') lai += amt;
      if (r.action !== 'Nhận lãi') lai += so(r.actual_interest);
    });

    var soDu = Math.max(0, vonVao - vonRa);
    var vonDauTu = Math.round(soDu);
    var status = soDu > 0 ? 'open' : 'closed';

    return {
      key: 'Tự động sinh lời:' + ma + '#' + idx,
      category: 'Tự động sinh lời',
      ticker: ma,
      dot: 1,
      dotCount: 1,
      capNhat: capNhat || ngayMoiNhat,
      ngayMoiNhat: ngayMoiNhat,
      list: list,
      txCount: list.length,
      txMua: 0,
      txBan: 0,
      buyQty: 0,
      sellQty: 0,
      holdingQty: 0,
      holdingCost: vonDauTu,
      buyCost: Math.round(vonVao),
      fees: 0,
      realized: lai,
      chuaChot: 0,
      netPnl: lai,
      status: status,
      roiPct: vonVao > 0 ? (lai / vonVao) * 100 : 0,
      theoKyVong: false,
      vonDauTu: vonDauTu,
      giaTri: vonDauTu,
      laiChuaChot: 0,
      laiDaChot: lai
    };
  }

  function ganSoLieuChung(p) {
    if (p.category === 'Cổ phiếu' || p.category === 'Chứng chỉ quỹ') {
      p.vonDauTu = p.holdingQty > 0 ? Math.round(p.holdingCost || 0) : 0;
      var gia = p.holdingQty > 0 ? curPrice(p) : null;
      if (p.holdingQty > 0) {
        if (gia !== null) {
          p.giaTri = Math.round(gia * p.holdingQty);
        } else if (p.category === 'Chứng chỉ quỹ') {
          /* CCQ chưa có nguồn giá thị trường: tạm tính theo giá vốn. */
          p.giaTri = p.vonDauTu;
        } else {
          p.giaTri = null;
        }
      } else {
        p.giaTri = 0;
      }
      p.laiChuaChot = p.netPnl - p.realized;
      p.laiDaChot = p.realized;
    }
    return p;
  }

  /* Tên nhóm hiển thị khi gộp tài sản theo kênh:
     - Cổ phiếu: gộp mọi mã/đợt thành một tài sản "Cổ phiếu".
     - Tiết kiệm: gộp mọi sổ thành một tài sản "Tiết kiệm". */
  var NHOM_GOP = {
    'Cổ phiếu': 'Cổ phiếu',
    'Tiết kiệm': 'Tiết kiệm'
  };

  function gopTheoNhom(ds) {
    var gom = {};
    var ket = [];
    ds.forEach(function (p) {
      var nhan = NHOM_GOP[p.category];
      if (!nhan) { ket.push(p); return; }
      var nhom = gom[p.category];
      if (!nhom) {
        nhom = {
          key: 'nhom:' + p.category,
          category: p.category,
          ticker: nhan,
          nhomGop: true,
          dot: 1,
          dotCount: 1,
          capNhat: '',
          ngayMoiNhat: '',
          list: [],
          txCount: 0,
          txMua: 0,
          txBan: 0,
          buyQty: 0,
          sellQty: 0,
          holdingQty: 0,
          holdingCost: 0,
          buyCost: 0,
          buyFees: 0,
          sellCost: 0,
          fees: 0,
          sellFees: 0,
          realized: 0,
          target: 0,
          netPnl: 0,
          vonDauTu: 0,
          giaTri: 0,
          thieuGia: false,
          laiChuaChot: 0,
          laiDaChot: 0,
          theoKyVong: false,
          soViTri: 0,
          soDangGiu: 0,
          soDaChot: 0,
          status: 'closed'
        };
        gom[p.category] = nhom;
        ket.push(nhom);
      }
      nhom.soViTri++;
      if (p.status === 'open') { nhom.soDangGiu++; nhom.status = 'open'; }
      else nhom.soDaChot++;
      if (String(p.capNhat || '') > nhom.capNhat) nhom.capNhat = String(p.capNhat || '');
      if (String(p.ngayMoiNhat || '') > nhom.ngayMoiNhat) nhom.ngayMoiNhat = String(p.ngayMoiNhat || '');
      if (p.list && p.list.length) nhom.list = nhom.list.concat(p.list);
      nhom.txCount += p.txCount || 0;
      nhom.txMua += p.txMua || 0;
      nhom.txBan += p.txBan || 0;
      nhom.buyQty += p.buyQty || 0;
      nhom.sellQty += p.sellQty || 0;
      nhom.holdingQty += p.holdingQty || 0;
      nhom.holdingCost += p.holdingCost || 0;
      nhom.buyCost += p.buyCost || 0;
      nhom.buyFees += p.buyFees || 0;
      nhom.sellCost += p.sellCost || 0;
      nhom.fees += p.fees || 0;
      nhom.sellFees += p.sellFees || 0;
      nhom.realized += p.realized || 0;
      nhom.target += p.target || 0;
      nhom.netPnl += p.netPnl || 0;
      nhom.vonDauTu += p.vonDauTu || 0;
      if (p.giaTri === null || p.giaTri === undefined) nhom.thieuGia = true;
      else nhom.giaTri += p.giaTri || 0;
      nhom.laiChuaChot += p.laiChuaChot || 0;
      nhom.laiDaChot += p.laiDaChot || 0;
      if (p.theoKyVong) nhom.theoKyVong = true;
    });
    Object.keys(gom).forEach(function (k) {
      var g = gom[k];
      if (g.thieuGia) g.giaTri = null;
      g.vonDauTu = Math.round(g.vonDauTu);
      if (g.giaTri !== null) g.giaTri = Math.round(g.giaTri);
      g.roiPct = g.buyCost > 0 ? (g.netPnl / g.buyCost) * 100 : 0;
    });
    return ket;
  }

  function gop() {
    var tu = ngayISO(state.from);
    var den = ngayISO(state.to);
    var map = {};

    state.records.forEach(function (r) {
      if (KENH_DAU_TU.indexOf(r.category) < 0) return;
      if (state.category && r.category !== state.category) return;
      if (state.action && r.action !== state.action) return;
      var d = String(r.tx_date || '').slice(0, 10);
      if (tu && d < tu) return;
      if (den && d > den) return;
      var ma = maCua(r);
      if (!ma) return;
      var khoa = r.category + '|' + ma;
      if (!map[khoa]) map[khoa] = { category: r.category, ma: ma, list: [] };
      map[khoa].list.push(r);
    });

    var ds = [];
    Object.keys(map).forEach(function (khoa) {
      var o = map[khoa];
      if (o.category === 'Tiết kiệm') {
        ds.push(tinhTietKiem(o.ma, o.list, 0));
      } else if (o.category === 'Tự động sinh lời') {
        ds.push(tinhTuDong(o.ma, o.list, 0));
      } else {
        var dots = tachDot(o.list);
        dots.forEach(function (dotList, i) {
          ds.push(ganSoLieuChung(tinhMa(o.ma, dotList, i, dots.length, o.category)));
        });
      }
    });
    return gopTheoNhom(ds);
  }

  function nhanDot(p) {
    return p.ticker + (p.dotCount > 1 ? ' (đợt ' + p.dot + ')' : '');
  }

  function nhanTaiSanDayDu(p) {
    if (p.nhomGop) return p.ticker;
    return nhanDot(p) + ' · ' + p.category;
  }

  function nhanTrangThai(p) {
    if (p.category === 'Tiết kiệm') return p.status === 'open' ? 'Chưa tất toán' : 'Đã tất toán';
    if (p.category === 'Tự động sinh lời') return p.status === 'open' ? 'Đang sinh lời' : 'Đã rút';
    return p.status === 'open' ? 'Đang giữ' : 'Đã chốt';
  }

  function sapXep(ds) {
    var s = state.sort;
    ds.sort(function (a, b) {
      if (s === 'ticker-asc') return a.ticker.localeCompare(b.ticker) || b.dot - a.dot;
      if (s === 'cost-desc') return ((b.vonDauTu || 0) - (a.vonDauTu || 0)) || a.ticker.localeCompare(b.ticker) || b.dot - a.dot;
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
    return ds.filter(function (p) {
      return (p.ticker + ' ' + p.category).toLowerCase().indexOf(q) !== -1;
    });
  }

  function thongKeTong(ds) {
    var tongVon = 0;
    var tongGiaTri = 0;
    var thieuGiaThiTruong = false;
    var tongDaChot = 0;
    var tongLaiTietKiemChua = 0;

    ds.forEach(function (p) {
      tongVon += p.vonDauTu || 0;
      tongDaChot += p.laiDaChot || 0;
      /* Giá trị tài sản tiết kiệm chỉ gồm gốc; lãi tiết kiệm chưa tất toán
         được cộng riêng vào lãi/lỗ chưa chốt. */
      if (p.category === 'Tiết kiệm') tongLaiTietKiemChua += p.laiChuaChot || 0;
      if (p.giaTri === null || p.giaTri === undefined) {
        thieuGiaThiTruong = true;
      } else {
        tongGiaTri += p.giaTri || 0;
      }
    });

    var vonDauTu = Math.round(tongVon);
    var giaTri = thieuGiaThiTruong ? null : Math.round(tongGiaTri);
    var laiLoChuaChot = giaTri === null ? null : Math.round((giaTri - vonDauTu) + tongLaiTietKiemChua);
    var laiLoDaChot = Math.round(tongDaChot);

    return {
      vonDauTu: vonDauTu,
      giaTriThiTruong: giaTri,
      laiLoChuaChot: laiLoChuaChot,
      phanTramChuaChot: laiLoChuaChot === null || vonDauTu <= 0
        ? null : (laiLoChuaChot / vonDauTu) * 100,
      laiLoDaChot: laiLoDaChot,
      tongLaiLo: laiLoChuaChot === null ? null : laiLoChuaChot + laiLoDaChot
    };
  }

  function tienMatBonKenh() {
    var soDu = state.meta && state.meta.channel_cash_balances
      ? state.meta.channel_cash_balances : {};
    var tong = 0;
    KENH_DAU_TU.forEach(function (k) { tong += so(soDu[k] || 0); });
    return tong;
  }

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

  /* ------------------------------- Render ------------------------------- */
  function renderRail(ds) {
    var thang = ds.filter(function (p) { return p.netPnl > 0; }).length;
    var pctThang = ds.length ? Math.round((thang / ds.length) * 100) : 0;
    $('#rail-win-rate').textContent = pctThang + '%';
    $('#rail-win-bar').style.width = pctThang + '%';
    $('#rail-loss-bar').style.width = (100 - pctThang) + '%';
  }

  function renderKPI(ds) {
    var tk = thongKeTong(ds);

    $('#kpi-invested-capital').textContent = tien(tk.vonDauTu);
    $('#kpi-market-value').textContent = tk.giaTriThiTruong === null ? '—' : tien(tk.giaTriThiTruong);
    $('#kpi-unrealized').textContent = tienLaiLo(tk.laiLoChuaChot);
    $('#kpi-realized').textContent = tienLaiLo(tk.laiLoDaChot);
    $('#kpi-total-pnl').textContent = tienLaiLo(tk.tongLaiLo);

    var cash = tienMatBonKenh();
    $('#kpi-cash').textContent = tien(cash);

    $('#kpi-market-value-meta').textContent = tk.giaTriThiTruong === null
      ? 'Thiếu giá hiện tại của mã đang giữ' : 'Giá thị trường + gốc tiết kiệm + số dư ví';
    $('#kpi-unrealized-meta').textContent = tk.phanTramChuaChot === null
      ? 'Chưa đủ dữ liệu để tính tỷ lệ' : phanTram(tk.phanTramChuaChot);
    $('#kpi-realized-meta').textContent = 'Lãi đã chốt · lãi đã tất toán';
    $('#kpi-total-pnl-meta').textContent = tk.tongLaiLo === null
      ? 'Chưa đủ dữ liệu để tính tổng lãi/lỗ' : 'Chưa chốt + Đã chốt';
    $('#kpi-cash-meta').textContent = cash > 0
      ? 'Số dư tiền mặt riêng của 4 kênh' : 'Chưa có tiền mặt trong 4 kênh';

    [['kpi-unrealized', tk.laiLoChuaChot], ['kpi-realized', tk.laiLoDaChot], ['kpi-total-pnl', tk.tongLaiLo]]
      .forEach(function (x) {
        var el = $('#' + x[0]);
        if (!el) return;
        el.className = 'kpi__value' + (x[1] > 0 ? ' pos' : x[1] < 0 ? ' neg' : '');
      });
  }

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
      return '<div class="donut-legend__row' + (rong ? ' is-zero' : '') + '" data-cat="' + esc(it.category) +
        '" title="' + esc(it.label) + ' · ' + esc(tien(it.value)) + '">' +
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
    /* Lời/lỗ chỉ tính cho 4 kênh đầu tư, không gồm Tiền mặt. */
    KENH_DAU_TU.forEach(function (nhom, i) {
      theoNhom[nhom] = { ticker: nhom, category: nhom, netPnl: 0, thuTu: i };
    });
    ds.forEach(function (p) {
      if (!theoNhom[p.category]) return;
      theoNhom[p.category].netPnl += p.netPnl || 0;
    });
    if (!ds.length) {
      hop.innerHTML = '<div class="chart__empty">Chưa có dữ liệu tài sản trong khoảng đã chọn.</div>';
      $('#tkt-bar-hint').textContent = 'Sắp xếp giảm dần theo lời / lỗ ròng';
      return;
    }

    var sapXepDS = KENH_DAU_TU.map(function (nhom) { return theoNhom[nhom]; });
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

  function renderFlowChart(ds) {
    var hop = $('#tkt-flow-chart');
    var map = {};
    var RA = { 'Mua': 1, 'Gửi mới': 1, 'Nạp tiền': 1, 'Tái đầu tư': 1 };
    var VAO = { 'Bán': 1, 'Rút gốc': 1, 'Rút tiền': 1 };

    ds.forEach(function (p) {
      (p.list || []).forEach(function (r) {
        var ngay = String(r.tx_date || '').slice(0, 10);
        if (!ngay) return;
        var thang = ngay.slice(0, 7);
        var amt = so(r.total_amount);
        var act = String(r.action || '');
        if (!map[thang]) map[thang] = { vao: 0, ra: 0 };
        if (RA[act]) {
          map[thang].ra += amt || so(r.quantity) * so(r.unit_price);
        } else if (VAO[act]) {
          map[thang].vao += amt;
        } else if (act === 'Cổ tức' || act === 'Nhận lãi') {
          if (amt > 0) map[thang].vao += amt;
        }
      });
    });

    var thangs = Object.keys(map).sort();
    if (!thangs.length) {
      hop.innerHTML = '<div class="chart__empty">Chưa có giao dịch trong phạm vi lọc.</div>';
      $('#tkt-flow-hint').textContent = 'Mua/gửi/nạp · Bán/rút/lãi';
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
      var title = 'Tháng ' + nhan + '&#10;Tiền ra (mua/gửi/nạp): ' + esc(tien(it.ra)) + '&#10;Tiền vào (bán/rút/lãi): ' + esc(tien(it.vao));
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
        '<span class="flow-legend__item"><i class="flow-legend__dot flow-legend__dot--out"></i>Tiền ra (mua/gửi/nạp)</span>' +
        '<span class="flow-legend__item"><i class="flow-legend__dot flow-legend__dot--in"></i>Tiền vào (bán/rút/lãi)</span>' +
      '</div>' +
      '<div class="flow-bars">' + cot + '</div>' +
      '<div class="flow-summary">' +
        '<span>Tổng tiền ra: <b>' + esc(tien(tongRa)) + '</b></span>' +
        '<span>Tổng tiền vào: <b class="pos">' + esc(tien(tongVao)) + '</b></span>' +
        '<span>Dòng tiền ròng: <b class="' + (rong > 0 ? 'pos' : rong < 0 ? 'neg' : '') + '">' +
          (rong > 0 ? '+' : rong < 0 ? '−' : '') + esc(tien(Math.abs(rong))) + '</b></span>' +
      '</div>';

    $('#tkt-flow-hint').textContent = thangs.length + ' tháng · Mua/gửi/nạp · Bán/rút/lãi';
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

    $('#highlight-best-ticker').textContent = best ? nhanTaiSanDayDu(best) : '—';
    $('#highlight-best-val').textContent = best ? dauTien(best.netPnl) + ' ₫' : '—';
    $('#highlight-worst-ticker').textContent = worst ? nhanTaiSanDayDu(worst) : '—';
    $('#highlight-worst-val').textContent = worst ? dauTien(worst.netPnl) + ' ₫' : '—';

    var tongTx = 0, thang = 0, phi = 0, open = 0, closed = 0;
    ds.forEach(function (p) {
      if (p.category === 'Cổ phiếu' || p.category === 'Chứng chỉ quỹ') {
        tongTx += p.txMua + p.txBan;
      } else {
        tongTx += p.list ? p.list.length : 0;
      }
      phi += p.fees || 0;
      if (p.netPnl > 0) thang++;
      if (p.nhomGop) {
        open += p.soDangGiu || 0;
        closed += p.soDaChot || 0;
      } else if (p.status === 'open') {
        open++;
      } else {
        closed++;
      }
    });

    $('#highlight-tx-count').textContent = tongTx + ' giao dịch';
    $('#highlight-win-pct').textContent = Math.round((thang / ds.length) * 100) + '%';
    $('#highlight-fee-total').textContent = tien(phi);
    $('#highlight-position-count').textContent = open + ' đang giữ · ' + closed + ' đã chốt';
  }

  function renderTatCa() {
    state.all = gop();
    var ds = state.all;

    renderRail(ds);
    renderKPI(ds);
    renderDonut(ds);
    renderBarChart(ds);
    renderFlowChart(ds);
    renderHighlights(ds);
  }

  /* ------------------------------ Nạp dữ liệu ------------------------------ */
  function nap() {
    return goiAPI(API.data).then(function (kq) {
      if (!kq.ok) throw new Error(kq.error || 'Không đọc được dữ liệu.');
      state.records = kq.records || [];
      state.prices = kq.prices || {};
      state.meta = kq.meta || {};
      state.loaded = true;
      renderTatCa();
    }).catch(function (e) {
      toast('<b>Không tải được dữ liệu.</b><br>' + esc(e.message), 'loi');
    });
  }

  /* -------------------------------- Hành vi -------------------------------- */
  function dongRail() {
    $('#category-rail').classList.remove('is-open');
    $('#rail-overlay').classList.remove('is-open');
  }

  function ganSuKien() {
    $('#hom-nay').textContent = ngayHien(homNayISO());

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
