/* ==========================================================================
   File: static/phanquyen.js
   Màn hình Phân quyền người dùng — gọi API /phan-quyen/api/*
   3 tầng: thống kê (KPI) · tra tìm (danh sách tài khoản) · thao tác (ma trận quyền)
   ========================================================================== */
(function () {
  'use strict';

  var GOC = window.PQ_GOC || '/phan-quyen/';
  if (GOC.slice(-1) !== '/') GOC += '/';
  var QUYEN_TOI = window.PQ_QUYEN || {};
  var ME = window.PQ_ME || '';
  var CSRF = (document.querySelector('meta[name="csrf-token"]') || {}).content || '';

  var TEN_HANH_DONG = {
    LOGIN: 'Đăng nhập',
    CREATE_USER: 'Tạo tài khoản',
    UPDATE_PERMISSIONS: 'Cập nhật quyền',
    SUSPEND: 'Ngừng dùng',
    REACTIVATE: 'Kích hoạt lại',
    RESET_PASSWORD: 'Đặt lại mật khẩu'
  };

  var TEN_VAI_TRO = {
    admin: 'Quản trị viên (Full)',
    editor: 'Biên tập',
    viewer: 'Chỉ xem',
    custom: 'Tùy chỉnh'
  };

  var TRANG_THAI = {
    active: 'Hoạt động',
    inactive: 'Ngừng dùng'
  };

  var TEN_QUYEN = {
    can_see_menu: 'Thấy menu',
    can_view: 'Xem',
    can_create: 'Thêm mới',
    can_edit: 'Chỉnh sửa',
    can_delete: 'Xóa',
    can_export: 'Xuất file'
  };

  var ICON_MENU = {
    'investment-ledger': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="3" width="16" height="18" rx="2"/><path d="M8 8h8M8 12h8M8 16h5"/></svg>',
    'stock-pnl-report': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M4 19V5"/><path d="M4 19h16"/><path d="m7 15 4-4 3 3 4-6"/></svg>',
    'cash-flow': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="6" width="20" height="12" rx="2"/><circle cx="12" cy="12" r="2.5"/><path d="M6 12h.01M18 12h.01"/></svg>',
    'expense-manager': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M6 7h12l1 13H5L6 7z"/><path d="M9 7a3 3 0 0 1 6 0"/></svg>',
    'user-permissions': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="m9 12 2 2 4-4"/></svg>'
  };

  var ICON_MENU_MAC_DINH = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="2"/><path d="M3 9h18M9 21V9"/></svg>';

  var state = {
    data: null,
    tuKhoa: '',
    locTrangThai: '',
    nguoiDangChon: null,
    dangSuaId: null,
    resetUserId: null,
    dirty: false
  };

  function $(sel, root) { return (root || document).querySelector(sel); }
  function $$(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }

  function esc(v) {
    return String(v == null ? '' : v)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function dinhDangThoiGian(v) {
    if (!v) return '—';
    var s = String(v);
    var d = new Date(s);
    if (isNaN(d.getTime())) return s.replace('T', ' ').slice(0, 16);
    function p(n) { return n < 10 ? '0' + n : '' + n; }
    return p(d.getDate()) + '/' + p(d.getMonth() + 1) + '/' + d.getFullYear() + ' ' + p(d.getHours()) + ':' + p(d.getMinutes());
  }

  function chuDauHoTen(u) {
    var ten = ((u && (u.full_name || u.username)) || '?').trim();
    var tu = ten.split(/\s+/);
    var cuoi = tu[tu.length - 1] || ten;
    return cuoi.slice(0, 2).toUpperCase();
  }

  function hienThiLoi(el, thongDiep) {
    if (!el) return;
    if (!thongDiep) {
      el.hidden = true;
      el.textContent = '';
      return;
    }
    el.hidden = false;
    el.textContent = thongDiep;
  }

  function toast(thongDiep, loai) {
    var wrap = $('#pq-toast-wrap');
    if (!wrap) return;
    var el = document.createElement('div');
    el.className = 'pq-toast' + (loai === 'error' ? ' pq-toast--error' : (loai === 'ok' ? ' pq-toast--ok' : ''));
    el.textContent = thongDiep;
    wrap.appendChild(el);
    setTimeout(function () {
      if (el.parentNode) el.parentNode.removeChild(el);
    }, 3200);
  }

  function goiAPI(url, tuyChon) {
    var opt = tuyChon || {};
    var headers = { 'Accept': 'application/json' };
    if (opt.body !== undefined) headers['Content-Type'] = 'application/json';
    if (opt.method && opt.method !== 'GET') headers['X-CSRF-Token'] = CSRF;
    return fetch(url, {
      method: opt.method || 'GET',
      headers: headers,
      body: opt.body !== undefined ? JSON.stringify(opt.body) : undefined,
      credentials: 'same-origin'
    }).then(function (res) {
      return res.json().catch(function () { return {}; }).then(function (kq) {
        if (!res.ok || kq.ok === false) {
          var loi = new Error(kq.error || ('Lỗi ' + res.status));
          loi.status = res.status;
          throw loi;
        }
        return kq;
      });
    });
  }

  function coQuyenThaoTac(cot) {
    return !!(QUYEN_TOI && QUYEN_TOI[cot]);
  }

  function tenDayDu(u) {
    return (u && (u.full_name || u.username)) || '—';
  }

  /* ---------------------------- Tải dữ liệu ---------------------------- */
  function taiDuLieu(giuChon) {
    return goiAPI(GOC + 'api/data').then(function (kq) {
      state.data = kq;
      var users = kq.users || [];
      if (giuChon && state.nguoiDangChon) {
        var con = users.some(function (u) { return String(u.id) === String(state.nguoiDangChon); });
        if (!con) state.nguoiDangChon = null;
      }
      if (!state.nguoiDangChon && users.length) {
        var dsLoc = nguoiDungSauLoc();
        state.nguoiDangChon = String((dsLoc[0] || users[0]).id);
      }
      state.dirty = false;
      veThongKe();
      veDanhSach();
      veChiTiet();
    }).catch(function (loi) {
      toast(loi.message || 'Không tải được dữ liệu phân quyền.', 'error');
      $('#pq-user-list').innerHTML = '<div class="pq-side__empty">Không tải được dữ liệu: ' + esc(loi.message || '') + '</div>';
    });
  }

  function timNguoiDung(id) {
    if (!state.data || !state.data.users) return null;
    for (var i = 0; i < state.data.users.length; i++) {
      if (String(state.data.users[i].id) === String(id)) return state.data.users[i];
    }
    return null;
  }

  /* ------------------------------ Thống kê ------------------------------ */
  function veThongKe() {
    var d = state.data || {};
    var users = d.users || [];
    var active = 0;
    var inactive = 0;
    var admin = 0;

    users.forEach(function (u) {
      if ((u.status || 'active') === 'active') active += 1;
      else inactive += 1;
      if ((u.role_preset || '') === 'admin') admin += 1;
    });

    $('#kpi-total').textContent = users.length;
    $('#kpi-active').textContent = active;
    $('#kpi-inactive').textContent = inactive;
    $('#kpi-admin').textContent = admin;

    var nutTao = $('#pq-open-create');
    if (nutTao) nutTao.hidden = !coQuyenThaoTac('can_create');
    var nutXuat = $('#pq-export-btn');
    if (nutXuat) nutXuat.hidden = !coQuyenThaoTac('can_export');
  }

  /* --------------------------- Danh sách tài khoản -------------------------- */
  function nguoiDungSauLoc() {
    var d = state.data || {};
    var users = (d.users || []).slice();
    var tk = state.tuKhoa.trim().toLowerCase();
    return users.filter(function (u) {
      if (state.locTrangThai && (u.status || 'active') !== state.locTrangThai) return false;
      if (!tk) return true;
      var goc = [u.username, u.full_name, u.email, u.note].join(' ').toLowerCase();
      return goc.indexOf(tk) !== -1 || ('@' + String(u.username || '').toLowerCase()).indexOf(tk) !== -1;
    });
  }

  function veDanhSach() {
    var d = state.data || {};
    var ds = nguoiDungSauLoc();
    var box = $('#pq-user-list');
    $('#pq-user-count').textContent = ds.length + '/' + ((d.users || []).length);

    if (!ds.length) {
      box.innerHTML = '<div class="pq-side__empty">Không có tài khoản phù hợp bộ lọc.</div>';
      return;
    }

    box.innerHTML = ds.map(function (u) {
      var id = String(u.id);
      var trangThai = u.status || 'active';
      var active = String(state.nguoiDangChon) === id;
      return '<button type="button" class="pq-user-item' + (active ? ' is-active' : '') + '" data-user-id="' + esc(id) + '"' +
        ' role="option" aria-selected="' + (active ? 'true' : 'false') + '">' +
        '<span class="pq-user-item__info">' +
          '<span class="pq-user-item__name">' + esc(tenDayDu(u)) + '</span>' +
          '<span class="pq-user-item__username">@' + esc(u.username || '') + '</span>' +
        '</span>' +
        '<span class="pq-status pq-status--' + esc(trangThai) + '">' + esc(TRANG_THAI[trangThai] || trangThai) + '</span>' +
        '</button>';
    }).join('');
  }

  /* -------------------------- Chi tiết + ma trận -------------------------- */
  function datTrangThaiMaTran(thongDiep, loai) {
    var el = $('#pq-matrix-status');
    if (!el) return;
    el.textContent = thongDiep;
    el.classList.toggle('is-warn', loai === 'warn');
    el.classList.toggle('is-ok', loai === 'ok');
  }

  function veChiTiet() {
    var body = $('#pq-detail-body');
    var empty = $('#pq-detail-empty');
    var uid = state.nguoiDangChon;
    var u = uid ? timNguoiDung(uid) : null;
    if (!u) {
      body.hidden = true;
      empty.hidden = false;
      return;
    }
    empty.hidden = true;
    body.hidden = false;

    var d = state.data || {};
    var menus = d.menus || [];
    var cacQuyen = d.cac_quyen || [];
    var quyenUser = (d.permissions || {})[String(u.id)] || {};
    var laAdmin = (u.role_preset || '') === 'admin';
    var coSua = coQuyenThaoTac('can_edit');
    var laToi = (u.username === ME) || (d.me && String(d.me.id) === String(u.id));
    var trangThai = u.status || 'active';

    $('#pq-detail-avatar').textContent = chuDauHoTen(u);
    $('#pq-detail-name').textContent = u.full_name || u.username || '—';
    $('#pq-detail-username').textContent = '@' + (u.username || '');
    $('#pq-detail-lastlogin').textContent = dinhDangThoiGian(u.last_login_at);

    /* Nút thao tác trên đầu thẻ */
    var nutTrangThai = $('#pq-btn-status');
    var coNut = coSua && !laToi;
    nutTrangThai.hidden = !coNut;
    nutTrangThai.textContent = trangThai === 'active' ? 'Ngừng dùng' : 'Kích hoạt';
    nutTrangThai.classList.toggle('btn--danger', trangThai === 'active');
    nutTrangThai.disabled = !coSua;

    var btnSua = $('#pq-btn-edit');
    btnSua.hidden = !coSua;
    var btnMatKhau = $('#pq-btn-reset');
    btnMatKhau.hidden = !coSua;

    /* Nhóm quyền */
    var roleSel = $('#pq-role-select');
    roleSel.value = u.role_preset || 'custom';
    roleSel.disabled = !coSua;

    /* Sao chép quyền từ tài khoản khác */
    var copySel = $('#pq-copy-select');
    var dsKhac = (d.users || []).filter(function (x) { return String(x.id) !== String(u.id); });
    copySel.innerHTML = '<option value="">Sao chép quyền từ...</option>' + dsKhac.map(function (x) {
      return '<option value="' + esc(x.id) + '">' + esc(tenDayDu(x)) + ' (@' + esc(x.username || '') + ')</option>';
    }).join('');
    var khongChepDuoc = !coSua || laAdmin;
    copySel.disabled = khongChepDuoc || !dsKhac.length;
    $('#pq-apply-btn').disabled = khongChepDuoc || !dsKhac.length;

    /* Ma trận quyền */
    var head = '<tr><th>Menu chức năng</th>' + cacQuyen.map(function (cot) {
      return '<th>' + esc(TEN_QUYEN[cot] || (d.ten_quyen || {})[cot] || cot) + '</th>';
    }).join('') + '</tr>';
    $('#pq-matrix-head').innerHTML = head;

    var rows = menus.map(function (m) {
      var code = m.menu_code;
      var q = quyenUser[code] || {};
      var o = cacQuyen.map(function (cot) {
        var checked = laAdmin ? true : !!q[cot];
        return '<td><input type="checkbox" data-menu="' + esc(code) + '" data-quyen="' + esc(cot) + '"' +
          ' aria-label="' + esc((m.menu_name || code) + ' — ' + (TEN_QUYEN[cot] || cot)) + '"' +
          (checked ? ' checked' : '') + ((laAdmin || !coSua) ? ' disabled' : '') + '></td>';
      }).join('');
      return '<tr data-matrix-row="' + esc(code) + '">' +
        '<td><div class="pq-matrix__menu">' + (ICON_MENU[code] || ICON_MENU_MAC_DINH) +
        '<span>' + esc(m.menu_name || code) + '</span></div></td>' + o + '</tr>';
    }).join('');
    $('#pq-matrix-body').innerHTML = rows || '<tr><td colspan="' + (cacQuyen.length + 1) + '" class="pq-empty">Chưa có menu nào.</td></tr>';

    $('#pq-matrix-save').hidden = !(coSua && !laAdmin);

    if (laAdmin) {
      datTrangThaiMaTran('Tài khoản Quản trị viên luôn có toàn quyền ở mọi menu.', '');
    } else if (!coSua) {
      datTrangThaiMaTran('Bạn chỉ có quyền xem ma trận, không được chỉnh sửa.', '');
    } else {
      datTrangThaiMaTran('Sẵn sàng cấu hình phân quyền', 'ok');
    }
  }

  function danhDauThayDoi(thongDiep) {
    state.dirty = true;
    datTrangThaiMaTran(thongDiep || 'Có thay đổi chưa lưu', 'warn');
  }

  function luuMaTran() {
    var uid = state.nguoiDangChon;
    if (!uid || !coQuyenThaoTac('can_edit')) return;
    var quyen = {};
    $$('#pq-matrix-body input[type="checkbox"]').forEach(function (cb) {
      var menu = cb.getAttribute('data-menu');
      var cot = cb.getAttribute('data-quyen');
      if (!quyen[menu]) quyen[menu] = {};
      quyen[menu][cot] = cb.checked;
    });
    var nut = $('#pq-matrix-save');
    nut.disabled = true;
    goiAPI(GOC + 'api/users/' + encodeURIComponent(uid) + '/permissions', {
      method: 'PUT',
      body: { permissions: quyen }
    }).then(function () {
      state.dirty = false;
      toast('Đã lưu phân quyền.', 'ok');
      return taiDuLieu(true);
    }).catch(function (loi) {
      toast(loi.message || 'Không lưu được phân quyền.', 'error');
    }).then(function () {
      nut.disabled = false;
    });
  }

  function apDung() {
    var uid = state.nguoiDangChon;
    var u = timNguoiDung(uid);
    if (!u || !coQuyenThaoTac('can_edit')) return;

    /* 1) Sao chép quyền từ tài khoản khác vào ma trận hiện tại */
    var copyId = $('#pq-copy-select').value;
    if (copyId) {
      var nguon = timNguoiDung(copyId);
      var q = (state.data.permissions || {})[copyId] || {};
      $$('#pq-matrix-body input[type="checkbox"]').forEach(function (cb) {
        if (cb.disabled) return;
        var menu = cb.getAttribute('data-menu');
        var cot = cb.getAttribute('data-quyen');
        cb.checked = !!((q[menu] || {})[cot]);
      });
      danhDauThayDoi('Đã sao chép quyền từ ' + tenDayDu(nguon) + ' — bấm Lưu phân quyền để lưu.');
      return;
    }

    /* 2) Áp dụng nhóm quyền đang chọn */
    var role = $('#pq-role-select').value;
    var roleCu = u.role_preset || 'custom';
    if (role === roleCu) {
      toast('Chọn tài khoản cần sao chép quyền hoặc đổi nhóm quyền trước khi áp dụng.', 'error');
      return;
    }
    var nut = $('#pq-apply-btn');
    nut.disabled = true;
    goiAPI(GOC + 'api/users/' + encodeURIComponent(uid), {
      method: 'PATCH',
      body: { role_preset: role }
    }).then(function () {
      if (role === 'custom' || role === 'admin') return null;
      var mau = (state.data.quyen_mau || {})[role] || {};
      var quyen = {};
      (state.data.menus || []).forEach(function (m) { quyen[m.menu_code] = mau; });
      return goiAPI(GOC + 'api/users/' + encodeURIComponent(uid) + '/permissions', {
        method: 'PUT',
        body: { permissions: quyen }
      });
    }).then(function () {
      state.dirty = false;
      toast('Đã áp dụng nhóm quyền ' + (TEN_VAI_TRO[role] || role) + '.', 'ok');
      return taiDuLieu(true);
    }).catch(function (loi) {
      toast(loi.message || 'Không áp dụng được nhóm quyền.', 'error');
    }).then(function () {
      nut.disabled = false;
    });
  }

  /* ------------------------------ Biểu mẫu ------------------------------- */
  var HINT_MAC_DINH = 'Tài khoản 3–64 ký tự: chữ, số, dấu chấm, gạch dưới, gạch nối.';

  function hienThiGoiY(thongDiep) {
    var el = $('#pq-user-hint');
    if (!el) return;
    if (thongDiep) {
      el.textContent = thongDiep;
      el.classList.add('form-hint--loi');
    } else {
      el.textContent = HINT_MAC_DINH;
      el.classList.remove('form-hint--loi');
    }
  }

  function moPanelNguoiDung() {
    var panel = $('#pq-user-panel');
    if (!panel) return;
    panel.hidden = false;
    try { panel.scrollIntoView({ behavior: 'smooth', block: 'start' }); } catch (e) { /* bỏ qua */ }
  }

  function dongPanelNguoiDung() {
    var panel = $('#pq-user-panel');
    if (panel) panel.hidden = true;
  }
  function moModal(id) {
    var el = $(id);
    if (el) el.hidden = false;
  }

  function dongModal(id) {
    var el = $(id);
    if (el) el.hidden = true;
  }

  function moTaoMoi() {
    if (!coQuyenThaoTac('can_create')) return;
    state.dangSuaId = null;
    $('#pq-user-modal-title').textContent = 'Thêm tài khoản';
    $('#pq-user-submit').textContent = 'Tạo tài khoản';
    $('#pq-user-id').value = '';
    $('#pq-f-username').value = '';
    $('#pq-f-username').disabled = false;
    $('#pq-f-fullname').value = '';
    $('#pq-f-email').value = '';
    $('#pq-f-role').value = 'viewer';
    $('#pq-f-status').value = 'active';
    $('#pq-f-password').value = '';
    $('#pq-password-field').hidden = false;
    $('#pq-f-note').value = '';
    $('#pq-f-must-change').checked = true;
    $('#pq-must-change-wrap').hidden = false;
    hienThiGoiY('');
    moPanelNguoiDung();
    setTimeout(function () { $('#pq-f-username').focus(); }, 20);
  }

  function moSua(u) {
    if (!coQuyenThaoTac('can_edit') || !u) return;
    state.dangSuaId = String(u.id);
    $('#pq-user-modal-title').textContent = 'Sửa thông tin tài khoản';
    $('#pq-user-submit').textContent = 'Lưu thay đổi';
    $('#pq-user-id').value = String(u.id);
    $('#pq-f-username').value = u.username || '';
    $('#pq-f-username').disabled = true;
    $('#pq-f-fullname').value = u.full_name || '';
    $('#pq-f-email').value = u.email || '';
    $('#pq-f-role').value = u.role_preset || 'custom';
    $('#pq-f-status').value = u.status || 'active';
    $('#pq-f-password').value = '';
    $('#pq-password-field').hidden = true;
    $('#pq-f-note').value = u.note || '';
    $('#pq-f-must-change').checked = !!u.must_change_password;
    $('#pq-must-change-wrap').hidden = false;
    hienThiGoiY('');
    moPanelNguoiDung();
    setTimeout(function () { $('#pq-f-fullname').focus(); }, 20);
  }

  function guiFormNguoiDung(ev) {
    ev.preventDefault();
    if (state.dangSuaId && !coQuyenThaoTac('can_edit')) return;
    if (!state.dangSuaId && !coQuyenThaoTac('can_create')) return;
    hienThiGoiY('');
    var laSua = !!state.dangSuaId;
    var body = {
      full_name: $('#pq-f-fullname').value.trim(),
      email: $('#pq-f-email').value.trim(),
      role_preset: $('#pq-f-role').value,
      status: $('#pq-f-status').value,
      note: $('#pq-f-note').value.trim(),
      must_change_password: $('#pq-f-must-change').checked
    };
    if (!body.full_name) {
      hienThiGoiY('Chưa nhập tên người dùng.');
      return;
    }
    var url = GOC + 'api/users';
    var method = 'POST';
    if (laSua) {
      url += '/' + encodeURIComponent(state.dangSuaId);
      method = 'PATCH';
    } else {
      body.username = $('#pq-f-username').value.trim();
      body.password = $('#pq-f-password').value;
      if (!body.username) {
        hienThiGoiY('Chưa nhập tài khoản.');
        return;
      }
      if (!body.password || body.password.length < 6) {
        hienThiGoiY('Mật khẩu ban đầu phải có ít nhất 6 ký tự.');
        return;
      }
    }
    var nut = $('#pq-user-submit');
    nut.disabled = true;
    goiAPI(url, { method: method, body: body }).then(function (kq) {
      dongPanelNguoiDung();
      if (!laSua && kq && kq.user && kq.user.id) state.nguoiDangChon = String(kq.user.id);
      toast(laSua ? 'Đã cập nhật tài khoản.' : 'Đã tạo tài khoản mới.', 'ok');
      return taiDuLieu(true);
    }).catch(function (loi) {
      hienThiGoiY(loi.message || 'Không lưu được tài khoản.');
    }).then(function () {
      nut.disabled = false;
    });
  }

  function moDatLaiMatKhau(u) {
    if (!coQuyenThaoTac('can_edit') || !u) return;
    state.resetUserId = String(u.id);
    $('#pq-reset-user').textContent = u.username || '';
    $('#pq-reset-password').value = '';
    hienThiLoi($('#pq-reset-error'), '');
    moModal('#pq-reset-modal');
    setTimeout(function () { $('#pq-reset-password').focus(); }, 20);
  }

  function guiDatLaiMatKhau(ev) {
    ev.preventDefault();
    if (!coQuyenThaoTac('can_edit') || !state.resetUserId) return;
    var errEl = $('#pq-reset-error');
    hienThiLoi(errEl, '');
    var matKhau = $('#pq-reset-password').value;
    if (!matKhau || matKhau.length < 6) {
      hienThiLoi(errEl, 'Mật khẩu mới phải có ít nhất 6 ký tự.');
      return;
    }
    var nut = ev.submitter || $('#pq-reset-form button[type="submit"]');
    if (nut) nut.disabled = true;
    goiAPI(GOC + 'api/users/' + encodeURIComponent(state.resetUserId) + '/reset-password', {
      method: 'POST',
      body: { new_password: matKhau }
    }).then(function () {
      dongModal('#pq-reset-modal');
      toast('Đã đặt lại mật khẩu.', 'ok');
      return taiDuLieu(true);
    }).catch(function (loi) {
      hienThiLoi(errEl, loi.message || 'Không đặt lại được mật khẩu.');
    }).then(function () {
      if (nut) nut.disabled = false;
    });
  }

  function doiTrangThai(u, trangThaiMoi) {
    if (!coQuyenThaoTac('can_edit') || !u) return;
    var cauHoi = trangThaiMoi === 'inactive'
      ? ('Ngừng dùng tài khoản ' + u.username + '? Tài khoản này sẽ không đăng nhập được.')
      : ('Kích hoạt lại tài khoản ' + u.username + '?');
    if (!window.confirm(cauHoi)) return;
    goiAPI(GOC + 'api/users/' + encodeURIComponent(u.id), {
      method: 'PATCH',
      body: { status: trangThaiMoi }
    }).then(function () {
      toast(trangThaiMoi === 'inactive' ? 'Đã ngừng dùng tài khoản.' : 'Đã kích hoạt lại tài khoản.', 'ok');
      return taiDuLieu(true);
    }).catch(function (loi) {
      toast(loi.message || 'Không cập nhật được trạng thái.', 'error');
    });
  }

  /* ----------------------------- Gắn sự kiện ---------------------------- */
  function ganSuKien() {
    $('#pq-search').addEventListener('input', function (e) {
      state.tuKhoa = e.target.value || '';
      veDanhSach();
    });
    $('#pq-status-filter').addEventListener('change', function (e) {
      state.locTrangThai = e.target.value || '';
      veDanhSach();
    });
    $('#pq-reload-btn').addEventListener('click', function () {
      taiDuLieu(true);
    });
    $('#pq-open-create').addEventListener('click', moTaoMoi);
    $('#pq-export-btn').addEventListener('click', function () {
      if (!coQuyenThaoTac('can_export')) return;
      window.location.href = GOC + 'api/export';
    });

    $('#pq-user-list').addEventListener('click', function (e) {
      var nut = e.target.closest('[data-user-id]');
      if (!nut) return;
      var id = nut.getAttribute('data-user-id');
      if (String(state.nguoiDangChon) === String(id)) return;
      if (state.dirty && !window.confirm('Có thay đổi chưa lưu. Chuyển sang tài khoản khác?')) return;
      state.dirty = false;
      state.nguoiDangChon = String(id);
      veDanhSach();
      veChiTiet();
    });

    $('#pq-btn-status').addEventListener('click', function () {
      var u = timNguoiDung(state.nguoiDangChon);
      if (!u) return;
      doiTrangThai(u, (u.status || 'active') === 'active' ? 'inactive' : 'active');
    });
    $('#pq-btn-edit').addEventListener('click', function () {
      moSua(timNguoiDung(state.nguoiDangChon));
    });
    $('#pq-btn-reset').addEventListener('click', function () {
      moDatLaiMatKhau(timNguoiDung(state.nguoiDangChon));
    });

    $('#pq-apply-btn').addEventListener('click', apDung);
    $('#pq-matrix-save').addEventListener('click', luuMaTran);

    $('#pq-matrix-body').addEventListener('change', function (e) {
      var cb = e.target.closest('input[type="checkbox"]');
      if (!cb || cb.disabled) return;
      var tr = cb.closest('tr');
      if (tr) tr.classList.add('is-dirty');
      danhDauThayDoi('Có thay đổi chưa lưu');
    });

    $('#pq-user-form').addEventListener('submit', guiFormNguoiDung);
    $('#pq-reset-form').addEventListener('submit', guiDatLaiMatKhau);
    $('#pq-user-panel-close').addEventListener('click', dongPanelNguoiDung);
    $$('[data-pq-close-user]').forEach(function (nut) {
      nut.addEventListener('click', dongPanelNguoiDung);
    });

    document.addEventListener('click', function (e) {
      var nutDong = e.target.closest('[data-pq-close]');
      if (nutDong) {
        var modal = nutDong.closest('.pq-modal');
        if (modal) modal.hidden = true;
      }
      if (e.target.classList && e.target.classList.contains('pq-modal')) {
        e.target.hidden = true;
      }
    });

    document.addEventListener('keydown', function (e) {
      if (e.key !== 'Escape') return;
      $$('.pq-modal').forEach(function (m) { m.hidden = true; });
      dongPanelNguoiDung();
    });
  }

  ganSuKien();
  taiDuLieu(false);
})();
