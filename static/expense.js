/* ==========================================================================
   File: static/expense.js
   Quản Lý Chi Tiêu (docs/3.quanlychitieu.md)
   Dữ liệu: /api/data (expense_transactions + ngân sách chi tiêu từ Nguồn tiền)
   ========================================================================== */
(function () {
  'use strict';

  var GOC = (window.EXPENSE_GOC || '/sodautu/chi-tieu').replace(/\/+$/, '');
  var QUYEN = window.EXPENSE_QUYEN || {};
  function coQuyen(cot) { return !!QUYEN[cot]; }
  var API = {
    data: GOC + '/api/data',
    records: GOC + '/api/records'
  };

  var MAU_DANH_MUC = {
    'Ăn uống': 'var(--cat-td)',
    'Nhà cửa': 'var(--cat-tk)',
    'Di chuyển': 'var(--cat-ccq)',
    'Mua sắm': 'var(--cat-shop)',
    'Gia đình & Khác': 'var(--cat-tm)',
    'Gửi Q Như': 'var(--cat-gui)',
    '39 đường số 3': 'var(--cat-dia)',
    'Rút tiền về Nguồn tiền': 'var(--cat-cp)'
  };

  var MAU_NGUON = {
    'Tài khoản ngân hàng': 'var(--cat-cp)',
    'Thẻ tín dụng': 'var(--cat-td)',
    'Ví tiền mặt': 'var(--cat-tk)',
    'Tiền rút từ đầu tư': 'var(--cat-ccq)'
  };

  // Các lựa chọn cũ vẫn lưu trong CSDL nhưng không còn trong biểu mẫu "Thêm khoản chi".
  var DANH_MUC_AN = ['Nạp tiền', 'Chuyển đầu tư'];
  var NHOM_NAP = 'Nạp tiền';
  var NHOM_NAP_CU = 'Thu nhập';
  var NHOM_AN_FORM = [NHOM_NAP, NHOM_NAP_CU, 'Đầu tư'];
  var NHOM_AN_LOC = ['Đầu tư'];
  var NGUON_AN = ['Tiền rút từ đầu tư'];
  var DANH_MUC_RUT_NGUON = 'Rút tiền về Nguồn tiền';
  var NGUON_VI_TIEN_MAT = 'Ví tiền mặt';

  var state = {
    records: [],
    nganSachChiTieu: 0,
    withdrawals: [],
    meta: { danh_muc: [], nhom: [], nguon_tien: [], nhom_mac_dinh: {} },
    month: thangHienTai(),
    group: 'all',
    source: 'all',
    cat: 'all',
    search: '',
    sort: 'date-desc',
    from: '',
    to: '',
    editingId: null,
    editingLinkedCash: null,
    maThemMoi: null,
    dangLuu: false,
    expandedId: null,
    xoaId: null
  };

  var fpNgay = null;

  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  /* ------------------------------ Tiện ích ------------------------------ */
  function taoMaYeuCau() {
    if (window.crypto && typeof window.crypto.randomUUID === 'function') {
      try { return window.crypto.randomUUID(); } catch (e) { /* bỏ qua */ }
    }
    return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function (c) {
      var r = Math.random() * 16 | 0;
      var v = c === 'x' ? r : (r & 0x3 | 0x8);
      return v.toString(16);
    });
  }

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

  /* Định dạng số cho ô nhập: dùng helper chung nếu đã tải number-input.js. */
  function dinhDangSo(n, soLe) {
    if (n === '' || n === null || n === undefined) return '';
    if (window.SoDinhDang) return window.SoDinhDang.dinhDang(n, soLe);
    return new Intl.NumberFormat('vi-VN', {
      maximumFractionDigits: soLe === 'any' ? 6 : (Number(soLe) || 0)
    }).format(Number(n));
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

  function thangHienTai() {
    var d = new Date();
    return d.getFullYear() + '/' + ('0' + (d.getMonth() + 1)).slice(-2);
  }

  function thangCua(r) {
    return String(r.tx_date || '').slice(0, 7).replace('-', '/');
  }

  // Phân nhóm "Thu nhập" cũ được hiển thị và tra tìm theo tên nhóm mới "Nạp tiền".
  function tenNhom(g) {
    g = String(g || '').trim();
    return g === NHOM_NAP_CU ? NHOM_NAP : g;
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

  function baoThayDoiDuLieu() {
    try {
      if (window.parent && window.parent !== window) {
        window.parent.postMessage({ type: 'expense-changed' }, '*');
      }
    } catch (e) { /* bỏ qua */ }
  }

  /* ------------------------------ Bộ lọc ------------------------------ */
  function banGhiThang() {
    if (state.month === 'all') return state.records.slice();
    return state.records.filter(function (r) { return thangCua(r) === state.month; });
  }

  function tongChiTieu() {
    return state.records.reduce(function (s, r) {
      return r.record_type === 'expense' ? s + so(r.amount) : s;
    }, 0);
  }

  // Tiền mặt hiện có trong tháng (YYYY/MM) = tổng Nạp tiền − chi tiêu tiền mặt − các khoản Rút tiền về Nguồn tiền.
  function tienMatConLai(loaiTruId, thang) {
    var thu = 0, chi = 0;
    state.records.forEach(function (r) {
      if (loaiTruId && r.id === loaiTruId) return;
      if (thang && thangCua(r) !== thang) return;
      if (r.record_type === 'income' && r.payment_source === NGUON_VI_TIEN_MAT) {
        thu += so(r.amount);
      } else if (r.record_type === 'expense' &&
          (r.payment_source === NGUON_VI_TIEN_MAT || r.category === DANH_MUC_RUT_NGUON)) {
        chi += so(r.amount);
      }
    });
    return Math.max(0, thu - chi);
  }

  // TKNH hiện có trong tháng (YYYY/MM) = tổng Nạp tiền TKNH − chi tiêu từ TKNH.
  function tknhConLai(loaiTruId, thang) {
    var thu = 0, chi = 0;
    state.records.forEach(function (r) {
      if (loaiTruId && r.id === loaiTruId) return;
      if (thang && thangCua(r) !== thang) return;
      if (r.record_type === 'income' && r.payment_source === 'Tài khoản ngân hàng') {
        thu += so(r.amount);
      } else if (r.record_type === 'expense' && r.payment_source === 'Tài khoản ngân hàng') {
        chi += so(r.amount);
      }
    });
    return Math.max(0, thu - chi);
  }

  function banGhiBang() {
    var tu = ngayISO(state.from);
    var den = ngayISO(state.to);
    var ds = state.records.slice();

    if (tu || den) {
      ds = ds.filter(function (r) {
        var d = String(r.tx_date || '').slice(0, 10);
        if (tu && d < tu) return false;
        if (den && d > den) return false;
        return true;
      });
    } else if (state.month !== 'all') {
      ds = ds.filter(function (r) { return thangCua(r) === state.month; });
    }

    if (state.group !== 'all') {
      ds = ds.filter(function (r) { return tenNhom(r.tx_group) === state.group; });
    }

    if (state.source !== 'all') {
      ds = ds.filter(function (r) { return r.payment_source === state.source; });
    }

    if (state.cat !== 'all') {
      ds = ds.filter(function (r) { return r.category === state.cat; });
    }

    var q = state.search.trim().toLowerCase();
    if (q) {
      ds = ds.filter(function (r) {
        var kho = [r.title, r.category, r.payment_source, r.note, ngayHien(r.tx_date)].join(' ').toLowerCase();
        return kho.indexOf(q) !== -1;
      });
    }

    ds.sort(function (a, b) {
      if (state.sort === 'amount-desc') return so(b.amount) - so(a.amount);
      if (state.sort === 'amount-asc') return so(a.amount) - so(b.amount);
      if (state.sort === 'date-asc') return String(a.tx_date).localeCompare(String(b.tx_date));
      // Ngày mới nhất trước; cùng ngày thì dòng thêm sau lên trên.
      var c = String(b.tx_date).localeCompare(String(a.tx_date));
      if (c !== 0) return c;
      var ca = a.created_at || '', cb = b.created_at || '';
      if (ca === cb) return 0;
      if (!ca) return 1;
      if (!cb) return -1;
      return cb.localeCompare(ca);
    });
    return ds;
  }

  /* ------------------------------- Render ------------------------------- */
  function renderRail(dsThang) {
    var countAll = dsThang.length;
    $('#rail-expense-count').textContent = countAll;

    var spent = tongChiTieu();
    var budget = so(state.nganSachChiTieu);
    var ratio = budget > 0 ? (spent / budget) * 100 : (spent > 0 ? 100 : 0);
    var pct = Math.min(100, ratio);

    $('#rail-budget-pct').textContent = Math.round(pct) + '%';
    $('#rail-budget-pct').classList.toggle('is-over', ratio > 100);
    $('#rail-budget-bar').style.width = pct.toFixed(2) + '%';
    $('#rail-budget-bar').classList.toggle('is-over', ratio > 100);
    $('#rail-budget-cap').innerHTML = soGon(spent) + ' / ' + soGon(budget) + ' ₫';
  }

  function renderKPI(dsThang) {
    var topup = 0, topupBank = 0;
    dsThang.forEach(function (r) {
      if (r.record_type !== 'income') return;
      var a = so(r.amount);
      if (r.payment_source === NGUON_VI_TIEN_MAT) topup += a;
      if (r.payment_source === 'Tài khoản ngân hàng') topupBank += a;
    });

    // 3 thẻ chi tiêu theo nguồn thanh toán + thẻ tổng của 3 nguồn đó.
    var nguonChi = [
      { value: '#kpi-cash-spent', ten: 'Ví tiền mặt' },
      { value: '#kpi-bank-spent', ten: 'Tài khoản ngân hàng' },
      { value: '#kpi-card-spent', ten: 'Thẻ tín dụng' }
    ];
    var tongBaNguon = 0, chiTienMat = 0, chiTkNganHang = 0;
    nguonChi.forEach(function (n) {
      var tienNguon = 0;
      dsThang.forEach(function (r) {
        if (r.record_type === 'expense' && r.payment_source === n.ten) {
          tienNguon += so(r.amount);
        }
      });
      if (n.ten === 'Ví tiền mặt') chiTienMat = tienNguon;
      if (n.ten === 'Tài khoản ngân hàng') chiTkNganHang = tienNguon;
      $(n.value).textContent = tien(tienNguon);
      tongBaNguon += tienNguon;
    });
    $('#kpi-total-all').textContent = tien(tongBaNguon);

    // Các khoản Rút tiền về Nguồn tiền từ nguồn khác cũng trừ vào tiền mặt còn lại.
    dsThang.forEach(function (r) {
      if (r.record_type === 'expense' && r.category === DANH_MUC_RUT_NGUON &&
          r.payment_source !== 'Ví tiền mặt') {
        chiTienMat += so(r.amount);
      }
    });

    // Tiền mặt còn lại = tiền mặt đã nạp − chi tiêu tiền mặt.
    var remaining = topup - chiTienMat;
    var remEl = $('#kpi-budget-remaining');
    remEl.textContent = tien(remaining);
    remEl.className = 'kpi__value ' + (remaining < 0 ? 'neg' : 'kpi__value--pos');

    // TKNH còn lại = tiền TKNH đã nạp − chi tiêu TKNH.
    var remainingBank = topupBank - chiTkNganHang;
    var remBankEl = $('#kpi-bank-remaining');
    remBankEl.textContent = tien(remainingBank);
    remBankEl.className = 'kpi__value ' + (remainingBank < 0 ? 'neg' : 'kpi__value--pos');

    $('#kpi-total-topup').textContent = tien(topup);
    $('#kpi-total-topup-bank').textContent = tien(topupBank);
  }

  function veBreakdown(hop, ds, loai) {
    if (!ds.length) {
      hop.innerHTML = '<div class="breakdown__empty">Chưa có dữ liệu trong kỳ đã chọn.</div>';
      return;
    }
    var tong = ds.reduce(function (s, x) { return s + x.tien; }, 0) || 1;
    hop.innerHTML = ds.map(function (x) {
      var pct = (x.tien / tong) * 100;
      var rong = x.tien > 0 ? Math.max(1, pct) : 0;
      return '<div class="breakdown__row">' +
        '<span class="breakdown__label"><i style="background:' + x.mau + '"></i><span>' + esc(x.ten) + '</span></span>' +
        '<span class="breakdown__val">' + soGon(x.tien) + ' ₫<small>' + pct.toFixed(1).replace('.', ',') + '%</small></span>' +
        '<span class="breakdown__track"><span class="breakdown__bar' + (rong ? '' : ' is-zero') + '" style="width:' + rong.toFixed(2) + '%;background:' + x.mau + '"></span></span>' +
        '</div>';
    }).join('');
  }

  function renderBreakdowns(dsThang) {
    var chi = dsThang.filter(function (r) { return r.record_type === 'expense'; });

    var nhomChi = (state.meta.danh_muc || []).filter(function (c) {
      return c.record_type === 'expense';
    }).map(function (c) { return c.name; });
    var theoDM = nhomChi.map(function (c) {
      return {
        ten: c,
        mau: MAU_DANH_MUC[c] || 'var(--outline)',
        tien: chi.reduce(function (s, r) { return r.category === c ? s + so(r.amount) : s; }, 0)
      };
    });

    var soNhom = theoDM.filter(function (x) { return x.tien > 0; }).length;
    $('#category-breakdown-hint').textContent = chi.length + ' khoản chi · ' + soNhom + '/' + nhomChi.length + ' nhóm';
    veBreakdown($('#category-breakdown-list'), theoDM, 'danh mục');

    var nguon = (state.meta.nguon_tien || []).filter(function (n) {
      return n !== 'Tiền rút từ đầu tư';
    });
    var theoTen = nguon.map(function (n) {
      return {
        ten: n,
        mau: MAU_NGUON[n] || 'var(--outline)',
        tien: chi.reduce(function (s, r) { return r.payment_source === n ? s + so(r.amount) : s; }, 0)
      };
    });

    var soNguon = theoTen.filter(function (x) { return x.tien > 0; }).length;
    $('#source-breakdown-hint').textContent = soNguon + ' nguồn đã dùng';
    veBreakdown($('#source-breakdown-list'), theoTen, 'nguồn');
  }

  function badge(r) {
    return '<span class="cat-badge" data-cat="' + esc(r.category) + '"><i></i>' + esc(r.category) + '</span>';
  }

  function dauTien(r) {
    var a = so(r.amount);
    // Khoản Nạp tiền chỉ hiển thị ở cột Số tiền nạp, để trống cột Số tiền.
    if (r.record_type === 'income') return { lop: '', chu: '' };
    if (r.record_type === 'transfer_invest') return { lop: 'amount-cell--transfer', chu: '−' + soGon(a) + ' ₫' };
    return { lop: 'amount-cell--expense', chu: soGon(a) + ' ₫' };
  }

  // Dòng chi tiết chỉ xem — trình bày dạng ô giống "Chi tiết sổ tiết kiệm".
  function chiTietHTML(r) {
    var o = function (nhan, giaTri, themLop) {
      return '<div class="field"><label>' + esc(nhan) + '</label>' +
        '<input type="text" class="' + (themLop || '') + '" value="' + esc(giaTri || '—') + '" disabled></div>';
    };
    return '<div class="edit-card">' +
      '<div class="edit-card__head"><span>Chi tiết giao dịch</span>' +
      '<button class="icon-btn icon-btn--sm" type="button" data-huy-chi-tiet title="Đóng">×</button></div>' +
      '<div class="form-grid la-chi-tieu">' +
      o('Ngày giao dịch', ngayHien(r.tx_date), 'mono-input') +
      o('Phân nhóm', tenNhom(r.tx_group)) +
      o('Danh mục', r.category) +
      o('Nguồn tiền', r.payment_source) +
      o('Nội dung', r.title) +
      o('Số tiền', tien(so(r.amount))) +
      o('Ghi chú', r.note) +
      '</div></div>';
  }

  function cotNap(r) {
    var nap = r.record_type === 'income' ? so(r.amount) : 0;
    if (!nap) return { mat: 0, tknh: 0 };
    if (r.payment_source === NGUON_VI_TIEN_MAT) return { mat: nap, tknh: 0 };
    if (r.payment_source === 'Tài khoản ngân hàng') return { mat: 0, tknh: nap };
    return { mat: 0, tknh: 0 };
  }

  function dongHTML(r) {
    var tienHien = dauTien(r);
    var napHien = cotNap(r);
    var mo = state.expandedId === r.id;
    var html = '<tr data-id="' + esc(r.id) + '">';

    html += '<td class="cell-date">' + esc(ngayHien(r.tx_date)) + '</td>';

    html += '<td><span class="group-pill" data-group="' + esc(tenNhom(r.tx_group)) + '">' + esc(tenNhom(r.tx_group)) + '</span></td>';
    html += '<td>' + badge(r) + '</td>';
    html += '<td class="cell-source">' + esc(r.payment_source) + '</td>';

    html += '<td class="cell-title"><b>' + esc(r.title) +
      (r.linked_cash_flow_id ? '<span class="sync-tag">đồng bộ</span>' : '') + '</b>' +
      (r.note ? '<div class="ghi-chu">' + esc(r.note) + '</div>' : '') + '</td>';

    html += '<td class="ta-r amount-cell amount-cell--income">' +
      (napHien.mat ? soGon(napHien.mat) + ' ₫' : '') + '</td>';

    html += '<td class="ta-r amount-cell amount-cell--income">' +
      (napHien.tknh ? soGon(napHien.tknh) + ' ₫' : '') + '</td>';

    html += '<td class="ta-r amount-cell ' + tienHien.lop + '">' + tienHien.chu + '</td>';

    html += '<td><div class="actions">' +
      '<button class="icon-btn icon-btn--sm ledger-expand-btn" type="button" data-mo-chi-tiet="' + esc(r.id) + '" ' +
      'title="' + (mo ? 'Thu gọn chi tiết' : 'Hiển thị chi tiết') + '">' +
      '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><use href="#' + (mo ? 'i-chevron-up' : 'i-chevron-down') + '"></use></svg></button>' +
      (coQuyen('can_edit') ? '<button class="icon-btn icon-btn--sm" type="button" data-sua="' + esc(r.id) + '" title="Sửa giao dịch">' +
      '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><use href="#i-edit"></use></svg></button>' : '') +
      (coQuyen('can_delete') ? '<button class="icon-btn icon-btn--sm icon-btn--danger" type="button" data-xoa="' + esc(r.id) + '" title="Xóa giao dịch">' +
      '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><use href="#i-trash"></use></svg></button>' : '') +
      '</div></td>';

    html += '</tr>';
    if (mo) html += '<tr class="edit-row expense-detail-row"><td colspan="9">' + chiTietHTML(r) + '</td></tr>';
    return html;
  }

  function renderTable() {
    var ds = banGhiBang();
    var tbody = $('#expense-tbody');

    tbody.innerHTML = ds.length
      ? ds.map(dongHTML).join('')
      : '<tr><td colspan="9" class="empty"><b>Chưa có giao dịch nào</b>Bấm “Thêm khoản chi” hoặc đổi bộ lọc.</td></tr>';

    var tong = 0, tongNapMat = 0, tongNapTknh = 0;
    ds.forEach(function (r) {
      if (r.record_type === 'expense') {
        tong += so(r.amount);
      } else if (r.record_type === 'income') {
        var nap = cotNap(r);
        tongNapMat += nap.mat;
        tongNapTknh += nap.tknh;
      }
    });

    $('#tfoot-total-topup-cash').textContent = tien(tongNapMat);
    $('#tfoot-total-topup-bank').textContent = tien(tongNapTknh);
    $('#tfoot-total-amount').textContent = tien(tong);
    $('#expense-count').textContent = ds.length + ' / ' + state.records.length + ' giao dịch';

    var soRut = state.withdrawals.filter(function (w) {
      return state.month === 'all' || String(w.tx_date || '').slice(0, 7).replace('-', '/') === state.month;
    }).length;
    $('#expense-sync-note').textContent = 'Đồng bộ 2 chiều với Sổ đầu tư · ' + soRut + ' khoản rút' +
      (state.from || state.to ? ' · đang lọc theo khoảng ngày' : '');
  }

  function renderPhuDe() {
    var el = $('#page-sub');
    if (!el) return;
    if (state.month === 'all') {
      el.textContent = 'Số thu chi theo tất cả các tháng';
      return;
    }
    var phan = String(state.month).split('/');
    el.textContent = phan.length === 2
      ? 'Số thu chi theo tháng ' + phan[1] + '/' + phan[0]
      : 'Số thu chi theo tháng ' + state.month;
  }

  function renderAll() {
    var sub = $('#expense-sub');
    if (sub) {
      sub.textContent = state.month === 'all'
        ? 'Sổ thu chi gia đình của tất cả các tháng'
        : 'Sổ thu chi gia đình của tháng ' + state.month;
    }
    var dsThang = banGhiThang();
    renderPhuDe();
    renderRail(dsThang);
    renderKPI(dsThang);
    renderBreakdowns(dsThang);
    renderTable();
  }

  /* ------------------------------ Nạp dữ liệu ------------------------------ */
  function dienChonThang() {
    var months = {};
    state.records.forEach(function (r) {
      var k = thangCua(r);
      if (k) months[k] = 1;
    });
    var ds = Object.keys(months).sort().reverse();
    if (!ds.length) ds.push(thangHienTai());

    if (state.month !== 'all' && ds.indexOf(state.month) < 0) {
      state.month = ds.indexOf(thangHienTai()) >= 0 ? thangHienTai() : ds[0];
    }

    var sel = $('#month-select');
    sel.innerHTML = '<option value="all">Tất cả các tháng</option>' + ds.map(function (k) {
      return '<option value="' + esc(k) + '">' + esc(k) + '</option>';
    }).join('');
    sel.value = state.month;
  }

  function dienLuaChonForm() {
    var danhMuc = state.meta.danh_muc || [];
    var nhomMacDinh = state.meta.nhom_mac_dinh || {};

    var thuThap = function (truong, goiY) {
      var ds = [];
      (goiY || []).concat(state.records.map(function (r) { return r[truong]; })).forEach(function (v) {
        v = String(v || '').trim();
        if (v && ds.indexOf(v) < 0) ds.push(v);
      });
      return ds;
    };
    var mangNhom = [];
    thuThap('tx_group', state.meta.nhom || []).forEach(function (g) {
      var ten = tenNhom(g);
      if (ten && mangNhom.indexOf(ten) === -1) mangNhom.push(ten);
    });
    mangNhom = mangNhom.filter(function (g) {
      return NHOM_AN_LOC.indexOf(g) === -1;
    });
    var mangNguon = thuThap('payment_source', state.meta.nguon_tien || []).filter(function (n) {
      return NGUON_AN.indexOf(n) === -1;
    });
    $('#group-select').innerHTML = '<option value="all">Mọi nhóm chi</option>' +
      mangNhom.map(function (g) {
        return '<option value="' + esc(g) + '">' + esc(g) + '</option>';
      }).join('');
    if (state.group !== 'all' && mangNhom.indexOf(state.group) < 0) state.group = 'all';
    $('#group-select').value = state.group;
    $('#source-select').innerHTML = '<option value="all">Mọi nguồn tiền</option>' +
      mangNguon.map(function (n) {
        return '<option value="' + esc(n) + '">' + esc(n) + '</option>';
      }).join('');
    if (state.source !== 'all' && mangNguon.indexOf(state.source) < 0) state.source = 'all';
    $('#source-select').value = state.source;

    $('#ef-category').innerHTML = danhMuc.filter(function (c) {
      return c.record_type === 'expense' && DANH_MUC_AN.indexOf(c.name) === -1;
    }).map(function (c) {
      return '<option value="' + esc(c.name) + '">' + esc(c.name) + '</option>';
    }).join('');
    $('#ef-group').innerHTML = (state.meta.nhom || []).map(tenNhom).filter(function (g, i, ds) {
      return g && NHOM_AN_FORM.indexOf(g) === -1 && ds.indexOf(g) === i;
    }).map(function (g) {
      return '<option value="' + esc(g) + '">' + esc(g) + '</option>';
    }).join('');
    $('#ef-source').innerHTML = (state.meta.nguon_tien || []).filter(function (n) {
      return NGUON_AN.indexOf(n) === -1;
    }).map(function (n) {
      return '<option value="' + esc(n) + '">' + esc(n) + '</option>';
    }).join('');

    $('#category-select').innerHTML = '<option value="all">Mọi danh mục</option>' +
      danhMuc.filter(function (c) {
        return c.name !== 'Chuyển đầu tư';
      }).map(function (c) {
        return '<option value="' + esc(c.name) + '">' + esc(c.name) + '</option>';
      }).join('');
    if (state.cat !== 'all' && !Object.prototype.hasOwnProperty.call(nhomMacDinh, state.cat)) {
      state.cat = 'all';
    }
    $('#category-select').value = state.cat;
  }

  function nap() {
    return goiAPI(API.data).then(function (kq) {
      if (!kq.ok) throw new Error(kq.error || 'Không đọc được dữ liệu.');
      state.records = kq.records || [];
      state.nganSachChiTieu = kq.ngan_sach_chi_tieu || 0;
      state.withdrawals = kq.withdrawn_invest || [];
      state.meta = kq.meta || state.meta;
      dienChonThang();
      dienLuaChonForm();
      renderAll();
    }).catch(function (e) {
      toast('<b>Không tải được dữ liệu.</b><br>' + esc(e.message), 'loi');
    });
  }

  /* -------------------------------- Drawer -------------------------------- */
  // Giữ nguyên giá trị của bản ghi cũ khi sửa, dù lựa chọn đó đã bị ẩn khỏi form.
  function themOptionNeuThieu(sel, value) {
    if (!value) return;
    var co = false;
    $$('option', sel).forEach(function (o) { if (o.value === value) co = true; });
    if (co) return;
    var op = document.createElement('option');
    op.value = value;
    op.textContent = value + ' (cũ)';
    sel.appendChild(op);
  }

  function moDrawer(mode, r) {
    state.editingId = r ? r.id : null;
    state.editingLinkedCash = r ? (r.linked_cash_flow_id || null) : null;
    state.maThemMoi = r ? null : taoMaYeuCau();
    state.dangLuu = false;
    var nutLuu = $('#ef-save');
    if (nutLuu) nutLuu.disabled = false;
    var nhomMacDinh = state.meta.nhom_mac_dinh || {};
    var danhMuc = state.meta.danh_muc || [];
    var nguonTien = state.meta.nguon_tien || [];
    var timDanhMucTheoLoai = function (loai) {
      var muc = danhMuc.filter(function (c) { return c.record_type === loai; })[0];
      return muc ? muc.name : '';
    };

    var macDinh = {
      tx_date: homNayISO(),
      category: timDanhMucTheoLoai('expense') || (danhMuc[0] && danhMuc[0].name) || '',
      payment_source: nguonTien[0] || '',
      title: '',
      amount: '',
      note: ''
    };

    if (r) {
      $('#drawer-title').textContent = 'Sửa giao dịch';
    } else {
      $('#drawer-title').textContent = 'Thêm khoản chi';
    }

    var d = r ? Object.assign({}, macDinh, {
      tx_date: r.tx_date,
      category: r.category,
      payment_source: r.payment_source,
      title: r.title,
      amount: r.amount,
      note: r.note || '',
      tx_group: tenNhom(r.tx_group)
    }) : Object.assign({}, macDinh, { tx_group: tenNhom(nhomMacDinh[macDinh.category] || '') });

    if (r) {
      themOptionNeuThieu($('#ef-category'), r.category);
      themOptionNeuThieu($('#ef-group'), tenNhom(r.tx_group));
      themOptionNeuThieu($('#ef-source'), r.payment_source);
    }

    $('#ef-id').value = r ? r.id : '';
    $('#ef-date').value = ngayHien(d.tx_date);
    if (fpNgay) fpNgay.setDate(d.tx_date ? ngayHien(d.tx_date) : null, false);
    $('#ef-category').value = d.category;
    $('#ef-group').value = d.tx_group || tenNhom(nhomMacDinh[d.category] || '');
    $('#ef-source').value = d.payment_source;
    $('#ef-title').value = d.title;
    $('#ef-amount').value = d.amount === '' ? '' : dinhDangSo(Math.round(so(d.amount)), 0);
    $('#ef-note').value = d.note || '';
    $('#ef-hint').textContent = '';
    $('#ef-hint').className = 'form-hint';

    var drawer = $('#expense-drawer');
    drawer.hidden = false;
    requestAnimationFrame(function () { drawer.classList.add('is-open'); });
    setTimeout(function () { $('#ef-title').focus(); }, 120);
  }

  function dongDrawer(boQuaKhoa) {
    if (state.dangLuu && boQuaKhoa !== true) return;
    var drawer = $('#expense-drawer');
    drawer.classList.remove('is-open');
    setTimeout(function () { drawer.hidden = true; }, 200);
    state.editingId = null;
    state.editingLinkedCash = null;
    state.maThemMoi = null;
  }

  function moLaiNutLuu() {
    state.dangLuu = false;
    var nut = $('#ef-save');
    if (nut) nut.disabled = false;
  }

  function luuForm(e) {
    e.preventDefault();
    if (state.dangLuu) return; // chặn bấm/Enter lần nữa khi đang lưu gây ghi trùng
    var du = {
      id: $('#ef-id').value || undefined,
      tx_date: ngayISO($('#ef-date').value),
      category: $('#ef-category').value,
      tx_group: $('#ef-group').value,
      payment_source: $('#ef-source').value,
      title: $('#ef-title').value.trim(),
      amount: so($('#ef-amount').value),
      note: $('#ef-note').value.trim(),
      linked_cash_flow_id: state.editingLinkedCash || undefined
    };

    if (!du.tx_date) du.tx_date = homNayISO();
    if (!du.title) return hienLoi('Chưa nhập nội dung khoản thu / chi.');
    if (du.amount < 1000) return hienLoi('Số tiền tối thiểu là 1.000 ₫.');
    // Số dư nguồn tiền kiểm tra theo tháng giao dịch, khớp thẻ KPI của tháng đang xem.
    var thangGiaoDich = String(du.tx_date || '').slice(0, 7).replace('-', '/');
    var nhanThang = ' trong tháng ' + thangGiaoDich;
    if (du.category === DANH_MUC_RUT_NGUON) {
      var conLai = tienMatConLai(state.editingId, thangGiaoDich);
      if (du.amount > conLai) {
        return hienLoi('Số tiền rút vượt quá số tiền mặt hiện có' + nhanThang + '. Số tiền còn lại là ' + tien(conLai) + '.');
      }
    }
    // Không cho chi vượt số dư nguồn tiền trong tháng: tiền mặt và tài khoản ngân hàng.
    if (du.payment_source === NGUON_VI_TIEN_MAT && du.category !== DANH_MUC_RUT_NGUON) {
      var conLaiMat = tienMatConLai(state.editingId, thangGiaoDich);
      if (du.amount > conLaiMat) {
        return hienLoi('Số tiền chi vượt quá tiền mặt hiện có' + nhanThang + '. Số tiền còn lại là ' + tien(conLaiMat) + '.');
      }
    }
    if (du.payment_source === 'Tài khoản ngân hàng') {
      var conLaiTknh = tknhConLai(state.editingId, thangGiaoDich);
      if (du.amount > conLaiTknh) {
        var loaiTien = du.category === DANH_MUC_RUT_NGUON ? 'rút' : 'chi';
        return hienLoi('Số tiền ' + loaiTien + ' vượt quá số dư tài khoản ngân hàng' + nhanThang + '. Số tiền còn lại là ' + tien(conLaiTknh) + '.');
      }
    }

    var laSua = !!state.editingId;
    if (!laSua) {
      if (!state.maThemMoi) state.maThemMoi = taoMaYeuCau();
      du.id = state.maThemMoi;
    }
    var url = laSua ? API.records + '/' + encodeURIComponent(state.editingId) : API.records;

    state.dangLuu = true;
    $('#ef-save').disabled = true;
    $('#ef-hint').textContent = 'Đang lưu…';
    $('#ef-hint').className = 'form-hint';

    goiAPI(url, { method: laSua ? 'PATCH' : 'POST', body: JSON.stringify(du) }).then(function (kq) {
      if (!kq.ok) {
        moLaiNutLuu();
        hienLoi(kq.error || 'Không lưu được.');
        return;
      }
      // Giữ khóa cho tới khi drawer đóng hẳn / form mới được mở, tránh Enter hoặc bấm lần nữa sinh dòng trùng.
      toast(laSua ? 'Đã cập nhật giao dịch.' : 'Đã thêm giao dịch <b>' + esc(du.title) + '</b>.', 'ok');
      dongDrawer(true);
      baoNguonTienNapLai();
      nap();
      baoThayDoiDuLieu();
    }).catch(function (err) {
      moLaiNutLuu();
      hienLoi(err.message);
    });
  }

  function hienLoi(chu) {
    $('#ef-hint').textContent = chu;
    $('#ef-hint').className = 'form-hint form-hint--loi';
  }

  function baoNguonTienNapLai() {
    try {
      if (window.parent && window.parent !== window) {
        window.parent.postMessage({ type: 'source-money-changed' }, '*');
      }
    } catch (e) { /* bỏ qua */ }
  }

  /* ------------------------------ Xóa giao dịch ------------------------------ */
  function xacNhanXoa(id) {
    var r = state.records.filter(function (x) { return x.id === id; })[0];
    if (!r) return;
    state.xoaId = id;
    $('#delete-text').innerHTML = 'Sẽ xóa <b>' + esc(r.title) + '</b> — ' + esc(r.category) +
      ' ngày ' + esc(ngayHien(r.tx_date)) + ', số tiền <b>' + tien(r.amount) + '</b>.' +
      (r.linked_cash_flow_id ? '<br><span class="muted">Khoản này được đồng bộ từ Sổ đầu tư; lần sau sẽ không tự tạo lại.</span>' : '') +
      (r.record_type === 'transfer_invest' ? '<br><span class="muted">Bản ghi tiền mặt tương ứng trong Sổ đầu tư cũng sẽ bị gỡ.</span>' : '');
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
      toast('Đã xóa giao dịch.', 'ok');
      baoNguonTienNapLai();
      nap();
      baoThayDoiDuLieu();
    });
  }

  /* ------------------------------ Gắn sự kiện ------------------------------ */
  function dongRail() {
    $('#category-rail').classList.remove('is-open');
    $('#rail-overlay').classList.remove('is-open');
  }

  function dongBoLocDanhMuc() {
    $('#category-select').value = state.cat;
  }

  function ganSuKien() {
    $('#hom-nay').textContent = ngayHien(homNayISO());

    var nutThemChi = $('#btn-open-expense');
    if (nutThemChi) {
      nutThemChi.hidden = !coQuyen('can_create');
      nutThemChi.addEventListener('click', function () { if (coQuyen('can_create')) moDrawer('expense'); });
    }

    $$('[data-drawer-close]').forEach(function (el) {
      el.addEventListener('click', dongDrawer);
    });
    $('#expense-form').addEventListener('submit', luuForm);
    if (window.SoDinhDang) {
      window.SoDinhDang.ganTatCa($('#expense-form'));
    }

    $('#ef-category').addEventListener('change', function () {
      // Thêm mới: chọn danh mục không tự động chọn nhóm chi; chỉ đổi nhóm khi sửa giao dịch.
      if (!state.editingId) return;
      var cat = this.value;
      var nhomMacDinh = state.meta.nhom_mac_dinh || {};
      if (nhomMacDinh[cat]) $('#ef-group').value = tenNhom(nhomMacDinh[cat]);
    });

    // Tháng
    $('#month-select').addEventListener('change', function (e) {
      state.month = e.target.value;
      renderAll();
    });

    // Bộ lọc nhóm chi / nguồn tiền
    $('#group-select').addEventListener('change', function (e) {
      state.group = e.target.value;
      renderTable();
    });
    $('#source-select').addEventListener('change', function (e) {
      state.source = e.target.value;
      renderTable();
    });

    // Bộ lọc danh mục
    $('#category-select').addEventListener('change', function (e) {
      state.cat = e.target.value;
      dongBoLocDanhMuc();
      renderTable();
    });

    // Sắp xếp
    $('#sort-select').addEventListener('change', function (e) {
      state.sort = e.target.value;
      renderTable();
    });

    // Tìm kiếm
    var henTimer = null;
    $('#search-input').addEventListener('input', function (e) {
      clearTimeout(henTimer);
      var v = e.target.value;
      henTimer = setTimeout(function () { state.search = v; renderTable(); }, 120);
    });

    // Khoảng ngày
    var tu = $('#exp-ledger-date-from');
    var den = $('#exp-ledger-date-to');
    if (typeof flatpickr === 'function') {
      fpNgay = flatpickr($('#ef-date'), { dateFormat: 'Y/m/d', allowInput: true, disableMobile: true });
      flatpickr(tu, { dateFormat: 'Y/m/d', allowInput: true, disableMobile: true });
      flatpickr(den, { dateFormat: 'Y/m/d', allowInput: true, disableMobile: true });
    }
    tu.addEventListener('change', function () { state.from = tu.value; renderTable(); });
    den.addEventListener('change', function () { state.to = den.value; renderTable(); });
    $('#exp-ledger-date-clear').addEventListener('click', function () {
      tu.value = ''; den.value = ''; state.from = ''; state.to = '';
      renderTable();
    });

    // Bảng
    $('#expense-tbody').addEventListener('click', function (e) {
      var dongChiTiet = e.target.closest('[data-huy-chi-tiet]');
      if (dongChiTiet) {
        state.expandedId = null;
        renderTable();
        return;
      }
      var moChiTiet = e.target.closest('[data-mo-chi-tiet]');
      if (moChiTiet) {
        var idMo = moChiTiet.dataset.moChiTiet;
        state.expandedId = state.expandedId === idMo ? null : idMo;
        renderTable();
        return;
      }
      var sua = e.target.closest('[data-sua]');
      if (sua) {
        var r = state.records.filter(function (x) { return x.id === sua.dataset.sua; })[0];
        if (r) moDrawer('edit', r);
        return;
      }
      var xoa = e.target.closest('[data-xoa]');
      if (xoa) xacNhanXoa(xoa.dataset.xoa);
    });

    $('#confirm-delete-btn').addEventListener('click', thucHienXoa);
    $('#cancel-delete-btn').addEventListener('click', dongXoa);
    $('#delete-modal').addEventListener('click', function (e) {
      if (e.target.id === 'delete-modal') dongXoa();
    });

    document.addEventListener('keydown', function (e) {
      if (e.key !== 'Escape') return;
      if (!$('#delete-modal').hidden) dongXoa();
      else if (!$('#expense-drawer').hidden) dongDrawer();
    });

    // Rail mobile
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
    window.addEventListener('message', function (event) {
      if (!event.data || event.data.type !== 'refresh-expense') return;
      nap();
    });
  });
})();
