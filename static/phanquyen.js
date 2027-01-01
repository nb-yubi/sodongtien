/* ==========================================================================
   File: static/phanquyen.js
   Màn hình Phân quyền người dùng — gọi API /phan-quyen/api/*
   Thống kê (KPI) · thao tác (bảng tài khoản + ngăn kéo sửa kiểu Chi tiêu + ma trận quyền)
   ========================================================================== */
(function () {
  'use strict';

  var GOC = window.PQ_GOC || '/phan-quyen/';
  if (GOC.slice(-1) !== '/') GOC += '/';
  var QUYEN_TOI = window.PQ_QUYEN || {};
  var CSRF = (document.querySelector('meta[name="csrf-token"]') || {}).content || '';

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

  var OPTION_VAI_TRO = [
    ['viewer', 'Chỉ xem'],
    ['editor', 'Biên tập'],
    ['admin', 'Quản trị viên'],
    ['custom', 'Tùy chỉnh']
  ];

  var OPTION_TRANG_THAI = [
    ['active', 'Đang hoạt động'],
    ['inactive', 'Ngừng dùng']
  ];

  var ICON_MENU = {
    'invest-stocks': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="3" width="16" height="18" rx="2"/><path d="M8 8h8M8 12h8M8 16h5"/></svg>',
    'invest-savings': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M3 10 12 4l9 6"/><path d="M5 10v9h14v-9"/><path d="M9 19v-5h6v5"/></svg>',
    'invest-funds': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3a9 9 0 1 0 9 9h-9z"/><path d="M12 3v9h9A9 9 0 0 0 12 3z"/></svg>',
    'invest-auto': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M20 12a8 8 0 0 1-14.3 4.9"/><path d="M4 12a8 8 0 0 1 14.3-4.9"/><path d="M18 3v4h-4M6 21v-4h4"/></svg>',
    'cash-flow': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="6" width="20" height="12" rx="2"/><circle cx="12" cy="12" r="2.5"/><path d="M6 12h.01M18 12h.01"/></svg>',
    'expense-manager': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M6 7h12l1 13H5L6 7z"/><path d="M9 7a3 3 0 0 1 6 0"/></svg>',
    'report-stock-pnl': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M4 19V5"/><path d="M4 19h16"/><path d="m7 15 4-4 3 3 4-6"/></svg>',
    'report-price-board': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M7 4v16M7 8h0M5 8h4v6H5zM17 4v16M15 5h4v8h-4z"/></svg>',
    'report-asset-stats': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="4"/><path d="M12 3v5M12 16v5M3 12h5M16 12h5"/></svg>',
    'user-permissions': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="m9 12 2 2 4-4"/></svg>'
  };

  var ICON_MENU_MAC_DINH = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="2"/><path d="M3 9h18M9 21V9"/></svg>';

  var ICON_EDIT = '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 20h9"/><path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4Z"/></svg>';

  var COT_BANG = 7;

  var state = {
    data: null,
    tuKhoa: '',
    locTrangThai: '',
    locNhomQuyen: '',
    nguoiDangChon: null,
    cheDoForm: null, // null | 'add' | 'edit' — ngăn kéo thêm/sửa tài khoản
    dangSuaId: null,
    dirty: false,
    dangLuu: false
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

  function toast(thongDiep, loai) {
    var wrap = $('#pq-toast-wrap');
    if (!wrap) return;
    /* Không xếp chồng nhiều thông báo giống hệt nhau khi người dùng bấm lặp. */
    for (var i = 0; i < wrap.children.length; i++) {
      if (wrap.children[i].textContent === thongDiep) return;
    }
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
      if (state.dangSuaId && !timNguoiDung(state.dangSuaId)) state.dangSuaId = null;
      state.dirty = false;
      veThongKe();
      veDanhSach();
      veChiTiet();
    }).catch(function (loi) {
      toast(loi.message || 'Không tải được dữ liệu phân quyền.', 'error');
      var box = $('#pq-user-list');
      if (box) box.innerHTML = '<tr><td colspan="' + COT_BANG + '" class="pq-empty">Không tải được dữ liệu: ' + esc(loi.message || '') + '</td></tr>';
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
  }

  /* --------------------------- Danh sách tài khoản -------------------------- */
  function nguoiDungSauLoc() {
    var d = state.data || {};
    var users = (d.users || []).slice();
    var tk = state.tuKhoa.trim().toLowerCase();
    return users.filter(function (u) {
      if (state.locTrangThai && (u.status || 'active') !== state.locTrangThai) return false;
      if (state.locNhomQuyen && (u.role_preset || 'custom') !== state.locNhomQuyen) return false;
      if (!tk) return true;
      var goc = [u.username, u.full_name, u.email, u.note].join(' ').toLowerCase();
      return goc.indexOf(tk) !== -1 || ('@' + String(u.username || '').toLowerCase()).indexOf(tk) !== -1;
    });
  }

  /* ------------------------------ Biểu mẫu ------------------------------- */
  var HINT_MAC_DINH = 'Tài khoản 3–64 ký tự: chữ, số, dấu chấm, gạch dưới, gạch nối.';

  function datGoiY(thongDiep, laLoi) {
    var el = $('#pq-user-hint');
    if (!el) return;
    el.textContent = thongDiep || '';
    el.className = 'form-hint' + (laLoi ? ' form-hint--loi' : '');
  }

  function hienThiGoiY(thongDiep) {
    if (thongDiep) datGoiY(thongDiep, true);
    else datGoiY(state.cheDoForm === 'add' ? HINT_MAC_DINH : '', false);
  }

  function truongInput(prefix, name, nhan, value, opts) {
    opts = opts || {};
    var id = 'pq-' + prefix + '-' + name;
    var attrs = ' type="' + esc(opts.type || 'text') + '"';
    if (opts.maxlength) attrs += ' maxlength="' + opts.maxlength + '"';
    if (opts.placeholder) attrs += ' placeholder="' + esc(opts.placeholder) + '"';
    if (opts.disabled) attrs += ' disabled';
    if (opts.required) attrs += ' required';
    return '<div class="field' + (opts.cls ? ' ' + opts.cls : '') + '">' +
      '<label for="' + id + '">' + esc(nhan) + '</label>' +
      '<input id="' + id + '" data-f="' + name + '"' + attrs + ' value="' + esc(value == null ? '' : value) + '">' +
      '</div>';
  }

  function truongChon(prefix, name, nhan, options, value, disabled) {
    var id = 'pq-' + prefix + '-' + name;
    return '<div class="field">' +
      '<label for="' + id + '">' + esc(nhan) + '</label>' +
      '<select id="' + id + '" data-f="' + name + '"' + (disabled ? ' disabled' : '') + '>' +
      options.map(function (o) {
        return '<option value="' + esc(o[0]) + '"' + (String(value) === String(o[0]) ? ' selected' : '') + '>' + esc(o[1]) + '</option>';
      }).join('') +
      '</select></div>';
  }

  function truongDoiMatKhau(prefix, checked, disabled, cls) {
    var id = 'pq-' + prefix + '-must_change_password';
    return '<div class="field pq-check-field' + (cls ? ' ' + cls : '') + '">' +
      '<label class="pq-check" for="' + id + '">' +
      '<input id="' + id + '" data-f="must_change_password" type="checkbox"' +
      (checked ? ' checked' : '') + (disabled ? ' disabled' : '') + '>' +
      '<span>Yêu cầu đổi mật khẩu ở lần đăng nhập tới</span>' +
      '</label></div>';
  }

  function formNguoiDungHTML(u, prefix, cheDo) {
    var r = u || {};
    var laSua = cheDo === 'edit';
    var laThem = cheDo === 'add';
    var html = '<div class="form-grid pq-form-grid" data-form="' + prefix + '">';

    html += truongInput(prefix, 'username', 'Tài khoản', r.username || '', {
      maxlength: 64, placeholder: 'vd: nguyen.van.a',
      disabled: laSua, required: laThem
    });
    html += truongInput(prefix, 'full_name', 'Họ tên', r.full_name || '', {
      maxlength: 120, placeholder: 'Nguyễn Văn A', required: true
    });
    html += truongInput(prefix, 'email', 'Email (không bắt buộc)', r.email || '', {
      type: 'email', maxlength: 160, placeholder: 'email@example.com'
    });
    html += truongChon(prefix, 'role_preset', 'Nhóm quyền', OPTION_VAI_TRO,
      r.role_preset || (laThem ? 'viewer' : 'custom'), false);
    html += truongChon(prefix, 'status', 'Trạng thái', OPTION_TRANG_THAI,
      r.status || 'active', false);

    if (laThem) {
      html += truongInput(prefix, 'password', 'Mật khẩu ban đầu', '', {
        type: 'password', placeholder: 'Tối thiểu 6 ký tự', required: true
      });
      html += truongInput(prefix, 'note', 'Ghi chú', r.note || '', {
        maxlength: 255, placeholder: 'Ghi chú nội bộ (không bắt buộc)', cls: 'field--full'
      });
      html += truongDoiMatKhau(prefix, true, false, 'field--full');
    } else {
      html += truongInput(prefix, 'password', 'Mật khẩu mới', '', {
        type: 'password', placeholder: 'Để trống nếu giữ nguyên'
      });
      html += truongInput(prefix, 'note', 'Ghi chú', r.note || '', {
        maxlength: 255, placeholder: 'Ghi chú nội bộ (không bắt buộc)', cls: 'field--full'
      });
      html += truongDoiMatKhau(prefix, !!r.must_change_password, false, 'field--full');
    }

    html += '</div>';
    return html;
  }

  function docFormNguoiDung(scope) {
    function lay(ten) { return scope.querySelector('[data-f="' + ten + '"]'); }
    var body = {
      full_name: (lay('full_name').value || '').trim(),
      email: (lay('email').value || '').trim(),
      role_preset: lay('role_preset').value,
      status: lay('status').value,
      note: (lay('note').value || '').trim(),
      must_change_password: !!(lay('must_change_password') || {}).checked
    };
    var uEl = lay('username');
    if (uEl && !uEl.disabled) body.username = (uEl.value || '').trim();
    var pEl = lay('password');
    if (pEl) body.password = pEl.value || '';
    return body;
  }

  /* -------------------------- Vẽ bảng tài khoản -------------------------- */
  function veDanhSach() {
    var d = state.data || {};
    var ds = nguoiDungSauLoc();
    var box = $('#pq-user-list');
    if (!box) return;
    var count = $('#pq-user-count');
    if (count) count.textContent = 'Hiển thị ' + ds.length + '/' + ((d.users || []).length) + ' tài khoản';

    if (!ds.length) {
      box.innerHTML = '<tr><td colspan="' + COT_BANG + '" class="pq-empty">Không có tài khoản phù hợp bộ lọc.</td></tr>';
      return;
    }

    var coSua = coQuyenThaoTac('can_edit');
    box.innerHTML = ds.map(function (u) {
      var id = String(u.id);
      var active = String(state.nguoiDangChon) === id;
      var trangThai = u.status || 'active';

      var html = '<tr class="pq-user-row' + (active ? ' is-active' : '') +
        '" data-user-id="' + esc(id) + '">';
      html += '<td class="mono">' + esc(u.username || '—') + '</td>';
      html += '<td>' + esc(u.full_name || '—') + '</td>';
      html += '<td>' + (u.email ? esc(u.email) : '<span class="muted">—</span>') + '</td>';
      html += '<td>' + esc(TEN_VAI_TRO[u.role_preset] || u.role_preset || '—') + '</td>';
      html += '<td><span class="pq-status pq-status--' + esc(trangThai) + '">' +
        esc(TRANG_THAI[trangThai] || trangThai) + '</span></td>';
      html += '<td class="pq-note-cell">' + (u.note ? esc(u.note) : '<span class="muted">—</span>') + '</td>';
      html += '<td><div class="actions">' +
        (coSua ? '<button class="icon-btn icon-btn--sm" type="button" data-sua="' + esc(id) + '" title="Sửa tài khoản">' +
          ICON_EDIT + '</button>' : '') +
        '</div></td></tr>';
      return html;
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
      var moTa = m.description ? ' title="' + esc(m.description) + '"' : '';
      return '<tr data-matrix-row="' + esc(code) + '">' +
        '<td><div class="pq-matrix__menu">' + (ICON_MENU[code] || ICON_MENU_MAC_DINH) +
        '<span' + moTa + '>' + esc(m.menu_name || code) + '</span></div></td>' + o + '</tr>';
    }).join('');
    $('#pq-matrix-body').innerHTML = rows || '<tr><td colspan="' + (cacQuyen.length + 1) + '" class="pq-empty">Chưa có menu nào.</td></tr>';

    var coTheSuaMaTran = coSua && !laAdmin;
    $('#pq-matrix-save').hidden = !coTheSuaMaTran;
    $('#pq-matrix-cancel').hidden = !coTheSuaMaTran;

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
    if (!uid || !coQuyenThaoTac('can_edit') || chanViChuaLuu()) return;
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
    if (!u || !coQuyenThaoTac('can_edit') || chanViChuaLuu()) return;

    /* Sao chép quyền từ tài khoản khác vào ma trận hiện tại */
    var copyId = $('#pq-copy-select').value;
    if (!copyId) {
      toast('Chọn tài khoản cần sao chép quyền trước khi áp dụng.', 'error');
      return;
    }
    var nguon = timNguoiDung(copyId);
    var q = (state.data.permissions || {})[copyId] || {};
    $$('#pq-matrix-body input[type="checkbox"]').forEach(function (cb) {
      if (cb.disabled) return;
      var menu = cb.getAttribute('data-menu');
      var cot = cb.getAttribute('data-quyen');
      cb.checked = !!((q[menu] || {})[cot]);
    });
    danhDauThayDoi('Đã sao chép quyền từ ' + tenDayDu(nguon) + ' — bấm Lưu phân quyền để lưu.');
  }

  function huyBoMaTran() {
    var uid = state.nguoiDangChon;
    var u = timNguoiDung(uid);
    if (!u || !coQuyenThaoTac('can_edit') || (u.role_preset || '') === 'admin') return;
    var q = ((state.data || {}).permissions || {})[String(uid)] || {};
    $$('#pq-matrix-body input[type="checkbox"]').forEach(function (cb) {
      if (cb.disabled) return;
      var menu = cb.getAttribute('data-menu');
      var cot = cb.getAttribute('data-quyen');
      cb.checked = !!((q[menu] || {})[cot]);
    });
    $$('#pq-matrix-body tr.is-dirty').forEach(function (tr) { tr.classList.remove('is-dirty'); });
    var copySel = $('#pq-copy-select');
    if (copySel) copySel.value = '';
    state.dirty = false;
    datTrangThaiMaTran('Đã hủy thay đổi chưa lưu. Sẵn sàng cấu hình phân quyền', '');
    toast('Đã hủy thay đổi phân quyền.', 'ok');
  }

  /* ------------------------------ Thêm / sửa ------------------------------ */
  function dangMoFormNguoiDung() {
    return state.cheDoForm === 'add' || state.cheDoForm === 'edit';
  }

  function dangThemMoi() {
    return state.cheDoForm === 'add';
  }

  function chanViChuaLuu() {
    if (dangThemMoi()) {
      toast('Đang thêm tài khoản mới. Hãy bấm "Tạo tài khoản" hoặc "Hủy bỏ" trước khi thực hiện thao tác khác.', 'error');
      return true;
    }
    if (state.cheDoForm === 'edit' && state.dangSuaId) {
      var uSua = timNguoiDung(state.dangSuaId);
      var ten = uSua ? (uSua.username ? '@' + uSua.username : (uSua.full_name || '')) : '';
      toast('Đang sửa tài khoản' + (ten ? ' ' + ten : '') +
        '. Hãy bấm "Lưu thay đổi" hoặc "Hủy bỏ" trước khi thực hiện thao tác khác.', 'error');
      return true;
    }
    return false;
  }

  function moDrawerNguoiDung(cheDo, u) {
    var drawer = $('#pq-user-drawer');
    if (!drawer) return;
    state.cheDoForm = cheDo;
    $('#pq-user-id').value = cheDo === 'edit' && u && u.id != null ? String(u.id) : '';
    $('#pq-user-drawer-title').textContent = cheDo === 'add' ? 'Thêm tài khoản' : 'Sửa tài khoản';
    $('#pq-user-fields').innerHTML = formNguoiDungHTML(u, cheDo, cheDo);
    hienThiGoiY('');
    var nut = $('#pq-user-save');
    if (nut) {
      nut.textContent = cheDo === 'add' ? 'Tạo tài khoản' : 'Lưu thay đổi';
      nut.disabled = false;
    }
    drawer.hidden = false;
    requestAnimationFrame(function () { drawer.classList.add('is-open'); });
    setTimeout(function () {
      var chon = cheDo === 'add'
        ? '#pq-user-fields [data-f="username"]'
        : '#pq-user-fields [data-f="full_name"]';
      var inp = document.querySelector(chon);
      if (inp) inp.focus();
    }, 120);
  }

  function dongDrawerNguoiDung() {
    var drawer = $('#pq-user-drawer');
    if (!drawer || drawer.hidden) return;
    drawer.classList.remove('is-open');
    state.cheDoForm = null;
    state.dangSuaId = null;
    setTimeout(function () {
      if (drawer.classList.contains('is-open')) return;
      drawer.hidden = true;
      var slot = $('#pq-user-fields');
      if (slot) slot.innerHTML = '';
      var idEl = $('#pq-user-id');
      if (idEl) idEl.value = '';
    }, 200);
    veDanhSach();
  }

  function moTaoMoi() {
    if (!coQuyenThaoTac('can_create')) return;
    if (dangThemMoi()) {
      toast('Bạn đang thêm tài khoản. Hãy bấm Tạo tài khoản hoặc Hủy bỏ trước khi thêm tài khoản khác.', 'error');
      return;
    }
    if (state.cheDoForm === 'edit') {
      if (!window.confirm('Đang sửa tài khoản. Bỏ thay đổi và chuyển sang thêm tài khoản mới?')) return;
      dongDrawerNguoiDung();
    }
    if (state.dirty && !window.confirm('Có thay đổi phân quyền chưa lưu. Vẫn mở biểu mẫu thêm tài khoản?')) return;
    state.dangSuaId = null;
    moDrawerNguoiDung('add', null);
  }

  function luuNguoiDung(ev) {
    if (ev) ev.preventDefault();
    var cheDo = state.cheDoForm;
    if (!cheDo || state.dangLuu) return;
    if (cheDo === 'add' && !coQuyenThaoTac('can_create')) return;
    if (cheDo === 'edit' && (!coQuyenThaoTac('can_edit') || !state.dangSuaId)) return;
    var scope = document.querySelector('#pq-user-form [data-form="' + cheDo + '"]');
    if (!scope) return;

    function baoLoi(chu) {
      hienThiGoiY(chu);
      toast(chu, 'error');
    }

    hienThiGoiY('');
    var body = docFormNguoiDung(scope);
    if (cheDo === 'add' && !body.username) {
      baoLoi('Chưa nhập tài khoản.');
      return;
    }
    if (!body.full_name) {
      baoLoi('Chưa nhập tên người dùng.');
      return;
    }
    var matKhauMoi = body.password || '';
    if (cheDo === 'add') {
      if (matKhauMoi.length < 6) {
        baoLoi('Mật khẩu ban đầu phải có ít nhất 6 ký tự.');
        return;
      }
    } else if (matKhauMoi && matKhauMoi.length < 6) {
      baoLoi('Mật khẩu mới phải có ít nhất 6 ký tự.');
      return;
    }

    var nut = $('#pq-user-save');
    state.dangLuu = true;
    if (nut) nut.disabled = true;
    datGoiY(cheDo === 'add' ? 'Đang tạo tài khoản…' : 'Đang lưu…', false);

    if (cheDo === 'add') {
      goiAPI(GOC + 'api/users', { method: 'POST', body: body }).then(function (kq) {
        if (kq && kq.user && kq.user.id) state.nguoiDangChon = String(kq.user.id);
        dongDrawerNguoiDung();
        toast('Đã tạo tài khoản mới.', 'ok');
        return taiDuLieu(true);
      }).catch(function (loi) {
        baoLoi(loi.message || 'Không lưu được tài khoản.');
      }).then(function () {
        state.dangLuu = false;
        if (nut) nut.disabled = false;
      });
      return;
    }

    var idSua = state.dangSuaId;
    var capNhat = {
      full_name: body.full_name,
      email: body.email,
      role_preset: body.role_preset,
      status: body.status,
      note: body.note,
      must_change_password: body.must_change_password
    };
    goiAPI(GOC + 'api/users/' + encodeURIComponent(idSua), {
      method: 'PATCH',
      body: capNhat
    }).then(function () {
      if (!matKhauMoi) return null;
      return goiAPI(GOC + 'api/users/' + encodeURIComponent(idSua) + '/reset-password', {
        method: 'POST',
        body: { new_password: matKhauMoi }
      }).then(function () {
        /* reset-password luôn bật must_change_password; tôn trọng lựa chọn của checkbox. */
        if (capNhat.must_change_password === false) {
          return goiAPI(GOC + 'api/users/' + encodeURIComponent(idSua), {
            method: 'PATCH',
            body: { must_change_password: false }
          });
        }
        return null;
      });
    }).then(function () {
      toast(matKhauMoi ? 'Đã cập nhật tài khoản và mật khẩu mới.' : 'Đã cập nhật tài khoản.', 'ok');
      dongDrawerNguoiDung();
      return taiDuLieu(true);
    }).catch(function (loi) {
      baoLoi(loi.message || 'Không lưu được tài khoản.');
    }).then(function () {
      state.dangLuu = false;
      if (nut) nut.disabled = false;
    });
  }

  function moSuaNguoiDung(id) {
    if (!coQuyenThaoTac('can_edit')) return;
    var u = timNguoiDung(id);
    if (!u) return;
    if (dangThemMoi()) {
      toast('Bạn đang thêm tài khoản. Hãy bấm Tạo tài khoản hoặc Hủy bỏ trước khi sửa tài khoản.', 'error');
      return;
    }
    if (state.cheDoForm === 'edit' && state.dangSuaId && String(state.dangSuaId) !== String(id)) {
      if (!window.confirm('Đang sửa tài khoản khác. Bỏ thay đổi và chuyển sang tài khoản này?')) return;
    }
    var daChonKhac = state.nguoiDangChon && String(state.nguoiDangChon) !== String(id);
    if (daChonKhac && state.dirty &&
      !window.confirm('Có thay đổi phân quyền chưa lưu. Chuyển sang tài khoản khác?')) return;
    if (state.cheDoForm === 'edit') dongDrawerNguoiDung();
    if (daChonKhac) state.dirty = false;

    state.nguoiDangChon = String(id);
    state.dangSuaId = String(id);
    veDanhSach();
    veChiTiet();
    moDrawerNguoiDung('edit', u);
  }

  function chonNguoiDung(id) {
    if (!id || String(state.nguoiDangChon) === String(id)) return;
    if (dangThemMoi()) {
      toast('Bạn đang thêm tài khoản. Hãy bấm Tạo tài khoản hoặc Hủy bỏ trước khi chuyển tài khoản.', 'error');
      return;
    }
    if (state.cheDoForm === 'edit' &&
      !window.confirm('Đang sửa tài khoản. Bỏ thay đổi và chuyển sang tài khoản khác?')) return;
    if (state.dirty &&
      !window.confirm('Có thay đổi chưa lưu. Chuyển sang tài khoản khác?')) return;
    if (state.cheDoForm === 'edit') dongDrawerNguoiDung();
    state.dirty = false;
    state.nguoiDangChon = String(id);
    veDanhSach();
    veChiTiet();
  }

  /* ----------------------------- Gắn sự kiện ---------------------------- */
  function ganSuKien() {
    $('#pq-search').addEventListener('input', function (e) {
      if (chanViChuaLuu()) {
        e.target.value = state.tuKhoa;
        return;
      }
      state.tuKhoa = e.target.value || '';
      veDanhSach();
    });
    $('#pq-status-filter').addEventListener('change', function (e) {
      if (chanViChuaLuu()) {
        e.target.value = state.locTrangThai;
        return;
      }
      state.locTrangThai = e.target.value || '';
      veDanhSach();
    });
    $('#pq-role-filter').addEventListener('change', function (e) {
      if (chanViChuaLuu()) {
        e.target.value = state.locNhomQuyen;
        return;
      }
      state.locNhomQuyen = e.target.value || '';
      veDanhSach();
    });
    $('#pq-open-create').addEventListener('click', moTaoMoi);

    $('#pq-user-list').addEventListener('click', function (e) {
      if (dangThemMoi()) {
        toast('Bạn đang thêm tài khoản. Hãy bấm Tạo tài khoản hoặc Hủy bỏ trước khi thực hiện thao tác khác.', 'error');
        return;
      }
      var nutSua = e.target.closest('[data-sua]');
      if (nutSua) {
        moSuaNguoiDung(nutSua.getAttribute('data-sua'));
        return;
      }
      if (e.target.closest('button, a, input, select, label')) return;
      var hang = e.target.closest('tr[data-user-id]');
      if (hang) chonNguoiDung(hang.getAttribute('data-user-id'));
    });

    $('#pq-apply-btn').addEventListener('click', apDung);
    $('#pq-matrix-save').addEventListener('click', luuMaTran);
    $('#pq-matrix-cancel').addEventListener('click', huyBoMaTran);

    $('#pq-matrix-body').addEventListener('change', function (e) {
      var cb = e.target.closest('input[type="checkbox"]');
      if (!cb || cb.disabled) return;
      if (chanViChuaLuu()) {
        cb.checked = !cb.checked;
        return;
      }
      var tr = cb.closest('tr');
      if (tr) tr.classList.add('is-dirty');
      danhDauThayDoi('Có thay đổi chưa lưu');
    });

    $('#pq-user-form').addEventListener('submit', luuNguoiDung);
    $$('[data-pq-user-close]').forEach(function (nut) {
      nut.addEventListener('click', dongDrawerNguoiDung);
    });

    document.addEventListener('keydown', function (e) {
      if (e.key !== 'Escape') return;
      var drawer = $('#pq-user-drawer');
      if (drawer && !drawer.hidden) dongDrawerNguoiDung();
    });

    window.addEventListener('beforeunload', function (e) {
      if (!dangMoFormNguoiDung()) return;
      e.preventDefault();
      e.returnValue = '';
    });
  }

  ganSuKien();
  taiDuLieu(false);
})();
