/* ==========================================================================
   File: static/bc_banggia.js
   Menu Bảng Giá Cổ Phiếu — bc_banggia.py / templates/bc_banggia.html
   - Tầng tìm kiếm: lọc theo mã cổ phiếu
   - Tầng thao tác: thêm mã, xóa mã, làm mới giá, bảng giá 1–6 tháng
   - Danh sách mã chỉ tạm trong phiên (tải lại trang về mặc định)
   ========================================================================== */
(function () {
  'use strict';

  var GOC = (window.BC_BANG_GIA_GOC || '/sodautu/bang-gia').replace(/\/+$/, '');
  var QUYEN = window.BC_QUYEN || {};
  function coQuyen(cot) { return !!QUYEN[cot]; }
  var API = {
    data: GOC + '/api/data',
    tinhGia: GOC + '/api/tinh-gia'
  };

  var state = {
    mac: [],
    giaMua: {},
    data: {},
    dangTai: {},
    search: '',
    dangTaiDanhSach: true
  };

  var RE_MA = /^[A-Z0-9]{2,12}$/;
  var ICON_REFRESH = '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><use href="#i-refresh"></use></svg>';

  var $ = function (s, r) { return (r || document).querySelector(s); };

  /* ------------------------------ Tiện ích ------------------------------ */
  function esc(s) {
    return String(s === null || s === undefined ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }

  function chuanMa(v) {
    return String(v === null || v === undefined ? '' : v)
      .trim().replace(/\s+/g, '').toUpperCase();
  }

  function soGon(n) {
    var x = Number(n);
    if (n === null || n === undefined || n === '' || isNaN(x)) return '—';
    return new Intl.NumberFormat('vi-VN', { maximumFractionDigits: 0 }).format(Math.round(x));
  }

  function ngayHien(d) {
    return ('0' + d.getDate()).slice(-2) + '/' + ('0' + (d.getMonth() + 1)).slice(-2) + '/' + d.getFullYear();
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
      .then(function (r) {
        return r.json().catch(function () {
          return { ok: false, error: 'Phản hồi không hợp lệ.' };
        }).then(function (kq) {
          if (!r.ok && kq && kq.ok !== false) {
            kq = { ok: false, error: kq.error || ('Lỗi máy chủ (' + r.status + ').') };
          }
          return kq;
        });
      });
  }

  /* ------------------------------- Render ------------------------------- */
  function ngayViet(iso, ngan) {
    var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(iso || ''));
    if (!m) return '';
    return m[3] + '/' + m[2] + (ngan ? '/' + m[1].slice(2) : '/' + m[1]);
  }

  function oGiaMua(ma, d) {
    var giaMua = state.giaMua[ma];
    var coGiaMua = giaMua !== null && giaMua !== undefined && !isNaN(Number(giaMua)) && Number(giaMua) > 0;
    if (!coGiaMua) {
      return '<td class="ta-r bc-num bc-avg-buy muted" title="Không có giao dịch mua đang nắm giữ">-</td>';
    }
    var chenh = Number(d && d.ok ? d.current : NaN);
    var cls = '';
    var title = 'Giá mua trung bình phần cổ phiếu còn nắm giữ';
    if (!isNaN(chenh) && chenh > 0) {
      if (Number(giaMua) > chenh) {
        cls = ' bc-avg-buy--cao';
        title += ' · cao hơn giá hiện tại';
      } else if (Number(giaMua) < chenh) {
        cls = ' bc-avg-buy--thap';
        title += ' · thấp hơn giá hiện tại';
      } else {
        title += ' · bằng giá hiện tại';
      }
    }
    return '<td class="ta-r bc-num bc-avg-buy' + cls + '" title="' + esc(title) + '">' + soGon(giaMua) + '</td>';
  }

  function oSo(val, laHienTai, ngayDuoi, title) {
    var cls = 'ta-r bc-num' + (laHienTai ? ' bc-current' : '');
    var attr = title ? ' title="' + esc(title) + '"' : '';
    var duoi = ngayDuoi ? '<span class="bc-price-date">' + esc(ngayDuoi) + '</span>' : '';
    return '<td class="' + cls + '"' + attr + '>' + soGon(val) + duoi + '</td>';
  }

  function veBang() {
    var tbody = $('#price-tbody');
    var q = state.search.trim().toLowerCase();
    var ds = q
      ? state.mac.filter(function (ma) { return ma.toLowerCase().indexOf(q) !== -1; })
      : state.mac.slice();

    var dem = $('#price-count');
    if (dem) {
      dem.textContent = state.dangTaiDanhSach
        ? 'Đang tải…'
        : (q ? ds.length + ' / ' + state.mac.length + ' mã' : state.mac.length + ' mã');
    }

    if (state.dangTaiDanhSach) {
      tbody.innerHTML = '<tr><td colspan="11" class="empty"><b>Đang tải dữ liệu…</b>Đang lấy danh sách mã và giá cổ phiếu.</td></tr>';
      return;
    }

    if (!state.mac.length) {
      tbody.innerHTML = '<tr><td colspan="11" class="empty"><b>Chưa có mã cổ phiếu nào</b>Nhập mã ở ô phía trên để thêm vào bảng giá.</td></tr>';
      return;
    }

    if (!ds.length) {
      tbody.innerHTML = '<tr><td colspan="11" class="empty"><b>Không tìm thấy mã phù hợp</b>Thử từ khóa khác hoặc xóa bộ lọc tìm kiếm.</td></tr>';
      return;
    }

    tbody.innerHTML = ds.map(function (ma) {
      var d = state.data[ma];
      var dangTai = !!state.dangTai[ma];
      var coLoi = !!(d && d.ok === false);
      var loiText = coLoi ? (d.error || 'Không lấy được dữ liệu giá.') : '';

      var ghiChu = '';
      if (dangTai) ghiChu = '<span class="bc-row-note">Đang tải…</span>';
      else if (coLoi) ghiChu = '<span class="bc-row-note bc-row-note--loi" title="' + esc(loiText) + '">Không có dữ liệu</span>';

      var html = '<tr data-ma="' + esc(ma) + '">' +
        '<td><b class="bc-ticker">' + esc(ma) + '</b>' + ghiChu + '</td>';

      var oMua = oGiaMua(ma, d);

      if (dangTai) {
        html += oMua;
        for (var i = 0; i < 7; i++) {
          html += '<td class="ta-r bc-num muted">…</td>';
        }
        html += '<td class="ta-r bc-num bc-current muted">…</td>';
      } else {
        html += oMua;
        var highs = (d && d.ok && d.highs) || {};
        var highDates = (d && d.ok && d.high_dates) || {};
        ['6', '5', '4', '3', '2', '1'].forEach(function (k) {
          html += oSo(d && d.ok ? highs[k] : null, false, d && d.ok ? ngayViet(highDates[k]) : '');
        });
        var from6 = d && d.ok ? ngayViet(d.avg_from, true) : '';
        var to6 = d && d.ok ? ngayViet(d.avg_to, true) : '';
        var ky6t = from6 && to6 ? from6 + '–' + to6 : '';
        html += oSo(d && d.ok ? d.avg6 : null, false, ky6t, from6 && to6 ? 'Bình quân phiên ' + ngayViet(d.avg_from) + ' đến ' + ngayViet(d.avg_to) : '');
        var ngayHienTai = d && d.ok ? ngayViet(d.last_date) : '';
        var titleNguon = d && d.ok && d.current_source
          ? 'Nguồn: ' + d.current_source + (ngayHienTai ? ' · ngày ' + ngayHienTai : '')
          : '';
        html += d && d.ok
          ? oSo(d.current, true, ngayHienTai, titleNguon)
          : '<td class="ta-r bc-num bc-current">—</td>';
      }

      html += '<td class="bc-col-action">' +
        (coQuyen('can_edit')
          ? '<button class="icon-btn icon-btn--danger icon-btn--sm" type="button" data-xoa-ma="' + esc(ma) + '" ' +
            'title="Xóa mã ' + esc(ma) + '" aria-label="Xóa mã ' + esc(ma) + '">' +
            '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><use href="#i-trash"></use></svg></button>'
          : '') +
        '</td></tr>';
      return html;
    }).join('');
  }

  /* ----------------------------- Đọc dữ liệu ----------------------------- */
  function taiGia(ds, lamMoi, baoLoi) {
    if (!ds.length) {
      veBang();
      return Promise.resolve([]);
    }

    ds.forEach(function (ma) { state.dangTai[ma] = true; });
    veBang();

    return goiAPI(API.tinhGia, {
      method: 'POST',
      body: JSON.stringify({ tickers: ds, refresh: !!lamMoi })
    }).then(function (kq) {
      if (!kq || !kq.ok) throw new Error((kq && kq.error) || 'Không lấy được dữ liệu giá.');

      var items = kq.items || [];
      var loiDau = '';
      var coLoi = 0;

      items.forEach(function (it) {
        var ma = chuanMa(it && it.ticker);
        if (!ma) return;
        delete state.dangTai[ma];
        state.data[ma] = it;
        if (!it.ok) {
          coLoi++;
          if (!loiDau) loiDau = (it.error || ('Không lấy được dữ liệu giá cho mã ' + ma + '.'));
        }
      });

      ds.forEach(function (ma) {
        if (state.dangTai[ma]) {
          delete state.dangTai[ma];
          state.data[ma] = { ok: false, ticker: ma, error: 'Không có kết quả trả về.' };
          coLoi++;
          if (!loiDau) loiDau = 'Không có kết quả trả về cho mã ' + ma + '.';
        }
      });

      veBang();

      if (lamMoi) {
        if (coLoi) toast('<b>Đã làm mới giá.</b><br>' + esc(coLoi + ' mã không lấy được dữ liệu.') + '<br>' + esc(loiDau), 'canh-bao');
        else toast('Đã làm mới giá ' + ds.length + ' mã.', 'ok');
      } else if (baoLoi && coLoi) {
        toast('<b>Không lấy được dữ liệu giá.</b><br>' + esc(loiDau), 'canh-bao');
      }
      return items;
    }).catch(function (e) {
      ds.forEach(function (ma) {
        delete state.dangTai[ma];
        state.data[ma] = { ok: false, ticker: ma, error: e.message || 'Không lấy được dữ liệu giá.' };
      });
      veBang();
      toast('<b>Không lấy được dữ liệu giá.</b><br>' + esc(e.message || ''), 'loi');
      return [];
    });
  }

  function napBanDau() {
    state.dangTaiDanhSach = true;
    veBang();
    return goiAPI(API.data).then(function (kq) {
      if (!kq || !kq.ok) throw new Error((kq && kq.error) || 'Không đọc được danh sách mã cổ phiếu.');
      state.dangTaiDanhSach = false;
      state.giaMua = kq.gia_mua_tb || {};
      state.mac = (kq.mac || []).map(chuanMa).filter(function (ma, i, arr) {
        return ma && RE_MA.test(ma) && arr.indexOf(ma) === i;
      });
      veBang();
      if (state.mac.length) return taiGia(state.mac.slice(), false, false);
      return [];
    }).catch(function (e) {
      state.dangTaiDanhSach = false;
      state.mac = [];
      veBang();
      toast('<b>Không tải được danh sách mã.</b><br>' + esc(e.message || ''), 'loi');
    });
  }

  /* ------------------------------ Hành vi ------------------------------ */
  function themMa(ev) {
    if (ev) ev.preventDefault();
    var inp = $('#price-add-input');
    if (!inp) return;
    var ma = chuanMa(inp.value);
    if (!ma) {
      toast('Vui lòng nhập mã cổ phiếu cần thêm.', 'canh-bao');
      inp.focus();
      return;
    }
    if (!RE_MA.test(ma)) {
      toast('Mã cổ phiếu chỉ gồm chữ và số, 2–12 ký tự (VD: FPT, HCM).', 'canh-bao');
      inp.focus();
      inp.select();
      return;
    }
    if (state.mac.indexOf(ma) !== -1) {
      toast('Mã <b>' + esc(ma) + '</b> đã có trong bảng giá.', 'canh-bao');
      inp.focus();
      inp.select();
      return;
    }

    state.mac.push(ma);
    inp.value = '';
    inp.focus();
    veBang();
    taiGia([ma], false, true);
  }

  function xoaMa(ma) {
    if (!ma) return;
    var vt = state.mac.indexOf(ma);
    if (vt < 0) return;
    state.mac.splice(vt, 1);
    delete state.data[ma];
    delete state.dangTai[ma];
    veBang();
    toast('Đã xóa mã <b>' + esc(ma) + '</b> khỏi bảng giá.', 'ok');
  }

  function lamMoiGia() {
    if (!state.mac.length) {
      toast('Chưa có mã cổ phiếu nào để làm mới giá.', 'canh-bao');
      return;
    }
    var nut = $('#price-refresh-btn');
    if (nut) {
      nut.disabled = true;
      nut.textContent = 'Đang làm mới…';
    }
    taiGia(state.mac.slice(), true, true).then(function () {
      if (!nut) return;
      nut.disabled = false;
      nut.innerHTML = ICON_REFRESH + 'Làm mới giá';
    });
  }

  function dongRail() {
    var rail = $('#category-rail');
    var overlay = $('#rail-overlay');
    if (rail) rail.classList.remove('is-open');
    if (overlay) overlay.classList.remove('is-open');
  }

  function ganSuKien() {
    var homNay = $('#hom-nay');
    if (homNay) homNay.textContent = ngayHien(new Date());

    var form = $('#price-add-form');
    if (form) form.addEventListener('submit', themMa);

    var search = $('#price-search');
    if (search) {
      search.addEventListener('input', function (e) {
        state.search = e.target.value || '';
        veBang();
      });
    }

    var refresh = $('#price-refresh-btn');
    if (refresh) refresh.addEventListener('click', lamMoiGia);

    var tbody = $('#price-tbody');
    if (tbody) {
      tbody.addEventListener('click', function (e) {
        var nut = e.target.closest('[data-xoa-ma]');
        if (!nut) return;
        xoaMa(nut.getAttribute('data-xoa-ma'));
      });
    }

    var moRail = $('#mobile-rail-toggle');
    if (moRail) {
      moRail.addEventListener('click', function () {
        var rail = $('#category-rail');
        var overlay = $('#rail-overlay');
        if (rail) rail.classList.add('is-open');
        if (overlay) overlay.classList.add('is-open');
      });
    }
    var dong = $('#rail-close');
    if (dong) dong.addEventListener('click', dongRail);
    var overlay = $('#rail-overlay');
    if (overlay) overlay.addEventListener('click', dongRail);
  }

  function khoiTao() {
    ganSuKien();
    napBanDau();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', khoiTao);
  } else {
    khoiTao();
  }
})();
