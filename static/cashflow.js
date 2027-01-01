/* ==========================================================================
   File: static/cashflow.js
   Quản Lý Dòng Tiền & Tiền Mặt (docs/4.quanlydongtien_tienmat.md)
   Dữ liệu: /api/data (investment_transactions + cash_flow_transactions)
   ========================================================================== */
(function () {
  'use strict';

  var GOC = (window.CASH_GOC || '/sodautu/dong-tien').replace(/\/+$/, '');
  var QUYEN = window.CASH_QUYEN || {};
  function coQuyen(cot) { return !!QUYEN[cot]; }
  var API = { data: GOC + '/api/data', records: GOC + '/api/records' };

  var NHAN_LOAI = { inflow: 'Tiền vào', reinvest: 'Tái đầu tư', withdraw: 'Rút tiền' };
  var MAU_LOAI = { inflow: 'var(--success)', reinvest: 'var(--cat-cp)', withdraw: 'var(--warning)' };
  var MAU_NGUON = {
    'Cổ phiếu': 'var(--cat-cp)',
    'Tiết kiệm': 'var(--cat-tk)',
    'Chứng chỉ quỹ': 'var(--cat-ccq)',
    'Tự động sinh lời': 'var(--cat-td)',
    'Tiền mặt': 'var(--cat-tm)'
  };
  var NGUON_GOI_Y = ['TK Chứng khoán VPS', 'Ví tiền mặt', 'Tài khoản ngân hàng'];

  var state = {
    events: [],
    summary: { inflow: 0, reinvest: 0, withdraw: 0, balance: 0, invested: 0, ratio: 0 },
    meta: { hanh_dong: ['Nạp tiền', 'Tái đầu tư', 'Rút tiền'], nap_vao: [] },
    flow: 'all',
    nguonGoc: 'all',
    search: '',
    sort: 'date-desc',
    from: '',
    to: '',
    xoaId: null,
    suaId: null,
    expandedId: null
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

  function gonTrieu(n) {
    var v = so(n);
    if (Math.abs(v) >= 1e9) return (v / 1e9).toFixed(1).replace('.', ',') + ' tỷ';
    if (Math.abs(v) >= 1e6) return Math.round(v / 1e6) + 'tr';
    return soGon(v);
  }

  function tinhSoDuNguonTien(loaiTruId) {
    var nap = 0;
    var rut = 0;
    state.events.forEach(function (r) {
      if (loaiTruId && r.id === loaiTruId) return;
      if (r.category !== 'Tiền mặt') return;
      if (r.action === 'Nạp tiền') nap += so(r.amount);
      if (r.action === 'Rút tiền') rut += so(r.amount);
    });
    return Math.max(0, nap - rut);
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

  /* ------------------------------ Lọc bảng ------------------------------ */
  function dongTheoBoLoc() {
    var tu = ngayISO(state.from);
    var den = ngayISO(state.to);
    var ds = state.events.slice();

    if (state.flow !== 'all') {
      ds = ds.filter(function (r) { return r.flow_type === state.flow; });
    }

    if (state.nguonGoc !== 'all') {
      ds = ds.filter(function (r) {
        if (r.flow_type === 'inflow') return nguonGocHienThi(r) === state.nguonGoc;
        if (r.flow_type === 'withdraw') return (r.source_origin || '') === state.nguonGoc;
        return false;
      });
    }

    if (tu || den) {
      ds = ds.filter(function (r) {
        var d = String(r.tx_date || '').slice(0, 10);
        if (tu && d < tu) return false;
        if (den && d > den) return false;
        return true;
      });
    }

    var q = state.search.trim().toLowerCase();
    if (q) {
      ds = ds.filter(function (r) {
        var kho = [nguonGocHienThi(r), r.source_origin, r.withdraw_purpose, r.nap_vao, r.category, r.action, r.flow_label, r.note, ngayHien(r.tx_date)].join(' ').toLowerCase();
        return kho.indexOf(q) !== -1;
      });
    }

    ds.sort(function (a, b) {
      if (state.sort === 'amount-desc') return so(b.amount) - so(a.amount);
      if (state.sort === 'amount-asc') return so(a.amount) - so(b.amount);
      /* Cùng ngày: dòng thêm sau hiển thị bên trên (created_at giảm dần). */
      var taoMoi = function (x, y) {
        var taoA = String(x.created_at || '');
        var taoB = String(y.created_at || '');
        if (taoA && taoB && taoA !== taoB) return taoB.localeCompare(taoA);
        return 0;
      };
      if (state.sort === 'date-asc') {
        return String(a.tx_date).localeCompare(String(b.tx_date)) || taoMoi(a, b);
      }
      return String(b.tx_date).localeCompare(String(a.tx_date)) || taoMoi(a, b);
    });
    return ds;
  }

  /* ------------------------------- Render ------------------------------- */
  function renderRail() {
    var count = { all: state.events.length, inflow: 0, reinvest: 0, withdraw: 0 };
    state.events.forEach(function (r) { count[r.flow_type] = (count[r.flow_type] || 0) + 1; });

    $$('#rail-flow-filters [data-count]').forEach(function (el) {
      el.textContent = count[el.dataset.count] || 0;
    });
    var railFlowCount = $('#rail-flow-count');
    if (railFlowCount) railFlowCount.textContent = count.all;

    var s = state.summary;
    var ratio = Math.max(0, Math.min(100, so(s.ratio)));
    var railRatio = $('#rail-cash-ratio');
    var railCashBar = $('#rail-cash-bar');
    var railInvestedBar = $('#rail-invested-bar');
    var railCashAmount = $('#rail-cash-amount');
    var railInvestedAmount = $('#rail-invested-amount');
    if (railRatio) railRatio.textContent = ratio.toFixed(1).replace('.', ',') + '%';
    if (railCashBar) railCashBar.style.width = ratio.toFixed(2) + '%';
    if (railInvestedBar) railInvestedBar.style.width = (100 - ratio).toFixed(2) + '%';
    if (railCashAmount) railCashAmount.textContent = tien(s.balance);
    if (railInvestedAmount) railInvestedAmount.textContent = tien(s.invested);
  }

  function renderKPI() {
    var ds = dongTheoBoLoc();
    var nap = 0, rut = 0, demNap = 0, demRut = 0;
    ds.forEach(function (r) {
      if (r.flow_type === 'inflow') { nap += so(r.amount); demNap++; }
      if (r.flow_type === 'withdraw') { rut += so(r.amount); demRut++; }
    });
    var kpiBalance = $('#kpi-cash-balance');
    var kpiBalanceMeta = $('#kpi-balance-meta');
    var kpiInflow = $('#kpi-cash-inflow');
    var kpiInflowMeta = $('#kpi-inflow-meta');
    var kpiWithdrawn = $('#kpi-cash-withdrawn');
    var kpiWithdrawMeta = $('#kpi-withdraw-meta');
    if (kpiBalance) kpiBalance.textContent = tien(nap - rut);
    if (kpiBalanceMeta) kpiBalanceMeta.textContent = 'Theo ' + ds.length + ' dòng đang hiển thị';
    if (kpiInflow) kpiInflow.textContent = tien(nap);
    if (kpiInflowMeta) kpiInflowMeta.textContent = demNap + ' khoản nạp';
    if (kpiWithdrawn) kpiWithdrawn.textContent = tien(rut);
    if (kpiWithdrawMeta) kpiWithdrawMeta.textContent = demRut + ' khoản rút';
  }

  function veBreakdown(hop, ds) {
    if (!ds.length) {
      hop.innerHTML = '<div class="breakdown__empty">Chưa có dữ liệu.</div>';
      return;
    }
    var tong = ds.reduce(function (s, x) { return s + so(x.tien); }, 0) || 1;
    hop.innerHTML = ds.map(function (x) {
      var pct = (so(x.tien) / tong) * 100;
      var rong = x.tien > 0 ? Math.max(1, pct) : 0;
      return '<div class="breakdown__row">' +
        '<span class="breakdown__label"><i style="background:' + x.mau + '"></i><span>' + esc(x.ten) + '</span></span>' +
        '<span class="breakdown__val">' + soGon(x.tien) + ' ₫<small>' + pct.toFixed(1).replace('.', ',') + '%</small></span>' +
        '<span class="breakdown__track"><span class="breakdown__bar' + (rong ? '' : ' is-zero') + '" style="width:' + rong.toFixed(2) + '%;background:' + x.mau + '"></span></span>' +
        '</div>';
    }).join('');
  }

  function renderBreakdowns() {
    var s = state.summary;
    var tongDong = s.inflow + s.reinvest + s.withdraw;

    $('#flow-breakdown-hint').textContent = state.events.length + ' sự kiện · ' + gonTrieu(tongDong) + ' ₫ luân chuyển';
    veBreakdown($('#flow-breakdown-list'), [
      { ten: 'Tiền vào quỹ', tien: s.inflow, mau: MAU_LOAI.inflow },
      { ten: 'Tái đầu tư', tien: s.reinvest, mau: MAU_LOAI.reinvest },
      { ten: 'Rút tiền', tien: s.withdraw, mau: MAU_LOAI.withdraw }
    ]);

    var vao = state.events.filter(function (r) { return r.flow_type === 'inflow'; });
    var nhom = {};
    vao.forEach(function (r) {
      var k = r.category || 'Khác';
      nhom[k] = (nhom[k] || 0) + so(r.amount);
    });
    var theoNguon = Object.keys(nhom).map(function (k) {
      return { ten: k, tien: nhom[k], mau: MAU_NGUON[k] || 'var(--outline)' };
    }).sort(function (a, b) { return b.tien - a.tien; });

    var soNguon = theoNguon.filter(function (x) { return x.tien > 0; }).length;
    $('#source-summary-hint').textContent = soNguon + ' nguồn · ' + vao.length + ' khoản';
    veBreakdown($('#source-summary-list'), theoNguon);
  }

  function dauTien(r) {
    var a = so(r.amount);
    if (r.flow_type === 'inflow') return { lop: 'amount-cell--in', chu: '+' + soGon(a) + ' ₫' };
    if (r.flow_type === 'reinvest') return { lop: 'amount-cell--reinvest', chu: '−' + soGon(a) + ' ₫' };
    return { lop: 'amount-cell--withdraw', chu: '−' + soGon(a) + ' ₫' };
  }

  function nguonGocHienThi(r) {
    if (r && r.origin === 'expense') return 'Từ Quản Lý Chi Tiêu';
    if (r && r.source_origin) return r.source_origin;
    if (r && r.flow_type === 'withdraw' && r.action === 'Rút tiền') return mucDichRutHienThi(r) || '—';
    return (r && r.source) || '—';
  }

  function napVaoHienThi(r) {
    if (r && r.flow_type === 'inflow') return r.nap_vao || '—';
    return '—';
  }

  function chiTietNguonTienHTML(r) {
    var truong = function (label, value, lop) {
      return '<div class="field' + (lop ? ' ' + lop : '') + '">' +
        '<label>' + esc(label) + '</label>' +
        '<div class="detail-readonly' + (lop ? ' ' + lop : '') + '">' + esc(value) + '</div>' +
        '</div>';
    };
    return '<div class="edit-card">' +
      '<div class="edit-card__head"><span>Chi tiết nguồn tiền</span>' +
      '<button class="icon-btn icon-btn--sm" type="button" data-huy-chi-tiet title="Đóng">×</button></div>' +
      '<div class="form-grid la-nguon-tien">' +
      truong('Ngày', ngayHien(r.tx_date)) +
      truong('Hành động', r.flow_label || r.action || '—') +
      truong('Số tiền', tien(r.amount), 'mono-field') +
      truong('Nguồn gốc tiền', r.flow_type === 'inflow' ? nguonGocHienThi(r) : (r.source_origin || '—')) +
      truong('Nạp vào', napVaoHienThi(r)) +
      truong('Mục đích rút', r.flow_type === 'withdraw' ? (mucDichRutHienThi(r) || '—') : '—') +
      truong('Ghi chú', r.note || '—') +
      '</div></div>';
  }

  function dongHTML(r) {
    var tienHien = dauTien(r);
    var html = '<tr data-id="' + esc(r.id) + '">';

    html += '<td class="cell-date">' + esc(ngayHien(r.tx_date)) + '</td>';

    html += '<td><span class="flow-badge" data-flow="' + esc(r.flow_type) + '"><i></i>' + esc(r.flow_label || NHAN_LOAI[r.flow_type] || r.flow_type) + '</span>' +
      (r.origin === 'expense'
        ? '<div class="action-sub">Đồng bộ từ chi tiêu</div>'
        : (r.origin === 'investment'
          ? '<div class="action-sub">Từ Cổ phiếu</div>'
          : (r.sync_to_expense ? '<div class="action-sub">Đã đồng bộ chi tiêu</div>' : ''))) +
      '</td>';

    html += '<td class="cell-source"><b>' + esc(nguonGocHienThi(r)) + '</b>' +
      '<div class="ghi-chu">' + esc(r.category) + '</div></td>';

    html += '<td class="cell-nap-vao">' + esc(napVaoHienThi(r)) + '</td>';
    html += '<td class="ta-r amount-cell ' + tienHien.lop + '">' + tienHien.chu + '</td>';
    html += '<td class="cell-note">' + esc(r.note || '—') + '</td>';

    var laDongTuSoDauTu = r.origin === 'investment';
    var laDongDongBo = laDongTuSoDauTu || r.origin === 'expense';
    var khongXemChiTiet = laDongTuSoDauTu && r.flow_type === 'inflow';
    html += '<td class="ta-c"><div class="actions">' +
      (khongXemChiTiet ? '' : '<button class="icon-btn icon-btn--sm cash-expand-btn" type="button" data-xem="' + esc(r.id) + '" title="' + (state.expandedId === r.id ? 'Thu gọn chi tiết' : 'Hiển thị chi tiết') + '">' +
        '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true">' +
        (state.expandedId === r.id ? '<path d="m18 15-6-6-6 6"/>' : '<path d="m6 9 6 6 6-6"/>') +
        '</svg></button>') +
      (laDongDongBo ? '' :
        (coQuyen('can_edit') ? '<button class="icon-btn icon-btn--sm" type="button" data-sua="' + esc(r.id) + '" title="Sửa giao dịch">' +
          '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><use href="#i-edit"></use></svg></button>' : '') +
        (coQuyen('can_delete') ? '<button class="icon-btn icon-btn--sm icon-btn--danger" type="button" data-xoa="' + esc(r.id) + '" title="Xóa giao dịch">' +
          '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><use href="#i-trash"></use></svg></button>' : '')) +
      (laDongDongBo && !khongXemChiTiet
        ? '<span class="icon-btn icon-btn--sm" aria-hidden="true" style="visibility:hidden"></span>' +
          '<span class="icon-btn icon-btn--sm" aria-hidden="true" style="visibility:hidden"></span>'
        : '') +
      '</div></td>';

    html += '</tr>';
    if (state.expandedId === r.id && !khongXemChiTiet) {
      html += '<tr class="edit-row detail-row"><td colspan="7">' + chiTietNguonTienHTML(r) + '</td></tr>';
    }
    if (state.suaId === r.id) {
      html += '<tr class="edit-row"><td colspan="7"><div class="edit-card">' +
        '<div class="edit-card__head"><span>Sửa giao dịch</span>' +
        '<button class="icon-btn icon-btn--sm" type="button" data-huy-sua title="Đóng">×</button></div>' +
        '<form id="cash-edit-form" class="cash-form" data-form="edit" autocomplete="off"></form>' +
        '<div class="form-actions">' +
        '<button class="btn btn--primary btn--sm" type="button" data-luu-sua>Lưu thay đổi</button>' +
        '<button class="btn btn--ghost btn--sm" type="button" data-huy-sua>Hủy bỏ</button>' +
        '<span class="form-hint" data-hint-sua></span></div>' +
        '</div></td></tr>';
    }
    return html;
  }

  function renderTable() {
    var ds = dongTheoBoLoc();
    var tbody = $('#cash-tbody');
    if (!tbody) return;

    tbody.innerHTML = ds.length
      ? ds.map(dongHTML).join('')
      : '<tr><td colspan="7" class="empty"><b>Chưa có nguồn tiền nào</b>Ghi nhận khoản nạp hoặc rút tiền ở phía trên.</td></tr>';

    var vao = 0, ra = 0;
    ds.forEach(function (r) {
      if (r.flow_type === 'inflow') vao += so(r.amount);
      else ra += so(r.amount);
    });

    var netEl = $('#tfoot-net');
    if (netEl) {
      netEl.textContent = tien(vao - ra);
      netEl.className = 'ta-r mono ' + (vao - ra > 0 ? 'amount-cell--in' : (vao - ra < 0 ? 'amount-cell--withdraw' : ''));
    }
    var tfootDetail = $('#tfoot-detail');
    if (tfootDetail) tfootDetail.textContent = 'Vào +' + soGon(vao) + ' ₫ · Ra −' + soGon(ra) + ' ₫';
    var cashCount = $('#cash-count');
    if (cashCount) cashCount.textContent = ds.length + ' / ' + state.events.length + ' dòng tiền';

    var coDongBo = state.events.filter(function (r) { return r.sync_to_expense; }).length;
    var syncNote = $('#cash-sync-note');
    if (syncNote) syncNote.textContent = 'Tiền mặt trích từ Sổ đầu tư · ' + coDongBo + ' khoản rút đã đồng bộ chi tiêu' +
      (state.from || state.to ? ' · đang lọc theo khoảng ngày' : '');
  }

  function renderAll() {
    renderRail();
    renderKPI();
    renderTable();
  }

  /* ------------------------------ Nạp dữ liệu ------------------------------ */
  function dienGoiYNguon() {
    var nguon = $('#cf-source-origin');
    var napVao = $('#cf-nap-vao');
    var mucDich = $('#cf-withdraw-purpose');
    var locNguon = $('#source-select');
    var dsNguonGoc = state.meta.nguon_goc || [];
    nguon.innerHTML = '<option value="">Chọn nguồn gốc</option>' + (state.meta.nguon_goc || []).map(function (n) {
      return '<option value="' + esc(n) + '">' + esc(n) + '</option>';
    }).join('');
    if (napVao) {
      napVao.innerHTML = '<option value="">Chọn nơi nạp</option>' + (state.meta.nap_vao || []).map(function (n) {
        return '<option value="' + esc(n) + '">' + esc(n) + '</option>';
      }).join('');
    }
    if (locNguon) {
      locNguon.innerHTML = '<option value="all">Mọi nguồn gốc</option>' + dsNguonGoc.map(function (n) {
        return '<option value="' + esc(n) + '">' + esc(n) + '</option>';
      }).join('');
      locNguon.value = state.nguonGoc;
    }
    mucDich.innerHTML = '<option value="">Chọn mục đích</option>' + (state.meta.muc_dich_rut || []).map(function (n) {
      return '<option value="' + esc(n) + '">' + esc(n) + '</option>';
    }).join('');
  }

  function nap() {
    return goiAPI(API.data).then(function (kq) {
      if (!kq.ok) throw new Error(kq.error || 'Không đọc được dữ liệu.');
      state.events = kq.events || [];
      state.summary = kq.summary || state.summary;
      state.meta = kq.meta || state.meta;
      dienGoiYNguon();
      renderAll();
    }).catch(function (e) {
      toast('<b>Không tải được dữ liệu.</b><br>' + esc(e.message), 'loi');
    });
  }

  function thongBaoThayDoiChoSoDauTu() {
    try {
      window.parent.postMessage({ type: 'source-money-changed' }, '*');
    } catch (e) { /* bỏ qua */ }
  }

  /* -------------------------------- Biểu mẫu -------------------------------- */
  function dongBoCheDo() {
    var action = $('#cf-action');
    var source = $('#cf-source-origin');
    var napVao = $('#cf-nap-vao');
    var purpose = $('#cf-withdraw-purpose');
    if (!action || !source || !napVao || !purpose) return;
    var rut = action.value === 'Rút tiền';
    source.disabled = false;
    napVao.disabled = rut;
    purpose.disabled = !rut;
    if (rut) {
      napVao.value = '';
    } else {
      purpose.value = '';
    }
  }

  function datNhanh(action) {
    $('#cf-action').value = action;
    dongBoCheDo();
    $('#cf-amount').focus();
    $('#cf-amount').select();
  }

  function guiForm(e) {
    if (e) e.preventDefault();
    var action = $('#cf-action').value;
    var du = {
      tx_date: ngayISO($('#cf-date').value) || homNayISO(),
      action: action,
      source_origin: $('#cf-source-origin').value,
      nap_vao: $('#cf-nap-vao').value,
      withdraw_purpose: $('#cf-withdraw-purpose').value,
      amount: so($('#cf-amount').value),
      note: $('#cf-note').value.trim()
    };

    if (action === 'Nạp tiền' && !du.source_origin) return hienLoi('Chưa chọn Nguồn gốc tiền.');
    if (action === 'Nạp tiền' && !du.nap_vao) return hienLoi('Chưa chọn Nạp vào.');
    if (action === 'Rút tiền' && !du.withdraw_purpose) return hienLoi('Chưa chọn Mục đích rút.');
    if (du.amount < 1000) return hienLoi('Số tiền tối thiểu là 1.000 ₫.');
    if (action === 'Rút tiền') {
      var soConLai = tinhSoDuNguonTien();
      if (du.amount > soConLai) {
        return hienLoi('Số tiền rút vượt số tiền đã nạp. Số tiền còn lại là ' + tien(soConLai) + '.');
      }
    }

    $('#cf-save').disabled = true;
    $('#cf-hint').textContent = 'Đang lưu…';
    $('#cf-hint').className = 'form-hint cash-form__hint';

    goiAPI(API.records, { method: 'POST', body: JSON.stringify(du) }).then(function (kq) {
      if (!kq.ok) return hienLoi(kq.error || 'Không lưu được.');
      toast('Đã ghi nhận <b>' + esc(du.action.toLowerCase()) + '</b> ' + tien(du.amount) + '.', 'ok');
      $('#cf-amount').value = '';
      $('#cf-note').value = '';
      $('#cf-hint').textContent = '';
      dongFormThem();
      nap();
      setTimeout(function () { nap(); }, 150);
      thongBaoThayDoiChoSoDauTu();
    }).catch(function (err) {
      hienLoi(err.message);
    }).then(function () { $('#cf-save').disabled = false; });
  }

  function hienLoi(chu) {
    $('#cf-hint').textContent = chu;
    $('#cf-hint').className = 'form-hint cash-form__hint form-hint--loi';
  }

  function moFormThem() {
    var panel = $('#inline-add-panel');
    if (!panel.hidden) {
      toast('Bạn đang thêm giao dịch. Hãy bấm <b>Lưu giao dịch</b> hoặc <b>Hủy bỏ</b> trước khi tạo giao dịch mới.', 'canh-bao');
      return;
    }
    panel.hidden = false;
    $('#cf-action').value = 'Nạp tiền';
    $('#cf-source-origin').value = '';
    $('#cf-nap-vao').value = '';
    $('#cf-withdraw-purpose').value = '';
    $('#cf-amount').value = '';
    $('#cf-note').value = '';
    $('#cf-hint').textContent = '';
    $('#cf-save').disabled = false;
    dongBoCheDo();
    panel.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }

  function dongFormThem() {
    $('#inline-add-panel').hidden = true;
  }

  function luuSua() {
    var form = $('#cash-edit-form');
    var hint = $('[data-hint-sua]');
    if (!form || !state.suaId) return;
    var du = {
      tx_date: ngayISO(form.querySelector('[data-edit="tx_date"]').value) || homNayISO(),
      action: form.querySelector('[data-edit="action"]').value,
      source_origin: form.querySelector('[data-edit="source_origin"]').value,
      nap_vao: form.querySelector('[data-edit="nap_vao"]').value,
      withdraw_purpose: form.querySelector('[data-edit="withdraw_purpose"]').value,
      amount: so(form.querySelector('[data-edit="amount"]').value),
      note: form.querySelector('[data-edit="note"]').value.trim()
    };
    if (du.action === 'Nạp tiền' && !du.source_origin) {
      hint.textContent = 'Chưa chọn Nguồn gốc tiền.';
      hint.className = 'form-hint form-hint--loi';
      return;
    }
    if (du.action === 'Nạp tiền' && !du.nap_vao) {
      hint.textContent = 'Chưa chọn Nạp vào.';
      hint.className = 'form-hint form-hint--loi';
      return;
    }
    if (du.action === 'Rút tiền' && !du.withdraw_purpose) {
      hint.textContent = 'Chưa chọn Mục đích rút.';
      hint.className = 'form-hint form-hint--loi';
      return;
    }
    if (du.amount < 1000) {
      hint.textContent = 'Số tiền tối thiểu là 1.000 ₫.';
      hint.className = 'form-hint form-hint--loi';
      return;
    }
    if (du.action === 'Rút tiền') {
      var soConLai = tinhSoDuNguonTien(state.suaId);
      if (du.amount > soConLai) {
        hint.textContent = 'Số tiền rút vượt số tiền đã nạp. Số tiền còn lại là ' + tien(soConLai) + '.';
        hint.className = 'form-hint form-hint--loi';
        return;
      }
    }
    goiAPI(API.records + '/' + encodeURIComponent(state.suaId), { method: 'PATCH', body: JSON.stringify(du) }).then(function (kq) {
      if (!kq.ok) {
        hint.textContent = kq.error || 'Không cập nhật được.';
        hint.className = 'form-hint form-hint--loi';
        return;
      }
      toast('Đã cập nhật giao dịch.', 'ok');
      state.suaId = null;
      nap();
      thongBaoThayDoiChoSoDauTu();
    });
  }

  /* ------------------------------ Xóa dòng tiền ------------------------------ */
  // Giá trị "Chi tiêu" cũ tương ứng với lựa chọn tiền mặt sau khi tách mục đích rút.
  function mucDichRutHienThi(r) {
    var muc = (r && (r.withdraw_purpose || r.source)) || '';
    if (r && r.action === 'Rút tiền' && muc === 'Chi tiêu') {
      return 'Chi tiêu - Tiền Mặt';
    }
    return muc;
  }

  function batDauSua(id) {
    var r = state.events.filter(function (x) { return x.id === id; })[0];
    if (!r) return;
    state.suaId = id;
    state.expandedId = null;
    renderTable();
    var form = $('#cash-edit-form');
    if (!form) return;
    form.innerHTML =
      '<div class="field"><label>Ngày giao dịch</label><input data-edit="tx_date" type="text" value="' + esc(r.tx_date ? String(r.tx_date).slice(0, 10).replace(/-/g, '/') : '') + '"></div>' +
      '<div class="field"><label>Nạp/Rút tiền</label><select data-edit="action"><option value="Nạp tiền"' + (r.action === 'Nạp tiền' ? ' selected' : '') + '>Nạp tiền (+)</option><option value="Rút tiền"' + (r.action === 'Rút tiền' ? ' selected' : '') + '>Rút tiền (−)</option></select></div>' +
      '<div class="field"><label>Số tiền (VNĐ)</label><input data-edit="amount" type="text" data-so="1" data-thap-phan="0" value="' + esc(soGon(r.amount)) + '"></div>' +
      '<div class="field"><label>Nguồn gốc tiền</label><select data-edit="source_origin"><option value="">Chọn nguồn gốc</option>' +
      (state.meta.nguon_goc || []).map(function (n) { return '<option value="' + esc(n) + '"' + ((r.action === 'Nạp tiền' ? (r.source_origin || r.source) : r.source_origin) === n ? ' selected' : '') + '>' + esc(n) + '</option>'; }).join('') +
      '</select></div>' +
      '<div class="field"><label>Nạp vào</label><select data-edit="nap_vao"><option value="">Chọn nơi nạp</option>' +
      (state.meta.nap_vao || []).map(function (n) { return '<option value="' + esc(n) + '"' + (r.action === 'Nạp tiền' && r.nap_vao === n ? ' selected' : '') + '>' + esc(n) + '</option>'; }).join('') +
      '</select></div>' +
      '<div class="field"><label>Mục đích rút</label><select data-edit="withdraw_purpose"><option value="">Chọn mục đích</option>' +
      (state.meta.muc_dich_rut || []).map(function (n) { return '<option value="' + esc(n) + '"' + (r.action === 'Rút tiền' && r.source === n ? ' selected' : '') + '>' + esc(n) + '</option>'; }).join('') +
      '</select></div>' +
      '<div class="field"><label>Ghi chú</label><input data-edit="note" type="text" value="' + esc(r.note || '') + '"></div>';
    var action = form.querySelector('[data-edit="action"]');
    var source = form.querySelector('[data-edit="source_origin"]');
    var napVao = form.querySelector('[data-edit="nap_vao"]');
    var purpose = form.querySelector('[data-edit="withdraw_purpose"]');
    function editMode() {
      var rut = action.value === 'Rút tiền';
      source.disabled = false;
      napVao.disabled = rut;
      purpose.disabled = !rut;
      if (rut) {
        napVao.value = '';
      } else {
        purpose.value = '';
      }
    }
    action.addEventListener('change', editMode);
    editMode();
    if (r.action === 'Nạp tiền') {
      source.value = r.source_origin || r.source || '';
      napVao.value = r.nap_vao || '';
    }
    if (r.action === 'Rút tiền') {
      source.value = r.source_origin || '';
      purpose.value = mucDichRutHienThi(r);
    }
    if (window.flatpickr) flatpickr(form.querySelector('[data-edit="tx_date"]'), { dateFormat: 'Y/m/d', allowInput: true, disableMobile: true });
    if (window.SoDinhDang) window.SoDinhDang.ganTatCa(form);
  }

  function xacNhanXoa(id) {
    var r = state.events.filter(function (x) { return x.id === id; })[0];
    if (!r) return;
    state.xoaId = id;
    var phu = '';
    if (r.origin === 'expense') {
      phu = '<br><span class="muted">Khoản Chuyển đầu tư bên Quản lý chi tiêu vẫn được giữ; bản ghi tiền mặt này sẽ không tự tạo lại.</span>';
    } else if (r.origin === 'investment' && r.category === 'Tiền mặt' && r.action === 'Nạp tiền') {
      phu = '<br><span class="muted">Giao dịch Rút tiền Cổ phiếu liên kết cũng sẽ bị xóa và số tiền được hoàn lại số dư kênh Cổ phiếu.</span>';
    } else if (r.sync_to_expense) {
      phu = '<br><span class="muted">Khoản Nạp tiền tương ứng bên Quản lý chi tiêu cũng sẽ bị gỡ.</span>';
    }
    $('#delete-text').innerHTML = 'Sẽ xóa <b>' + esc(r.flow_label) + '</b> ' + esc(r.action) +
      ' ngày ' + esc(ngayHien(r.tx_date)) + ', số tiền <b>' + tien(r.amount) + '</b>.' + phu;
    $('#delete-modal').hidden = false;
  }

  function dongXoa() {
    state.xoaId = null;
    $('#delete-modal').hidden = true;
  }

  function thucHienXoa() {
    var id = state.xoaId;
    if (!id) return;
    goiAPI(API.records + '/' + encodeURIComponent(id), { method: 'DELETE' }).then(function (kq) {
      dongXoa();
      if (!kq.ok) return toast(kq.error || 'Không xóa được.', 'loi');
      toast('Đã xóa dòng tiền.', 'ok');
      nap();
      thongBaoThayDoiChoSoDauTu();
    });
  }

  /* ------------------------------ Gắn sự kiện ------------------------------ */
  function dongRail() {
    $('#category-rail').classList.remove('is-open');
    $('#rail-overlay').classList.remove('is-open');
  }

  function dongBoLocLoai() {
    $$('[data-flow-filter]', $('#rail-flow-filters')).forEach(function (x) {
      x.classList.toggle('is-active', x.dataset.flowFilter === state.flow);
    });
    $('#flow-select').value = state.flow;
  }

  function ganSuKien() {
    $('#hom-nay').textContent = ngayHien(homNayISO());

    var nutThem = $('#toggle-add-btn');
    if (nutThem) nutThem.hidden = !coQuyen('can_create');
    $('#cf-action').addEventListener('change', dongBoCheDo);
    $('#cf-save').addEventListener('click', guiForm);
    if (nutThem) nutThem.addEventListener('click', function () {
      if (!coQuyen('can_create')) return;
      if ($('#inline-add-panel').hidden) moFormThem();
      else dongFormThem();
    });
    $('#close-add-btn').addEventListener('click', dongFormThem);
    $('#cancel-add-btn').addEventListener('click', dongFormThem);
    if (window.SoDinhDang) window.SoDinhDang.ganTatCa($('#cash-form'));

    var ngay = $('#cf-date');
    if (typeof flatpickr === 'function') {
      flatpickr(ngay, { dateFormat: 'Y/m/d', defaultDate: homNayISO(), allowInput: true, disableMobile: true });
    } else {
      ngay.value = ngayHien(homNayISO());
    }

    $('#rail-flow-filters').addEventListener('click', function (e) {
      var nut = e.target.closest('[data-flow-filter]');
      if (!nut) return;
      state.flow = nut.dataset.flowFilter;
      dongBoLocLoai();
      dongRail();
      renderTable();
    });

    $('#flow-select').addEventListener('change', function (e) {
      state.flow = e.target.value;
      dongBoLocLoai();
      renderTable();
    });

    $('#source-select').addEventListener('change', function (e) {
      state.nguonGoc = e.target.value;
      renderTable();
    });

    $('#sort-select').addEventListener('change', function (e) {
      state.sort = e.target.value;
      renderTable();
    });

    var henTimer = null;
    $('#search-input').addEventListener('input', function (e) {
      clearTimeout(henTimer);
      var v = e.target.value;
      henTimer = setTimeout(function () { state.search = v; renderTable(); }, 120);
    });

    var tu = $('#cf-date-from');
    var den = $('#cf-date-to');
    if (typeof flatpickr === 'function') {
      flatpickr(tu, { dateFormat: 'Y/m/d', allowInput: true, disableMobile: true });
      flatpickr(den, { dateFormat: 'Y/m/d', allowInput: true, disableMobile: true });
    }
    tu.addEventListener('change', function () { state.from = tu.value; renderTable(); });
    den.addEventListener('change', function () { state.to = den.value; renderTable(); });
    $('#cf-date-clear').addEventListener('click', function () {
      tu.value = ''; den.value = ''; state.from = ''; state.to = '';
      renderTable();
    });

    $('#cash-tbody').addEventListener('click', function (e) {
      var xoa = e.target.closest('[data-xoa]');
      if (xoa) xacNhanXoa(xoa.dataset.xoa);
      var sua = e.target.closest('[data-sua]');
      if (sua) {
        if (state.suaId === sua.dataset.sua) state.suaId = null;
        else batDauSua(sua.dataset.sua);
        return;
      }
      if (e.target.closest('[data-huy-sua]')) {
        state.suaId = null;
        renderTable();
        return;
      }
      var luu = e.target.closest('[data-luu-sua]');
      if (luu) { luuSua(); return; }
      var xem = e.target.closest('[data-xem]');
      if (xem) {
        state.expandedId = state.expandedId === xem.dataset.xem ? null : xem.dataset.xem;
        state.suaId = null;
        renderTable();
        return;
      }
      if (e.target.closest('[data-huy-chi-tiet]')) {
        state.expandedId = null;
        renderTable();
      }
    });

    $('#confirm-delete-btn').addEventListener('click', thucHienXoa);
    $('#cancel-delete-btn').addEventListener('click', dongXoa);
    $('#delete-modal').addEventListener('click', function (e) {
      if (e.target.id === 'delete-modal') dongXoa();
    });

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && !$('#delete-modal').hidden) dongXoa();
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
    dongBoCheDo();
    nap();
    window.addEventListener('message', function (event) {
      if (!event.data || event.data.type !== 'refresh-source-money') return;
      nap();
    });
  });
})();
