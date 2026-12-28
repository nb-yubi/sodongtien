/* ==========================================================================
   File: static/ledger.js
   Sổ Đầu Tư — Quản Lý Danh Mục (docs/1.sodautu_quanlydanhmuc.md)
   ========================================================================== */
(function () {
  'use strict';

  var GOC = (window.LEDGER_GOC || '/').replace(/\/+$/, '');
  var QUYEN = window.LEDGER_QUYEN || {};
  var QUYEN_KENH = window.LEDGER_QUYEN_KENH || {};
  var QUYEN_BAO_CAO = window.LEDGER_QUYEN_BAO_CAO || {};
  function coQuyen(cot) { return !!QUYEN[cot]; }
  function coQuyenKenh(cat, cot) {
    var q = QUYEN_KENH[cat];
    return !!(q && q[cot]);
  }
  function coQuyenBaoCao(cot) { return !!QUYEN_BAO_CAO[cot]; }
  var API = {
    data: GOC + '/api/data',
    records: GOC + '/api/records',
    refresh: GOC + '/api/prices/refresh',
    previousPrices: GOC + '/api/prices/previous',
    prices: GOC + '/api/prices'
  };

  var VAO = { 'Bán': 1, 'Rút gốc': 1, 'Nhận lãi': 1, 'Cổ tức': 1, 'Nạp tiền': 1 };
  var VON_VAO = { 'Mua': 1, 'Gửi mới': 1, 'Nạp tiền': 1, 'Tái đầu tư': 1 };
  var VON_RA = { 'Bán': 1, 'Rút gốc': 1, 'Rút tiền': 1 };

  var GOI_Y_TAI_SAN = {
    'Cổ phiếu': 'FPT, HPG, VCB…',
    'Chứng chỉ quỹ': 'DCDS, VESAF…',
    'Tiết kiệm': 'Sổ TK ACB 12T',
    'Tự động sinh lời': 'Ví Sinh Lời Techcombank',
    'Tiền mặt': 'TK Chứng khoán VPS'
  };

  /* Danh sách chọn cho cột "Hình thức tái tục" (kênh Tiết kiệm). */
  var TAI_TUC = [
    'Không quay vòng',
    'Tự động quay vòng gốc',
    'Tự động quay vòng gốc và lãi'
  ];
  /* Đổi giá trị cũ (từ dữ liệu đã lưu) sang nhãn tương ứng trong danh sách. */
  var TAI_TUC_CU = {
    'Tất toán cuối kỳ': 'Không quay vòng',
    'Không tái tục': 'Không quay vòng',
    'Tái tục gốc': 'Tự động quay vòng gốc',
    'Tái tục gốc & lãi': 'Tự động quay vòng gốc và lãi',
    'Tái tục gốc và lãi': 'Tự động quay vòng gốc và lãi'
  };
  function chuanHoaTaiTuc(v) {
    var s = String(v === null || v === undefined ? '' : v).trim();
    if (TAI_TUC.indexOf(s) >= 0) return s;
    return TAI_TUC_CU[s] || TAI_TUC[0];
  }

  /* Danh sách chọn cho cột "Trạng thái" tất toán (kênh Tiết kiệm). */
  var TRANG_THAI_TAT_TOAN = ['Chưa tất toán', 'Đã tất toán'];
  function chuanHoaTrangThai(v) {
    var s = String(v === null || v === undefined ? '' : v).trim();
    return TRANG_THAI_TAT_TOAN.indexOf(s) >= 0 ? s : '';
  }

  var state = {
    records: [],
    prices: {},
    previousPrices: {},
    meta: null,
    cat: (function () {
      var nut = document.querySelector('#rail-categories [data-cat].is-active')
        || document.querySelector('#rail-categories [data-cat]');
      return nut ? nut.dataset.cat : 'Cổ phiếu';
    })(),
    search: '',
    action: '',
    status: '',
    bank: '',
    sort: 'date-desc',
    from: '',
    to: '',
    editingId: null,
    expandedId: null,
    xoaId: null,
    dangLuu: false
  };

  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  /* ------------------------------ Tiện ích ------------------------------ */
  function so(v) {
    if (v === null || v === undefined || v === '') return 0;
    if (typeof v === 'number') return isNaN(v) ? 0 : v;
    var s = String(v).trim().replace(/\s/g, '').replace(/₫/g, '');
    if (!s) return 0;
    // Có dấu phẩy => phẩy là phần thập phân, chấm là phân cách nghìn
    if (s.indexOf(',') >= 0) {
      s = s.replace(/\./g, '').replace(',', '.');
    } else if (!/^\d{1,3}(\.\d{3})+$/.test(s) && s.indexOf('.') >= 0) {
      // "5.5", "0.15" => chấm là phần thập phân (giữ nguyên)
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

  function phanTram(n, dau) {
    var s = new Intl.NumberFormat('vi-VN', { maximumFractionDigits: 1 }).format(Math.abs(n));
    return (dau === false ? '' : (n > 0 ? '+' : n < 0 ? '-' : '')) + s + '%';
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

  /* Cộng số tháng vào ngày ISO (vd: 2026-07-23 + 6 tháng => 2027-01-23). */
  function ngayCongThang(iso, soThang) {
    var s = ngayISO(iso);
    if (!s) return '';
    var p = s.split('-');
    var nam = Number(p[0]);
    var thang = Number(p[1]) - 1 + (Number(soThang) || 0);
    var ngay = Number(p[2]);
    var ngayCuoi = new Date(nam, thang + 1, 0).getDate();
    var d = new Date(nam, thang, Math.min(ngay, ngayCuoi));
    return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2);
  }

  /* Ngày đáo hạn của sổ Tiết kiệm: ưu tiên ngày đã chọn tay (cột due_date),
     nếu chưa có thì tự tính Ngày gửi + Kỳ hạn (tháng) ở lệnh Gửi mới. */
  function ngayDaoHan(r) {
    if (!r) return '';
    var daLuu = ngayISO(r.due_date);
    if (daLuu) return ngayHien(daLuu);
    if (r.action !== 'Gửi mới') return '';
    var ngay = ngayISO(r.tx_date);
    var ky = so(r.term_months);
    if (!ngay || ky <= 0) return '';
    return ngayHien(ngayCongThang(ngay, ky));
  }

  /* Màu nhãn của ô Ngày đáo hạn sổ Tiết kiệm (hiển thị dạng pill giống cột Trạng thái):
     - đáo hạn sau hôm nay → 'ok' (pill xanh lá);
     - đáo hạn trước hôm nay → 'error' (pill đỏ);
     - còn lại (đúng hôm nay, hoặc không có ngày đáo hạn) → chữ thường, không nhãn màu. */
  function mauNgayDaoHan(r) {
    if (!r || r.category !== 'Tiết kiệm') return '';
    var daoHan = ngayISO(ngayDaoHan(r));
    if (!daoHan) return '';
    var homNay = homNayISO();
    if (daoHan > homNay) return 'ok';
    if (daoHan < homNay) return 'error';
    return '';
  }

  /* Ngày tất toán sổ Tiết kiệm: ngày người dùng chọn tay (cột settlement_date);
     để trống thì hiển thị gạch ngang. */
  function ngayTatToan(r) {
    if (!r) return '';
    var daLuu = ngayISO(r.settlement_date);
    return daLuu ? ngayHien(daLuu) : '';
  }

  /* Trạng thái tất toán của sổ Tiết kiệm: ưu tiên giá trị người dùng chọn tay
     (cột settlement_status); nếu trống thì tự tính cùng quy tắc với 5 thẻ KPI:
     có giao dịch Rút gốc, hoặc đã qua ngày đáo hạn của lần Gửi mới gần nhất. */
  function trangThaiTatToan(r) {
    if (!r || r.category !== 'Tiết kiệm') return '';
    var daLuu = chuanHoaTrangThai(r.settlement_status);
    if (daLuu) return daLuu;
    var khoa = String(r.asset || r.institution_name || '(sổ chưa đặt tên)');
    var suKien = [], thuTu = 0;
    state.records.forEach(function (x) {
      if (!x || x.category !== 'Tiết kiệm') return;
      if (String(x.asset || x.institution_name || '(sổ chưa đặt tên)') !== khoa) return;
      if (x.action === 'Gửi mới') {
        suKien.push({ ngay: ngayISO(x.tx_date), ky: so(x.term_months) || 12, thuTu: thuTu++, rutGoc: false });
      } else if (x.action === 'Rút gốc') {
        suKien.push({ ngay: ngayISO(x.tx_date), ky: 0, thuTu: thuTu++, rutGoc: true });
      }
    });
    if (!suKien.length) return 'Chưa tất toán';
    suKien.sort(function (a, b) {
      return String(a.ngay || '').localeCompare(String(b.ngay || '')) || a.thuTu - b.thuTu;
    });
    var cuoi = suKien[suKien.length - 1];
    if (cuoi.rutGoc) return 'Đã tất toán';
    var dao = ngayCongThang(cuoi.ngay, cuoi.ky);
    return (!dao || dao > homNayISO()) ? 'Chưa tất toán' : 'Đã tất toán';
  }

  function esc(s) {
    return String(s === null || s === undefined ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }

  function toast(thongBao, loai) {
    var hop = $('#toast-wrap');
    // Bấm lặp lại cùng một cảnh báo thì làm mới thông báo cũ, không xếp chồng.
    Array.prototype.slice.call(hop.children).forEach(function (cu) {
      if (cu.innerHTML === thongBao) cu.remove();
    });
    var el = document.createElement('div');
    el.className = 'toast toast--' + (loai || 'ok');
    el.innerHTML = thongBao;
    hop.appendChild(el);
    setTimeout(function () { el.remove(); }, loai === 'loi' ? 8000 : 5000);
  }

  var CHO_TOI_DA = 60000; // ms — quá thời gian này coi như máy chủ không phản hồi

  function goiAPI(url, tuyChon) {
    var dieuKhien = typeof AbortController === 'function' ? new AbortController() : null;
    var tuyChonDayDu = Object.assign({ headers: { 'Content-Type': 'application/json' } }, tuyChon || {});
    var hen = null;
    if (dieuKhien) {
      tuyChonDayDu.signal = dieuKhien.signal;
      hen = setTimeout(function () { dieuKhien.abort(); }, CHO_TOI_DA);
    }

    function xong() { if (hen) { clearTimeout(hen); hen = null; } }

    return fetch(url, tuyChonDayDu)
      .then(function (r) {
        xong();
        return r.text().then(function (chu) {
          try {
            return JSON.parse(chu);
          } catch (e) {
            return { ok: false, error: 'Máy chủ trả về dữ liệu không hợp lệ (HTTP ' + r.status + ').' };
          }
        });
      })
      .catch(function (e) {
        xong();
        if (e && e.name === 'AbortError') {
          throw new Error('Máy chủ không phản hồi sau ' + Math.round(CHO_TOI_DA / 1000) +
            ' giây. Kiểm tra cửa sổ chạy app.py còn mở và không bị treo, rồi thử lại.');
        }
        throw new Error('Không kết nối được máy chủ. Cửa sổ chạy app.py có thể đã bị đóng hoặc treo.');
      });
  }

  /* --------------------------- Tính toán hiển thị --------------------------- */
  function tienCoDau(r) {
    var amt = so(r.total_amount);
    return (VAO[r.action] ? amt : -amt);
  }

  function vonRong(r) {
    // Rút tiền mặt khỏi kênh Cổ phiếu chỉ chuyển tiền chưa đầu tư về Nguồn tiền,
    // không làm thay đổi vốn đầu tư cổ phiếu.
    if (r.category === 'Cổ phiếu' && r.action === 'Rút tiền') return 0;
    if (VON_VAO[r.action]) return so(r.total_amount);
    if (VON_RA[r.action]) return -so(r.total_amount);
    return 0;
  }

  function giaCua(r) {
    var p = state.prices[String(r.asset || '').toUpperCase()];
    return p ? so(p.current_price) : null;
  }

  function chenhLech(r) {
    if (r.category !== 'Cổ phiếu') return null;
    var gia = giaCua(r);
    if (gia === null || !gia) return null;
    var goc = 0;
    if (r.action === 'Mua') goc = so(r.unit_price);
    else if (r.action === 'Bán') goc = so(r.ref_price);
    if (!goc) return null;
    var soLuong = so(r.quantity);
    var phiMoiCp = soLuong > 0 ? so(r.fee_amount) / soLuong : 0;
    var chenhMoiCp = gia - goc - phiMoiCp;
    return { tien: chenhMoiCp, pct: chenhMoiCp / goc * 100, soLuong: soLuong };
  }

  function tongChenhLech(r) {
    var c = chenhLech(r);
    if (!c) return 0;
    var goc = r.action === 'Bán' ? so(r.ref_price) : so(r.unit_price);
    return (so(giaCua(r)) - goc) * c.soLuong - so(r.fee_amount);
  }

  function laiDuTinh(r) {
    if (r.category !== 'Tiết kiệm' || r.action !== 'Gửi mới') return null;
    var von = so(r.total_amount);
    var lai = so(r.interest_rate);
    if (!von || !lai) return null;
    var ky = so(r.term_months) || 12;
    return Math.round(von * (lai / 100) * (ky / 12));
  }

  function laiDaGhiNhan(r) {
    if (r.action === 'Nhận lãi' || r.action === 'Cổ tức') return so(r.total_amount);
    if (r.category === 'Cổ phiếu' && r.action === 'Bán' && so(r.ref_price) > 0) {
      return (so(r.unit_price) - so(r.ref_price)) * so(r.quantity) - so(r.fee_amount);
    }
    return 0;
  }

  function tinhToan() {
    var net = {}, profit = 0;
    net['Cổ phiếu'] = net['Tiết kiệm'] = net['Chứng chỉ quỹ'] = net['Tự động sinh lời'] = net['Tiền mặt'] = 0;

    var cashIn = 0, cashReinvest = 0, cashOut = 0;

    state.records.forEach(function (r) {
      var cat = r.category;
      if (net[cat] === undefined) net[cat] = 0;
      net[cat] += vonRong(r);
      profit += laiDaGhiNhan(r);

      if (r.action === 'Nạp tiền' || r.action === 'Nhận lãi' || r.action === 'Cổ tức' || r.action === 'Bán' || r.action === 'Rút gốc') {
        cashIn += so(r.total_amount);
      }
      if (r.action === 'Tái đầu tư' || ((r.action === 'Mua' || r.action === 'Gửi mới') && r.use_cash)) {
        cashReinvest += so(r.total_amount);
      }
      if (r.action === 'Rút tiền' && !(r.category === 'Cổ phiếu')) cashOut += so(r.total_amount);
    });

    var equity = net['Cổ phiếu'] + net['Chứng chỉ quỹ'];
    var fixed = net['Tiết kiệm'] + net['Tự động sinh lời'];
    var cashBalance = Math.max(0, cashIn - cashReinvest - cashOut);
    // Kênh Tiền mặt trong KPI/phân bổ dùng số dư tiền mặt thực tế, không dùng
    // tổng Nạp - Rút (vì tiền bán cổ phiếu / rút sổ cũng chảy vào quỹ tiền mặt).
    net['Tiền mặt'] = cashBalance;

    return {
      net: net,
      equity: equity,
      fixed: fixed,
      cash: cashBalance,
      total: equity + fixed + cashBalance,
      profit: profit,
      cashIn: cashIn,
      cashReinvest: cashReinvest,
      cashOut: cashOut,
      cashBalance: cashBalance
    };
  }

  /* ------------------------------- Bộ lọc ------------------------------- */
  function locVaSapXep() {
    var q = state.search.trim().toLowerCase();
    var tu = ngayISO(state.from);
    var den = ngayISO(state.to);

    var ds = state.records.filter(function (r) {
      if (state.cat && r.category !== state.cat) return false;
      if (state.action && r.action !== state.action) return false;
      if (state.cat === 'Tiết kiệm' && state.status && trangThaiTatToan(r) !== state.status) return false;
      if (state.cat === 'Tiết kiệm' && state.bank &&
        String(r.institution_name || '').trim().toLowerCase() !== state.bank.toLowerCase()) return false;
      if (tu && String(r.tx_date || '') < tu) return false;
      if (den && String(r.tx_date || '') > den) return false;
      if (!q) return true;
      var kho = [
        r.asset, r.category, r.action, r.detail_summary, r.note,
        r.institution_name, r.cash_source, r.cash_purpose, ngayHien(r.tx_date),
        trangThaiTatToan(r), ngayTatToan(r), ngayDaoHan(r)
      ].join(' ').toLowerCase();
      return kho.indexOf(q) !== -1;
    });

    ds.sort(function (a, b) {
      if (state.sort === 'savings-priority' && state.cat === 'Tiết kiệm') {
        var trangThaiA = trangThaiTatToan(a);
        var trangThaiB = trangThaiTatToan(b);
        var rankA = trangThaiA === 'Chưa tất toán' ? 0 : 1;
        var rankB = trangThaiB === 'Chưa tất toán' ? 0 : 1;
        if (rankA !== rankB) return rankA - rankB;

        var daoHanA = ngayISO(ngayDaoHan(a));
        var daoHanB = ngayISO(ngayDaoHan(b));
        if (!daoHanA && daoHanB) return 1;
        if (daoHanA && !daoHanB) return -1;
        if (daoHanA && daoHanB && daoHanA !== daoHanB) {
          return daoHanA.localeCompare(daoHanB);
        }

        return String(b.tx_date || '').localeCompare(String(a.tx_date || ''));
      }
      if (state.sort === 'amount-desc') return so(b.total_amount) - so(a.total_amount);
      if (state.sort === 'amount-asc') return so(a.total_amount) - so(b.total_amount);
      if (state.sort === 'insertion-asc') {
        var taoA = String(a.created_at || '');
        var taoB = String(b.created_at || '');
        if (taoA && taoB && taoA !== taoB) return taoA.localeCompare(taoB);
        return String(a.id || '').localeCompare(String(b.id || ''));
      }
      /* Cùng ngày: dòng thêm sau hiển thị bên trên (created_at giảm dần), giống Nguồn tiền. */
      var taoMoi = function (x, y) {
        var taoX = String(x.created_at || '');
        var taoY = String(y.created_at || '');
        if (taoX && taoY && taoX !== taoY) return taoY.localeCompare(taoX);
        return 0;
      };
      if (state.sort === 'date-asc') {
        return String(a.tx_date).localeCompare(String(b.tx_date)) || taoMoi(a, b);
      }
      return String(b.tx_date).localeCompare(String(a.tx_date)) || taoMoi(a, b);
    });
    return ds;
  }

  /* ------------------------------ Biểu mẫu ------------------------------ */
  function truong(nhan, f, tuyChon) {
    var o = tuyChon || {};
    var input;
    if (o.kieu === 'select') {
      input = '<select data-f="' + f + '"' + (o.tuSua ? ' data-tu-sua="1"' : '') + '>' + (o.luaChon || []).map(function (x) {
        return '<option value="' + esc(x.v) + '"' + (x.v === o.giaTri ? ' selected' : '') + '>' + esc(x.t) + '</option>';
      }).join('') + '</select>';
    } else if (o.kieu === 'textarea') {
      input = '<textarea data-f="' + f + '" rows="2" placeholder="' + esc(o.goiY || '') + '">' + esc(o.giaTri || '') + '</textarea>';
    } else if (o.kieu === 'number') {
      var soLe = o.thapPhan === undefined ? '0' : String(o.thapPhan);
      var soLeHienThi = o.soLeHienThi === undefined ? soLe : String(o.soLeHienThi);
      var giaTriSo = (o.giaTri === undefined || o.giaTri === null || o.giaTri === '')
        ? '' : dinhDangSo(o.giaTri, soLeHienThi);
      input = '<input data-f="' + f + '" type="text" data-so="1" data-thap-phan="' + esc(soLe) + '"' +
        ' inputmode="' + (soLe === '0' ? 'numeric' : 'decimal') + '"' +
        (o.readonly ? ' readonly' : '') +
        ' class="' + (o.mono ? 'mono-input' : '') + '"' +
        ' value="' + esc(giaTriSo) + '"' +
        ' placeholder="' + esc(o.goiY || '') + '">';
    } else {
      input = '<input data-f="' + f + '" type="' + (o.kieu || 'text') + '"' +
        (o.buoc ? ' step="' + o.buoc + '"' : '') +
        (o.readonly ? ' readonly' : '') +
        (o.tuSua ? ' data-tu-sua="1"' : '') +
        ' class="' + (o.mono ? 'mono-input' : '') + '"' +
        ' value="' + esc(o.giaTri === undefined || o.giaTri === null ? '' : o.giaTri) + '"' +
        ' placeholder="' + esc(o.goiY || '') + '">';
    }
    return '<div class="field ' + (o.lop || '') + '"' + (o.nhom ? ' data-nhom="' + o.nhom + '"' : '') + '>' +
      '<label>' + esc(nhan) + '</label>' + input +
      (o.goiYDuoi ? '<span class="field__hint">' + esc(o.goiYDuoi) + '</span>' : '') +
      '</div>';
  }

  function hanhDongCua(cat) {
    return (state.meta && state.meta.hanh_dong[cat]) || [];
  }

  /* Nhãn ô mã tài sản: kênh Tiết kiệm gọi là "Mã sổ TK", các kênh khác giữ nguyên. */
  function nhanTaiSan(cat) {
    return cat === 'Tiết kiệm' ? 'Mã sổ TK' : 'Mã / Tên tài sản';
  }

  /* Đổi nhãn theo kênh đang chọn trong biểu mẫu (khi người dùng đổi Loại đầu tư). */
  function capNhatNhanTaiSan(scope) {
    var inp = scope.querySelector('[data-f="asset"]');
    var nhan = inp && inp.parentNode ? inp.parentNode.querySelector('label') : null;
    if (!nhan) return;
    var oCat = scope.querySelector('[data-f="category"]');
    nhan.textContent = nhanTaiSan(oCat ? oCat.value : '');
  }

  /* Cập nhật Ngày đáo hạn theo Ngày giao dịch + Kỳ hạn đang nhập trong biểu mẫu.
     Bỏ qua nếu người dùng đã tự chọn ngày (data-tu-sua). */
  function capNhatNgayDaoHan(scope) {
    var o = scope.querySelector('[data-f="due_date"]');
    if (!o || o.dataset.tuSua === '1') return;
    var action = scope.querySelector('[data-f="action"]');
    var ngay = scope.querySelector('[data-f="tx_date"]');
    var ky = scope.querySelector('[data-f="term_months"]');
    var iso = ngayISO(ngay ? ngay.value : '');
    var soKy = so(ky ? ky.value : 0);
    var laGuiMoi = !action || action.value === 'Gửi mới';
    var moi = laGuiMoi && iso && soKy > 0 ? ngayCongThang(iso, soKy) : '';
    if (o._flatpickr) o._flatpickr.setDate(moi ? ngayHien(moi) : null, false);
    else o.value = moi ? ngayHien(moi) : '';
  }

  // Bộ lọc "Hành động" lấy đúng danh sách như biểu mẫu Thêm mới (state.meta.hanh_dong)
  function napBocLocHanhDong() {
    var hd = (state.meta && state.meta.hanh_dong) || {};
    var ds = state.cat ? [state.cat] : Object.keys(hd);
    var dsAct = [];
    ds.forEach(function (cat) {
      (hd[cat] || []).forEach(function (a) {
        if (dsAct.indexOf(a) < 0) dsAct.push(a);
      });
    });
    var chon = $('#action-filter');
    chon.innerHTML = '<option value="">Mọi hành động</option>' + dsAct.map(function (a) {
      return '<option value="' + esc(a) + '">' + esc(a) + '</option>';
    }).join('');
    if (dsAct.indexOf(state.action) < 0) state.action = '';
    chon.value = state.action;
  }

  /* Bộ lọc "Ngân hàng": lấy tất cả institution_name của giao dịch Tiết kiệm,
     bỏ giá trị rỗng và bỏ trùng (không phân biệt hoa/thường). */
  function napBoLocNganHang() {
    var daCo = {};
    var ds = [];
    state.records.forEach(function (r) {
      if (!r || r.category !== 'Tiết kiệm') return;
      var ten = String(r.institution_name || '').trim();
      if (!ten) return;
      var khoa = ten.toLowerCase();
      if (daCo[khoa]) return;
      daCo[khoa] = 1;
      ds.push(ten);
    });
    ds.sort(function (a, b) { return a.localeCompare(b, 'vi'); });
    var chon = $('#bank-filter');
    if (!chon) return;
    chon.innerHTML = '<option value="">Mọi ngân hàng</option>' + ds.map(function (ten) {
      return '<option value="' + esc(ten) + '">' + esc(ten) + '</option>';
    }).join('');
    var con = ds.filter(function (ten) {
      return ten.toLowerCase() === String(state.bank || '').toLowerCase();
    })[0];
    state.bank = con || '';
    chon.value = state.bank;
  }

  /* Thứ tự các trường hiển thị của biểu mẫu theo từng kênh. */
  var THU_TU_TRUONG_TIET_KIEM = [
    'action', 'tx_date', 'institution_name', 'asset',
    'total_amount', 'interest_rate', 'term_months', 'estimated_interest', 'actual_interest',
    'due_date', 'renewal_type', 'settlement_date',
    'settlement_status', 'note'
  ];
  var THU_TU_TRUONG_CO_PHIEU = [
    'tx_date', 'category', 'action', 'asset', 'quantity', 'unit_price',
    'fee_amount', 'total_amount', 'ref_price', 'yield_text', 'fee_pct', 'note'
  ];

  function sapXepTruongTheoKenh(scope) {
    if (!scope) return;
    if (!scope._thuTuGoc) {
      scope._thuTuGoc = Array.prototype.slice.call(scope.children);
    }
    var oCat = scope.querySelector('[data-f="category"]');
    var laTietKiem = oCat && oCat.value === 'Tiết kiệm';
    var laCoPhieu = oCat && oCat.value === 'Cổ phiếu';
    scope.classList.toggle('la-tiet-kiem', !!laTietKiem);
    scope.classList.toggle('la-co-phieu', !!laCoPhieu);
    if (!laTietKiem && !laCoPhieu) {
      scope._thuTuGoc.forEach(function (el) { scope.appendChild(el); });
      return;
    }
    var oTheoF = {};
    $$('[data-f]', scope).forEach(function (el) {
      var hop = el.closest('.field');
      if (hop && hop.parentNode === scope) oTheoF[el.dataset.f] = hop;
    });
    var datTruoc = [];
    var thuTu = laTietKiem ? THU_TU_TRUONG_TIET_KIEM : THU_TU_TRUONG_CO_PHIEU;
    thuTu.forEach(function (f) {
      if (oTheoF[f]) {
        datTruoc.push(oTheoF[f]);
        delete oTheoF[f];
      }
    });
    // Các phần tử còn lại (trường ẩn của kênh khác, checkbox, tinh-toan) giữ thứ tự gốc.
    var conLai = scope._thuTuGoc.filter(function (el) {
      return datTruoc.indexOf(el) < 0;
    });
    datTruoc.concat(conLai).forEach(function (el) { scope.appendChild(el); });
  }

  function formHTML(r, prefix) {
    var cat = r.category || 'Cổ phiếu';
    var act = r.action || hanhDongCua(cat)[0] || 'Mua';
    var isCP = cat === 'Cổ phiếu' || cat === 'Chứng chỉ quỹ';

    var luaChonCat = (state.meta.kenh || []).map(function (c) { return { v: c, t: c }; });
    var luaChonAct = hanhDongCua(cat).map(function (a) { return { v: a, t: a }; });

    var html = '<div class="form-grid" data-form="' + prefix + '" data-cat="' + esc(cat) + '">';

    html += truong('Ngày giao dịch', 'tx_date', {
      giaTri: ngayHien(r.tx_date || homNayISO()), goiY: 'YYYY/MM/DD', mono: true
    });
    html += truong('Loại đầu tư', 'category', {
      nhom: 'kenh-dau-tu',
      kieu: 'select', luaChon: luaChonCat, giaTri: cat
    });
    html += truong('Hành động', 'action', {
      kieu: 'select', luaChon: luaChonAct, giaTri: act
    });
    html += truong(nhanTaiSan(cat), 'asset', {
      nhom: 'tai-san',
      giaTri: r.asset || '', goiY: GOI_Y_TAI_SAN[cat] || 'FPT, Sổ TK ACB 12T…', mono: cat === 'Cổ phiếu'
    });

    /* --- Cổ tức (chỉ Cổ phiếu) --- */
    html += truong('Hình thức cổ tức', 'dividend_type', {
      nhom: 'cotuc', kieu: 'select',
      luaChon: [{ v: 'Tiền mặt', t: 'Tiền mặt' }, { v: 'Cổ phiếu', t: 'Cổ phiếu' }],
      giaTri: (so(r.quantity) > 0 && !so(r.total_amount)) ? 'Cổ phiếu' : 'Tiền mặt'
    });

    /* --- Nhóm cổ phiếu / chứng chỉ quỹ --- */
    html += truong('Số lượng', 'quantity', {
      nhom: 'cp-sl', kieu: 'number', thapPhan: 'any', giaTri: r.quantity, goiY: '0'
    });
    html += truong('Giá mua / bán (₫)', 'unit_price', {
      nhom: 'cp-gia', kieu: 'number', thapPhan: cat === 'Cổ phiếu' ? 0 : 'any',
      soLeHienThi: 'any', giaTri: r.unit_price, goiY: '0'
    });
    html += truong('Phí & thuế (%)', 'fee_pct', {
      nhom: 'cp-phi', kieu: 'number', thapPhan: 2, giaTri: r.fee_pct,
      goiYDuoi: cat === 'Cổ phiếu' ? '' : 'Mua 0,15% · Bán 0,25% · CCQ 0,50%'
    });
    html += truong('Giá bán MT / Giá vốn TB (₫)', 'ref_price', {
      nhom: 'cp-giavon', kieu: 'number', thapPhan: cat === 'Cổ phiếu' ? 0 : 'any',
      soLeHienThi: 'any', giaTri: r.ref_price, goiY: '0'
    });
    html += truong('Tiền phí (₫)', 'fee_amount', {
      nhom: 'cp-tienphi', kieu: 'number', thapPhan: 0, readonly: true, giaTri: r.fee_amount, goiY: 'tự tính'
    });

    /* --- Tiết kiệm --- */
    html += truong('Ngân hàng', 'institution_name', {
      nhom: 'tk', giaTri: r.institution_name, goiY: 'ACB, Techcombank…'
    });
    html += truong('Kỳ hạn (tháng)', 'term_months', {
      nhom: 'tk', kieu: 'number', thapPhan: 0, giaTri: r.term_months
    });
    html += truong('Ngày đáo hạn', 'due_date', {
      nhom: 'tk', giaTri: ngayDaoHan(r), goiY: 'Chọn ngày', mono: true,
      tuSua: !!ngayISO(r.due_date),
      goiYDuoi: (state.meta && state.meta.co_due_date === false)
        ? 'Cần chạy db/them_cot_due_date.sql để lưu ngày đáo hạn' : ''
    });
    html += truong('Hình thức tái tục', 'renewal_type', {
      nhom: 'tk', kieu: 'select',
      luaChon: TAI_TUC.map(function (x) { return { v: x, t: x }; }),
      giaTri: chuanHoaTaiTuc(r.renewal_type)
    });
    html += truong('Ngày tất toán', 'settlement_date', {
      nhom: 'tk', giaTri: ngayTatToan(r), goiY: 'Chọn ngày', mono: true,
      tuSua: !!ngayISO(r.settlement_date),
      goiYDuoi: (state.meta && state.meta.co_settlement_date === false)
        ? 'Cần chạy db/them_cot_settlement_date.sql để lưu ngày tất toán' : ''
    });
    html += truong('Trạng thái', 'settlement_status', {
      nhom: 'tk', kieu: 'select',
      luaChon: TRANG_THAI_TAT_TOAN.map(function (x) { return { v: x, t: x }; }),
      giaTri: trangThaiTatToan(r),
      tuSua: !!chuanHoaTrangThai(r.settlement_status),
      goiYDuoi: (state.meta && state.meta.co_settlement_status === false)
        ? 'Cần chạy db/them_cot_settlement_status.sql để lưu trạng thái tất toán' : ''
    });
    html += truong('Tổng tiền', 'total_amount', {
      kieu: 'number', thapPhan: 0, giaTri: r.total_amount, goiY: '0'
    });
    /* --- Lãi suất dùng chung cho Tiết kiệm & Tự động sinh lời --- */
    html += truong('Lãi suất (%/năm)', 'interest_rate', {
      nhom: 'lai', kieu: 'number', thapPhan: 2, giaTri: r.interest_rate
    });
    html += truong('Lãi dự tính', 'estimated_interest', {
      nhom: 'lai-du-tinh', kieu: 'number', thapPhan: 0,
      readonly: true,
      giaTri: r.category === 'Tiết kiệm' ? laiDuTinh(r) : '',
      goiY: 'Tự tính'
    });
    html += truong('Lãi thực lãnh', 'actual_interest', {
      nhom: 'lai-thuc-lanh', kieu: 'number', thapPhan: 0,
      giaTri: so(r.actual_interest) > 0 ? r.actual_interest : '',
      readonly: !(state.meta && state.meta.co_actual_interest),
      goiY: state.meta && state.meta.co_actual_interest ? 'Nhập sau khi nhận lãi' : 'Cần chạy db/them_cot_actual_interest.sql'
    });

    /* --- Tự động sinh lời --- */
    html += truong('Nền tảng / Ví', 'institution_name_td', {
      nhom: 'td', giaTri: cat === 'Tự động sinh lời' ? r.institution_name : '', goiY: 'Ví Sinh Lời Techcombank'
    });
    html += truong('Chu kỳ trả lãi', 'interest_cycle', {
      nhom: 'td', giaTri: r.interest_cycle, goiY: 'Hàng ngày / Hàng tháng'
    });
    html += truong('Thanh khoản', 'liquidity_type', {
      nhom: 'td', giaTri: r.liquidity_type, goiY: 'Linh hoạt rút 24/7'
    });

    /* --- Tiền mặt --- */
    html += truong('Nguồn / Tài khoản', 'cash_source', {
      nhom: 'tm', giaTri: r.cash_source, goiY: 'TK Chứng khoán VPS'
    });
    html += truong('Mục đích dòng tiền', 'cash_purpose', {
      nhom: 'tm', giaTri: r.cash_purpose, goiY: 'Chờ tái đầu tư'
    });

    html += truong('Lãi / Kỳ vọng', 'yield_text', {
      nhom: 'lai-ky-vong',
      giaTri: r.yield_text, goiY: '+14,8% hoặc 5,8%/năm'
    });
    html += truong('Ghi chú', 'note', {
      lop: 'field--span2', giaTri: r.note, goiY: 'Ghi chú cá nhân'
    });

    var khoaTienMat = !(state.meta && state.meta.co_use_cash);
    if (!khoaTienMat) {
      var soDuKenh = state.meta && state.meta.channel_cash_balances
        ? so(state.meta.channel_cash_balances[r.category] || 0)
        : 0;
      html += '<label class="check" data-nhom="dungtien" title="Số tiền mặt riêng còn lại: ' + tien(soDuKenh) + '">' +
        '<input type="checkbox" data-f="use_cash"' + (r.use_cash ? ' checked' : '') + '>' +
        '<span>Trừ từ tiền mặt kênh còn giữ: ' + tien(soDuKenh) + '</span></label>';
    }

    html += '<div class="field field--span4 tinh-toan" hidden aria-hidden="true"></div>';
    html += '</div>';
    return html;
  }

  /* Lãi dự kiến cho Tiết kiệm và ước tính mỗi tháng cho Tự động sinh lời */
  function capNhatTinhToan(scope) {
    var cat = scope.querySelector('[data-f="category"]').value;
    var o = scope.querySelector('.tinh-toan');
    if (!o) return;
    var tienGoc = so(scope.querySelector('[data-f="total_amount"]').value);
    var lai = so(scope.querySelector('[data-f="interest_rate"]').value);
    var ky = so(scope.querySelector('[data-f="term_months"]') ? scope.querySelector('[data-f="term_months"]').value : 0);

    var oDuTinh = scope.querySelector('[data-f="estimated_interest"]');
    if (!tienGoc || !lai) {
      o.hidden = true;
      o.textContent = '';
      if (oDuTinh) oDuTinh.value = '';
      return;
    }

    if (cat === 'Tiết kiệm') {
      var thang = ky || 12;
      var duKien = Math.round(tienGoc * (lai / 100) * (thang / 12));
      if (oDuTinh) oDuTinh.value = dinhDangSo(duKien, 0);
    } else if (cat === 'Tự động sinh lời') {
      if (oDuTinh) oDuTinh.value = '';
    }
    o.hidden = true;
    o.textContent = '';
  }

  function capNhatNhom(scope) {
    var cat = scope.querySelector('[data-f="category"]').value;
    var act = scope.querySelector('[data-f="action"]').value;
    var cpMuaBan = (cat === 'Cổ phiếu' || cat === 'Chứng chỉ quỹ') && (act === 'Mua' || act === 'Bán');
    var laCoTuc = cat === 'Cổ phiếu' && act === 'Cổ tức';
    var laRutTienCoPhieu = cat === 'Cổ phiếu' && act === 'Rút tiền';
    var htEl = scope.querySelector('[data-f="dividend_type"]');
    var ht = htEl ? htEl.value : 'Tiền mặt';
    var coTucCP = laCoTuc && ht === 'Cổ phiếu';

    var bat = {
      'tai-san': !laRutTienCoPhieu,
      'kenh-dau-tu': cat !== 'Tiết kiệm' && !(state.cat === 'Cổ phiếu' && cat === 'Cổ phiếu'),
      'lai-ky-vong': cat !== 'Tiết kiệm' && !laRutTienCoPhieu,
      'lai-du-tinh': cat === 'Tiết kiệm',
      'cp-sl': cpMuaBan || coTucCP,
      'cp-gia': cpMuaBan,
      'cp-phi': cpMuaBan,
      'cp-giavon': cpMuaBan,
      'cp-tienphi': cpMuaBan,
      cotuc: laCoTuc,
      tk: cat === 'Tiết kiệm',
      'lai-thuc-lanh': cat === 'Tiết kiệm' && act === 'Gửi mới',
      td: cat === 'Tự động sinh lời',
      tm: cat === 'Tiền mặt',
      lai: (cat === 'Tiết kiệm' || cat === 'Tự động sinh lời'),
      dungtien: (cat === 'Cổ phiếu' && !laCoTuc && !laRutTienCoPhieu) || cat === 'Chứng chỉ quỹ' || cat === 'Tiết kiệm' || cat === 'Tự động sinh lời'
    };

    $$('[data-nhom]', scope).forEach(function (el) {
      el.hidden = !bat[el.dataset.nhom];
    });

    var tong = scope.querySelector('[data-f="total_amount"]');
    if (tong) {
      tong.readOnly = cpMuaBan;
      // Cổ tức bằng cổ phiếu: không có tiền về nên ẩn ô tổng tiền.
      var oTong = tong.closest('.field');
      if (oTong) oTong.hidden = coTucCP;
      var nhanTong = oTong && oTong.querySelector('label');
      if (nhanTong) {
        nhanTong.textContent = laRutTienCoPhieu
          ? 'Số tiền rút (VNĐ)'
          : (laCoTuc ? 'Tiền cổ tức nhận (VNĐ)' : 'Tổng tiền');
      }
    }

    var oSoLuong = scope.querySelector('[data-f="quantity"]');
    var nhanSoLuong = oSoLuong && oSoLuong.closest('.field') && oSoLuong.closest('.field').querySelector('label');
    if (nhanSoLuong) nhanSoLuong.textContent = coTucCP ? 'Số CP cổ tức nhận' : 'Số lượng';
  }

  /* Cổ phiếu: mặc định mã / tên tài sản viết in hoa. */
  function capNhatInHoaTaiSan(scope) {
    var catEl = scope.querySelector('[data-f="category"]');
    var asset = scope.querySelector('[data-f="asset"]');
    if (!catEl || !asset || catEl.value !== 'Cổ phiếu') return;
    var chuHoa = asset.value.toLocaleUpperCase('vi');
    if (chuHoa === asset.value) return;
    var pos = asset.selectionStart;
    asset.value = chuHoa;
    if (pos !== null && pos !== undefined) {
      try { asset.setSelectionRange(pos, pos); } catch (e) { /* bỏ qua */ }
    }
  }

  function dienHanhDong(scope) {
    var cat = scope.querySelector('[data-f="category"]').value;
    var chonAct = scope.querySelector('[data-f="action"]');
    var cu = chonAct.value;
    var ds = hanhDongCua(cat);
    chonAct.innerHTML = ds.map(function (a) { return '<option value="' + esc(a) + '">' + esc(a) + '</option>'; }).join('');
    chonAct.value = ds.indexOf(cu) >= 0 ? cu : (ds[0] || '');
  }

  function tinhTienForm(scope) {
    var cat = scope.querySelector('[data-f="category"]').value;
    var act = scope.querySelector('[data-f="action"]').value;
    var laCoPhieu = (cat === 'Cổ phiếu' || cat === 'Chứng chỉ quỹ') && (act === 'Mua' || act === 'Bán');
    var laTietKiem = cat === 'Tiết kiệm';

    if (!laCoPhieu && !laTietKiem && cat !== 'Tự động sinh lời') {
      capNhatTinhToan(scope);
      return;
    }

    if (laCoPhieu) {
      var qty = so(scope.querySelector('[data-f="quantity"]').value);
      var gia = so(scope.querySelector('[data-f="unit_price"]').value);
      var phiO = scope.querySelector('[data-f="fee_pct"]');
      var phi = phiO.value === '' ? (cat === 'Cổ phiếu' ? (act === 'Mua' ? 0.15 : 0.25) : 0.5) : so(phiO.value);

      var phiTien = Math.round(qty * gia * phi / 100);
      var tong = act === 'Mua' ? Math.round(qty * gia + phiTien) : Math.max(0, Math.round(qty * gia - phiTien));

      scope.querySelector('[data-f="fee_amount"]').value = phiTien ? dinhDangSo(phiTien, 0) : '';
      scope.querySelector('[data-f="total_amount"]').value = tong ? dinhDangSo(tong, 0) : '';

      var laiO = scope.querySelector('[data-f="yield_text"]');
      var giaVon = so(scope.querySelector('[data-f="ref_price"]').value);
      if (laiO && !laiO.dataset.tuSua && gia > 0 && giaVon > 0) {
        laiO.value = phanTram((giaVon - gia) / gia * 100, true);
      }
    }

    capNhatTinhToan(scope);
  }

  function docForm(scope) {
    var d = {};
    $$('[data-f]', scope).forEach(function (el) {
      var f = el.dataset.f;
      if (f === 'use_cash') d.use_cash = el.checked;
      else if (el.dataset.so) d[f] = el.value === '' ? null : so(el.value);
      else d[f] = el.value;
    });

    d.tx_date = ngayISO(d.tx_date) || homNayISO();
    if ('due_date' in d) d.due_date = ngayISO(d.due_date) || null;
    if ('settlement_date' in d) d.settlement_date = ngayISO(d.settlement_date) || null;
    if ('settlement_status' in d) {
      var oTrangThai = scope.querySelector('[data-f="settlement_status"]');
      d.settlement_status = (oTrangThai && oTrangThai.dataset.tuSua === '1') ? d.settlement_status : null;
    }
    // Tiết kiệm và Tự động sinh lời dùng chung cột institution_name
    if (d.category === 'Tự động sinh lời' && d.institution_name_td) {
      d.institution_name = d.institution_name_td;
    }
    delete d.institution_name_td;
    return d;
  }

  function kiemTraLuongBan(du, idLoaiTru) {
    if (!du || du.category !== 'Cổ phiếu' || du.action !== 'Bán') return;
    var ma = String(du.asset || '').trim().toUpperCase();
    var soBanMoi = so(du.quantity);
    if (!ma || soBanMoi <= 0) return;

    var muaVaCoTuc = 0;
    var daBan = 0;
    state.records.forEach(function (r) {
      if (String(r.asset || '').trim().toUpperCase() !== ma) return;
      if (r.category !== 'Cổ phiếu') return;
      if (idLoaiTru && r.id === idLoaiTru) return;

      if (r.action === 'Mua') muaVaCoTuc += so(r.quantity);
      else if (r.action === 'Cổ tức' || (r.action === 'Nhận lãi' && so(r.quantity) > 0 && so(r.total_amount) === 0)) {
        muaVaCoTuc += so(r.quantity);
      } else if (r.action === 'Bán') {
        daBan += so(r.quantity);
      }
    });

    var dangNamGiu = muaVaCoTuc - daBan;
    if (soBanMoi > Math.max(0, dangNamGiu)) {
      throw new Error(
        'Số lượng bán ' + soGon(soBanMoi) + ' CP vượt quá số lượng đang nắm giữ ' +
        soGon(Math.max(0, dangNamGiu)) + ' CP của mã ' + ma +
        ' (số mua + cổ tức bằng cổ phiếu - số đã bán).'
      );
    }
  }

  function ganSuKienForm(scope) {
    scope.addEventListener('change', function (e) {
      var el = e.target.closest('[data-f]');
      if (!el) return;
      if (el.dataset.f === 'category') {
        dienHanhDong(scope);
        capNhatNhom(scope);
        capNhatInHoaTaiSan(scope);
        capNhatNhanTaiSan(scope);
        sapXepTruongTheoKenh(scope);
        tinhTienForm(scope);
      } else if (el.dataset.f === 'action') {
        var catHanhDong = scope.querySelector('[data-f="category"]').value;
        capNhatNhom(scope);
        var phi = scope.querySelector('[data-f="fee_pct"]');
        var cat = catHanhDong;
        if (cat === 'Cổ phiếu' && el.value === 'Rút tiền') {
          var tongRut = scope.querySelector('[data-f="total_amount"]');
          if (tongRut) tongRut.value = '';
        }
        if (phi) {
          var macDinh = cat === 'Cổ phiếu' ? (el.value === 'Mua' ? 0.15 : 0.25) : 0.5;
          var dangLa = so(phi.value);
          if (phi.value === '' || dangLa === 0.15 || dangLa === 0.25 || dangLa === 0.5) phi.value = macDinh;
        }
        capNhatNgayDaoHan(scope);
        tinhTienForm(scope);
      } else if (el.dataset.f === 'dividend_type') {
        capNhatNhom(scope);
      } else if (el.dataset.f === 'tx_date' || el.dataset.f === 'term_months') {
        capNhatNgayDaoHan(scope);
      } else if (el.dataset.f === 'due_date') {
        if (!el.value.trim()) {
          delete el.dataset.tuSua;
          capNhatNgayDaoHan(scope);
        } else if (ngayISO(el.value)) {
          el.dataset.tuSua = '1';
        }
      } else if (el.dataset.f === 'settlement_date') {
        if (el.value.trim() && ngayISO(el.value)) el.dataset.tuSua = '1';
        else delete el.dataset.tuSua;
      } else if (el.dataset.f === 'settlement_status') {
        el.dataset.tuSua = '1';
      } else if (el.dataset.f === 'use_cash') {
        // không cần tính lại
      }
    });

    scope.addEventListener('input', function (e) {
      var el = e.target.closest('[data-f]');
      if (!el) return;
      if (el.dataset.f === 'asset') capNhatInHoaTaiSan(scope);
      if (el.dataset.f === 'tx_date' || el.dataset.f === 'term_months') capNhatNgayDaoHan(scope);
      if (el.dataset.f === 'yield_text') el.dataset.tuSua = '1';
      if (['quantity', 'unit_price', 'fee_pct', 'ref_price', 'total_amount', 'interest_rate', 'term_months'].indexOf(el.dataset.f) >= 0) {
        tinhTienForm(scope);
      }
    });

    if (window.SoDinhDang) window.SoDinhDang.ganTatCa(scope);
    khoiTaoLich(scope);
    capNhatNhom(scope);
    sapXepTruongTheoKenh(scope);
    capNhatInHoaTaiSan(scope);
    capNhatNgayDaoHan(scope);
    tinhTienForm(scope);
  }

  function khoiTaoLich(scope) {
    if (typeof flatpickr !== 'function') return;
    $$('input[data-f="tx_date"]', scope).forEach(function (inp) {
      flatpickr(inp, { dateFormat: 'Y/m/d', allowInput: true, disableMobile: true });
    });
    $$('input[data-f="due_date"]', scope).forEach(function (inp) {
      flatpickr(inp, {
        dateFormat: 'Y/m/d', allowInput: true, disableMobile: true,
        onChange: function () {
          if (inp.value.trim()) inp.dataset.tuSua = '1';
        }
      });
    });
    $$('input[data-f="settlement_date"]', scope).forEach(function (inp) {
      flatpickr(inp, {
        dateFormat: 'Y/m/d', allowInput: true, disableMobile: true,
        onChange: function () {
          if (inp.value.trim()) inp.dataset.tuSua = '1';
          else delete inp.dataset.tuSua;
        }
      });
    });
  }

  /* ------------------------------- Render ------------------------------- */
  /* ------------------- Thống kê kênh Tiết kiệm (5 thẻ KPI) -------------------
     Một sổ được coi là ĐÃ TẤT TOÁN khi: giao dịch gần nhất của sổ là Rút gốc,
     hoặc đã qua ngày đáo hạn (ngày gửi + kỳ hạn) mà không tái tục.
     - Tổng vốn đang gửi : vốn gốc còn nằm ở các sổ chưa tất toán.
     - Tổng vốn đã tất toán: vốn gốc của các sổ đã tất toán (Rút gốc hoặc quá kỳ).
     - Lãi chưa tất toán / lãi đã tất toán : lãi thực lãnh (actual_interest) theo
       từng nhóm sổ; tổng lãi thực lãnh = cộng cả hai. */
  function thongKeTietKiem() {
    var vonDangGui = 0, vonDaTatToan = 0, laiChua = 0, laiDa = 0;
    var nhom = {}, thuTu = 0;

    state.records.forEach(function (r) {
      if (r.category !== 'Tiết kiệm') return;
      var khoa = String(r.asset || r.institution_name || '(sổ chưa đặt tên)');
      var o = nhom[khoa];
      if (!o) { o = nhom[khoa] = { lai: 0, suKien: [] }; }

      if (r.action === 'Gửi mới') {
        o.suKien.push({ ngay: ngayISO(r.tx_date), ky: so(r.term_months) || 12, thuTu: thuTu++, rutGoc: false, tien: so(r.total_amount) });
      } else if (r.action === 'Rút gốc') {
        o.suKien.push({ ngay: ngayISO(r.tx_date), thuTu: thuTu++, rutGoc: true, tien: so(r.total_amount) });
      }
      o.lai += so(r.actual_interest);
    });

    var homNay = homNayISO();
    Object.keys(nhom).forEach(function (khoa) {
      var o = nhom[khoa];
      var suKien = o.suKien.slice().sort(function (a, b) {
        return String(a.ngay || '').localeCompare(String(b.ngay || '')) || a.thuTu - b.thuTu;
      });

      // Luỹ kế vốn theo từng lệnh: Gửi mới cộng vào, Rút gốc chuyển hết sang "đã tất toán".
      var vonHienTai = 0;
      suKien.forEach(function (sk) {
        if (sk.rutGoc) { vonDaTatToan += vonHienTai; vonHienTai = 0; }
        else vonHienTai += sk.tien;
      });

      var cuoi = suKien[suKien.length - 1];
      var dangGui;
      if (!cuoi) dangGui = true;                       // chưa có lệnh gửi/rút -> chưa tất toán
      else if (cuoi.rutGoc) dangGui = false;           // đã rút gốc -> tất toán
      else {
        var dao = ngayCongThang(cuoi.ngay, cuoi.ky);
        dangGui = !dao || dao > homNay;                // chưa đáo hạn (hoặc không rõ ngày) -> đang gửi
      }

      if (dangGui) vonDangGui += vonHienTai;
      else { vonDaTatToan += vonHienTai; vonHienTai = 0; }

      if (dangGui) laiChua += o.lai;
      else laiDa += o.lai;
    });

    return {
      vonDangGui: vonDangGui,
      vonDaTatToan: vonDaTatToan,
      laiChua: laiChua,
      laiDa: laiDa,
      tongLai: laiChua + laiDa
    };
  }

  function thongKeCoPhieu() {
    var nhom = {};
    var laiLoDaChot = 0;
    var laiLoDaChotDuPhong = 0;
    var thieuGiaVon = false;

    state.records.forEach(function (r, thuTu) {
      if (r.category !== 'Cổ phiếu') return;
      var ma = String(r.asset || '').trim().toUpperCase();
      if (!ma) return;
      var o = nhom[ma];
      if (!o) o = nhom[ma] = { giaoDich: [] };
      o.giaoDich.push({ record: r, thuTu: thuTu });
    });

    var tongVonDauTu = 0;
    var tongGiaTriThiTruong = 0;
    var thieuGiaThiTruong = false;
    Object.keys(nhom).forEach(function (ma) {
      var o = nhom[ma];
      var soLuongDangGiu = 0;
      var vonDangGiu = 0;
      o.giaoDich.sort(function (a, b) {
        return String(a.record.tx_date || '').localeCompare(String(b.record.tx_date || '')) ||
          a.thuTu - b.thuTu;
      }).forEach(function (suKien) {
        var r = suKien.record;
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
            var vonBan = soLuongDangGiu > 0 ? (vonDangGiu / soLuongDangGiu) * soLuongTru : 0;
            vonDangGiu -= vonBan;
            soLuongDangGiu -= soLuongTru;
            /* Dự phòng khi thiếu giá vốn lệnh bán: lãi/lỗ thực nhận
               = tiền bán - vốn gốc còn lại (gồm phí mua). */
            laiLoDaChotDuPhong += so(r.total_amount) - vonBan;
          }
        } else if (r.action === 'Cổ tức' || r.action === 'Nhận lãi') {
          var tienLai = so(r.total_amount);
          laiLoDaChot += tienLai;
          laiLoDaChotDuPhong += tienLai;
        }
      });
      if (!soLuongDangGiu) return;

      tongVonDauTu += vonDangGiu;

      var gia = giaCua({ asset: ma });
      if (gia === null || gia <= 0) {
        thieuGiaThiTruong = true;
      } else {
        tongGiaTriThiTruong += gia * soLuongDangGiu;
      }
    });

    var vonDauTu = Math.round(tongVonDauTu);
    var giaTriThiTruong = thieuGiaThiTruong ? null : Math.round(tongGiaTriThiTruong);
    var laiLoChuaChot = giaTriThiTruong === null ? null : giaTriThiTruong - vonDauTu;
    var laiLoDaChotValue = Math.round(thieuGiaVon ? laiLoDaChotDuPhong : laiLoDaChot);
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

  /* Ghi giá trị vào thẻ KPI nếu thẻ còn tồn tại (template có thể chưa nạp lại). */
  function datThe(id, giaTri) {
    var el = document.getElementById(id);
    if (el) el.textContent = giaTri;
  }

  function datMauKPI(kieu, thongKe) {
    $$('[data-kpi-value]').forEach(function (el) {
      el.classList.remove('kpi__value--pos', 'pos', 'neg');
      var khoa = el.dataset.kpiValue;
      if (khoa === '3' || khoa === '4' || khoa === '5') {
        if (kieu === 'savings') {
          el.classList.add('kpi__value--pos');
        } else {
          var giaTri = khoa === '3' ? thongKe.laiLoChuaChot
            : khoa === '4' ? thongKe.laiLoDaChot : thongKe.tongLaiLo;
          if (giaTri > 0) el.classList.add('pos');
          else if (giaTri < 0) el.classList.add('neg');
        }
      }
    });
  }

  function capNhatNoiDungKPI(kieu) {
    $$('[data-kpi-label]').forEach(function (el) {
      var nhan = el.dataset[kieu + 'Label'];
      if (nhan) el.textContent = nhan;
    });
    $$('[data-kpi-meta]').forEach(function (el) {
      var moTa = el.dataset[kieu + 'Meta'];
      if (moTa) el.textContent = moTa;
    });
    $$('[data-kpi-card]').forEach(function (el) {
      el.title = el.dataset[kieu + 'Title'] || '';
    });
  }

  function tienLaiLo(n) {
    if (n === null) return '—';
    return (n > 0 ? '+' : n < 0 ? '−' : '') + tien(Math.abs(n));
  }

  function tieuDeTheoKen(cat) {
    var nhan = {
      'Cổ phiếu': 'CỔ PHIẾU',
      'Tiết kiệm': 'SỔ TIẾT KIỆM',
      'Chứng chỉ quỹ': 'CHỨNG CHỈ QUỸ',
      'Tự động sinh lời': 'TỰ ĐỘNG SINH LỜI'
    };
    return nhan[cat] || 'CỔ PHIẾU';
  }

  function renderKPI() {
    var tieuDe = $('#ledger-page-title');
    var laCoPhieu = state.cat === 'Cổ phiếu'
      || !!(tieuDe && String(tieuDe.textContent || '').toUpperCase().indexOf('CỔ PHIẾU') >= 0);
    var theTienMat = document.querySelector('[data-kpi-stock-only]');
    var kpiGrid = document.getElementById('investment-kpi-grid');
    if (theTienMat) theTienMat.style.display = laCoPhieu ? 'flex' : 'none';
    if (kpiGrid) kpiGrid.classList.toggle('kpi-grid--6', laCoPhieu);
    capNhatNoiDungKPI(laCoPhieu ? 'stock' : 'savings');
    if (laCoPhieu) {
      var cp = thongKeCoPhieu();
      datThe('kpi-von-dang-gui', tien(cp.vonDauTu));
      datThe('kpi-von-da-tat-toan', cp.giaTriThiTruong === null ? '—' : tien(cp.giaTriThiTruong));
      datThe('kpi-lai-chua-tat-toan', tienLaiLo(cp.laiLoChuaChot));
      datThe('kpi-lai-da-tat-toan', tienLaiLo(cp.laiLoDaChot));
      datThe('kpi-tong-lai-thuc-lanh', tienLaiLo(cp.tongLaiLo));
      var tienMatCoPhieu = state.meta && state.meta.channel_cash_balances
        ? so(state.meta.channel_cash_balances['Cổ phiếu'] || 0)
        : 0;
      datThe('kpi-tien-mat-co-phieu', tien(tienMatCoPhieu));
      var moTaGia = document.querySelector('[data-kpi-meta="2"]');
      var moTaChuaChot = document.querySelector('[data-kpi-meta="3"]');
      var moTaDaChot = document.querySelector('[data-kpi-meta="4"]');
      var moTaTong = document.querySelector('[data-kpi-meta="5"]');
      if (cp.giaTriThiTruong === null && moTaGia) {
        moTaGia.textContent = 'Thiếu giá hiện tại của mã đang giữ';
      }
      if (moTaChuaChot) {
        moTaChuaChot.textContent = cp.phanTramChuaChot === null
          ? 'Chưa đủ dữ liệu để tính tỷ lệ'
          : phanTram(cp.phanTramChuaChot);
      }
      if (cp.laiLoDaChot === null && moTaDaChot) {
        moTaDaChot.textContent = 'Thiếu giá vốn của lệnh bán';
      }
      if (cp.tongLaiLo === null && moTaTong) {
        moTaTong.textContent = 'Chưa đủ dữ liệu để tính tổng lãi/lỗ';
      }
      datMauKPI('stock', cp);
      return;
    }

    var tk = thongKeTietKiem();
    datThe('kpi-von-dang-gui', tien(tk.vonDangGui));
    datThe('kpi-von-da-tat-toan', tien(tk.vonDaTatToan));
    datThe('kpi-lai-chua-tat-toan', tien(tk.laiChua));
    datThe('kpi-lai-da-tat-toan', tien(tk.laiDa));
    datThe('kpi-tong-lai-thuc-lanh', tien(tk.tongLai));
    datMauKPI('savings', tk);
  }

  function renderTienMat(t) {
    // Dải tiền mặt đã gỡ khỏi trang — chỉ ghi khi các thẻ này còn tồn tại.
    if (!document.getElementById('cash-balance')) return;
    $('#cash-balance').textContent = tien(t.cashBalance);
    $('#cash-inflow').textContent = tien(t.cashIn);
    $('#cash-reinvested').textContent = tien(t.cashReinvest);
    $('#cash-withdrawn').textContent = tien(t.cashOut);
  }

  function renderSoLuong() {
    $('#rail-categories').querySelectorAll('[data-count]').forEach(function (el) {
      var k = el.dataset.count;
      el.textContent = k === 'all'
        ? state.records.length
        : state.records.filter(function (r) { return r.category === k; }).length;
    });
  }

  function renderPhanBo(t) {
    var thanh = $('#allocation-bar');
    var chuThich = $('#allocation-legend');
    var ds = (state.meta.kenh || []).map(function (c) { return { cat: c, giaTri: Math.max(0, t.net[c] || 0) }; });
    var tong = ds.reduce(function (s, x) { return s + x.giaTri; }, 0);

    thanh.innerHTML = ds.map(function (x) {
      if (!x.giaTri || !tong) return '';
      return '<span class="alloc__seg" data-cat="' + esc(x.cat) + '" style="width:' + (x.giaTri / tong * 100).toFixed(2) + '%"></span>';
    }).join('');

    var mau = {
      'Cổ phiếu': 'var(--cat-cp)', 'Chứng chỉ quỹ': 'var(--cat-ccq)', 'Tiết kiệm': 'var(--cat-tk)',
      'Tự động sinh lời': 'var(--cat-td)', 'Tiền mặt': 'var(--cat-tm)'
    };
    chuThich.innerHTML = ds.map(function (x) {
      var pct = tong ? (x.giaTri / tong * 100) : 0;
      return '<div><i style="background:' + mau[x.cat] + '"></i><span>' + esc(x.cat) + '</span><b>' +
        new Intl.NumberFormat('vi-VN', { maximumFractionDigits: 1 }).format(pct) + '%</b></div>';
    }).join('');
  }

  function badge(cat) {
    return '<span class="badge-cat" data-cat="' + esc(cat) + '"><i></i>' + esc(cat) + '</span>';
  }

  function chiTietHTML(r) {
    var form = formHTML(r, 'view');
    form = form.replace(/<input\b([^>]*)>/gi, function (_, attrs) {
      return '<input' + attrs + ' disabled>';
    }).replace(/<select\b([^>]*)>/gi, function (_, attrs) {
      return '<select' + attrs + ' disabled>';
    });

    return '<div class="edit-card">' +
      '<div class="edit-card__head"><span>' + (r.category === 'Tiết kiệm' ? 'Chi tiết sổ tiết kiệm' : 'Chi tiết giao dịch') + '</span>' +
      '<button class="icon-btn icon-btn--sm" type="button" data-huy-chi-tiet title="Đóng">×</button></div>' +
      form + '</div>';
  }

  function phiPctCua(r) {
    var phiPct = so(r.fee_pct);
    if (phiPct > 0) return phiPct;
    var qty = so(r.quantity), gia = so(r.unit_price), phiTien = so(r.fee_amount);
    return qty > 0 && gia > 0 && phiTien > 0 ? phiTien / (qty * gia) * 100 : 0;
  }

  function dongHTML(r) {
    var c = chenhLech(r);
    var amt = tienCoDau(r);
    var lai = so(r.yield_text) === 0 ? (r.yield_text || '—') : r.yield_text;
    var gia = giaCua(r);
    var colspanKenh = state.cat === 'Cổ phiếu' ? 12 : (state.cat ? 9 : 8);

    var html = '<tr data-id="' + esc(r.id) + '"' + (state.editingId === r.id ? ' class="is-editing"' : '') + '>';

    html += '<td class="cell-date">' + esc(ngayHien(r.tx_date)) + '</td>';
    if (state.cat !== 'Tiết kiệm' && state.cat !== 'Cổ phiếu') html += '<td>' + badge(r.category) + '</td>';

    var moTa = r.detail_summary || '';
    if (r.category === 'Tiết kiệm') {
      /* Bỏ đoạn "Gửi mới <số tiền> ₫" và "lãi thực lãnh …" ở dòng mô tả, giữ các thông tin còn lại. */
      moTa = moTa.split(' · ').filter(function (phan, i) {
        if (i === 0 && phan.indexOf((r.action || '') + ' ') === 0) return false;
        return phan.indexOf('lãi thực lãnh') !== 0;
      }).join(' · ');
    } else if (r.category === 'Cổ phiếu' && state.cat === 'Cổ phiếu') {
      /* Bảng Cổ phiếu đã có cột Khối lượng / Giá / Phí riêng; ô Mã CP chỉ giữ mã + hành động và ghi chú. */
      moTa = '';
    }
    var tenTaiSan = (state.cat === 'Cổ phiếu')
      ? esc(r.asset)
      : esc(r.asset) + ' · ' + esc(r.action);
    html += '<td class="cell-asset"><b>' + tenTaiSan + '</b>' +
      (moTa ? '<div class="chi-tiet">' + esc(moTa) + '</div>' : '') +
      (r.note ? '<div class="ghi-chu">' + esc(r.note) + '</div>' : '') + '</td>';

    if (state.cat === 'Tiết kiệm') {
      var ngayDH = ngayDaoHan(r);
      var mauDH = mauNgayDaoHan(r);
      html += '<td class="cell-date cell-due-date">' +
        (ngayDH
          ? (mauDH
            ? '<span class="pill ' + (mauDH === 'ok' ? 'pill--ok' : 'pill--error') + '">' + esc(ngayDH) + '</span>'
            : esc(ngayDH))
          : '<span class="muted">—</span>') + '</td>';
      var ngayTT = ngayTatToan(r);
      html += '<td class="cell-date cell-settlement-date">' +
        (ngayTT ? esc(ngayTT) : '<span class="muted">—</span>') + '</td>';
      var tt = trangThaiTatToan(r);
      html += '<td class="cell-status">' + (tt
        ? '<span class="pill ' + (tt === 'Đã tất toán' ? 'pill--ok' : 'pill--warn') + '">' + esc(tt) + '</span>'
        : '<span class="muted">—</span>') + '</td>';
    } else if (state.cat === 'Cổ phiếu') {
      var loaiHanhDong = r.action || '—';
      var mauHanhDong = loaiHanhDong === 'Mua' ? 'pill--ok'
        : loaiHanhDong === 'Bán' ? 'pill--error'
        : loaiHanhDong === 'Cổ tức' ? 'pill--warn' : 'pill--muted';
      html += '<td class="cell-action"><span class="pill ' + mauHanhDong + '">' + esc(loaiHanhDong) + '</span></td>';

      var qtyCp = so(r.quantity);
      var coQtyCp = r.action === 'Mua' || r.action === 'Bán' ||
        ((r.action === 'Cổ tức' || r.action === 'Nhận lãi') && qtyCp > 0);
      html += '<td class="ta-r cell-num">' + (coQtyCp ? soGon(qtyCp) : '<span class="muted">—</span>') + '</td>';

      var phiCp = so(r.fee_amount);
      var noiDungPhiCp = '<span class="muted">—</span>';
      if (r.action === 'Mua' || r.action === 'Bán') {
        noiDungPhiCp = soGon(phiCp);
      }
      html += '<td class="ta-r cell-num">' + noiDungPhiCp + '</td>';

      var giaCp = so(r.unit_price);
      var coGiaCp = (r.action === 'Mua' || r.action === 'Bán') && giaCp > 0;
      html += '<td class="ta-r cell-num">' + (coGiaCp ? soGon(giaCp) : '<span class="muted">—</span>') + '</td>';
    }

    if (state.cat !== 'Tiết kiệm') {
      if (r.category === 'Cổ phiếu') {
        if (state.cat === 'Cổ phiếu') {
          var giaHomQua = so(state.previousPrices[String(r.asset || '').trim().toUpperCase()]);
          html += '<td class="ta-r cell-num">' + (giaHomQua > 0 ? soGon(giaHomQua) : '—') + '</td>';
        }
        html += '<td class="ta-r cell-num"><span class="gia-thu-cong" data-gia="' + esc(r.asset) + '" title="Bấm để nhập giá thủ công">' +
          (gia ? soGon(gia) : '—') + '</span></td>';
      } else {
        html += '<td class="ta-r cell-num muted">—</td>';
      }

      if (c) {
        html += '<td class="ta-r cell-num ' + (c.tien >= 0 ? 'pos' : 'neg') + '">' +
          (c.tien >= 0 ? '+' : '−') + soGon(Math.abs(c.tien)) +
          '<span class="sub">' + phanTram(c.pct) + '</span></td>';
      } else {
        html += '<td class="ta-r cell-num muted">—</td>';
      }
    }

    if (r.action === 'Cổ tức' && !so(r.total_amount)) {
      // Cổ tức bằng cổ phiếu: không có dòng tiền.
      html += '<td class="ta-r cell-num muted" title="Cổ tức bằng cổ phiếu, không có tiền về">—</td>';
    } else {
      html += '<td class="ta-r cell-num so-tien ' + (amt >= 0 ? 'so-tien--vao' : 'so-tien--ra') + '">' +
        (amt >= 0 ? '+' : '−') + soGon(Math.abs(amt)) + '</td>';
    }

    if (state.cat !== 'Tiết kiệm') {
      var tong = tongChenhLech(r);
      html += '<td class="ta-r cell-num ' + (tong > 0 ? 'pos' : tong < 0 ? 'neg' : 'muted') + '">' +
        (r.category === 'Cổ phiếu' && c ? (tong >= 0 ? '+' : '−') + soGon(Math.abs(tong)) : '—') + '</td>';
    }

    if (state.cat === 'Tiết kiệm') {
      var duTinh = laiDuTinh(r);
      html += '<td class="ta-r cell-num">' + (duTinh === null ? '—' : tien(duTinh)) + '</td>';
      if (r.action === 'Gửi mới') {
        var giaTriLaiThucLanh = so(r.actual_interest) > 0 ? dinhDangSo(r.actual_interest, 0) : '';
        html += giaTriLaiThucLanh
          ? '<td class="ta-r cell-num">' + esc(giaTriLaiThucLanh) + '</td>'
          : '<td class="ta-r cell-num muted">—</td>';
      } else {
        html += '<td class="ta-r cell-num muted">—</td>';
      }
    } else if (state.cat !== 'Cổ phiếu') {
      html += '<td class="ta-r cell-num">' + esc(lai) + '</td>';
    }

    if (state.cat) {
      var coChiTietMoRong = state.cat === 'Tiết kiệm' || state.cat === 'Cổ phiếu';
      html += '<td><div class="actions">' +
        (coChiTietMoRong
          ? '<button class="icon-btn icon-btn--sm ledger-expand-btn" type="button" data-mo-chi-tiet="' + esc(r.id) + '" ' +
            'title="' + (state.expandedId === r.id ? 'Thu gọn chi tiết' : 'Hiển thị chi tiết') + '">' +
            '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true">' +
            (state.expandedId === r.id
              ? '<path d="m18 15-6-6-6 6"/>'
              : '<path d="m6 9 6 6 6-6"/>') +
            '</svg></button>'
          : '') +
        ((!coQuyenKenh(r.category, 'can_edit') || r.tu_rut_co_phieu || r.linked_expense_id) ? '' : '<button class="icon-btn icon-btn--sm" type="button" data-sua="' + esc(r.id) + '" title="Sửa giao dịch">' +
          '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><use href="#i-edit"></use></svg></button>') +
        ((!coQuyenKenh(r.category, 'can_delete') || r.linked_expense_id) ? '' : '<button class="icon-btn icon-btn--sm icon-btn--danger" type="button" data-xoa="' + esc(r.id) + '" title="Xóa giao dịch">' +
          '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><use href="#i-trash"></use></svg></button>') +
        '</div></td>';
    }
    html += '</tr>';

    if ((state.cat === 'Tiết kiệm' || state.cat === 'Cổ phiếu') && state.expandedId === r.id) {
      html += '<tr class="edit-row detail-row"><td colspan="' + colspanKenh + '">' + chiTietHTML(r) + '</td></tr>';
    }

    if (state.cat && state.editingId === r.id) {
      var colspanSua = colspanKenh;
      html += '<tr class="edit-row"><td colspan="' + colspanSua + '"><div class="edit-card">' +
        '<div class="edit-card__head"><span>Sửa giao dịch</span>' +
        '<button class="icon-btn icon-btn--sm" type="button" data-huy-sua title="Đóng">×</button></div>' +
        formHTML(r, 'edit') +
        '<div class="form-actions">' +
        '<button class="btn btn--primary btn--sm" type="button" data-luu-sua>Lưu thay đổi</button>' +
        '<button class="btn btn--ghost btn--sm" type="button" data-huy-sua>Hủy bỏ</button>' +
        '<span class="form-hint" data-hint-sua></span></div>' +
        '</div></td></tr>';
    }
    return html;
  }

  /* Nút "Làm mới giá" chỉ có ý nghĩa với cổ phiếu. */
  function capNhatNutGiaMoi() {
    var nut = $('#refresh-prices-btn');
    if (!nut) return;
    var duocSuaGia = coQuyenKenh('Cổ phiếu', 'can_edit') || coQuyenBaoCao('can_edit');
    nut.hidden = !(duocSuaGia && state.cat === 'Cổ phiếu');
  }

  /* Chỉ cho phép thêm giao dịch khi có quyền Thêm ở kênh đang chọn. */
  function capNhatNutThem() {
    var nut = $('#toggle-add-btn');
    if (!nut) return;
    var choPhep = !!state.cat && coQuyenKenh(state.cat, 'can_create');
    nut.hidden = !choPhep;
    if (!choPhep && !$('#inline-add-panel').hidden) dongFormThem();
    var nutRut = $('#withdraw-stock-btn');
    if (nutRut) nutRut.hidden = !(coQuyenKenh('Cổ phiếu', 'can_create') && state.cat === 'Cổ phiếu');
  }

  function capNhatCotThaoTac() {
    var cot = $('#ledger-actions-col');
    var dau = $('#ledger-actions-header');
    var chan = $('#ledger-footer-tail');
    var an = !state.cat;
    if (cot) cot.style.display = an ? 'none' : '';
    if (dau) dau.style.display = an ? 'none' : '';
    if (chan) chan.colSpan = an || state.cat === 'Cổ phiếu' ? 1 : 2;
    if (an && state.editingId) state.editingId = null;
  }

  /* Nếu template đang được cache bản cũ (chưa có bộ lọc/cột Trạng thái), tự bổ sung
     vào DOM để JS mới không làm lệch cột của bảng Tiết kiệm. Khi đã nạp template mới
     thì hàm này không làm gì. */
  function buSungCotTrangThaiNeuThieu() {
    if (!$('#status-filter')) {
      var chon = document.createElement('select');
      chon.id = 'status-filter';
      chon.setAttribute('aria-label', 'Lọc theo trạng thái');
      chon.style.display = 'none';
      chon.innerHTML = '<option value="">Mọi trạng thái</option>' +
        TRANG_THAI_TAT_TOAN.map(function (x) {
          return '<option value="' + esc(x) + '">' + esc(x) + '</option>';
        }).join('');
      var mauLoc = $('#action-filter');
      if (mauLoc && mauLoc.parentNode) mauLoc.parentNode.insertBefore(chon, mauLoc.nextSibling);
    }
    if (!$('#bank-filter')) {
      var chonNganHang = document.createElement('select');
      chonNganHang.id = 'bank-filter';
      chonNganHang.setAttribute('aria-label', 'Lọc theo ngân hàng');
      chonNganHang.style.display = 'none';
      chonNganHang.innerHTML = '<option value="">Mọi ngân hàng</option>';
      var mocLocNganHang = $('#status-filter') || $('#action-filter');
      if (mocLocNganHang && mocLocNganHang.parentNode) {
        mocLocNganHang.parentNode.insertBefore(chonNganHang, mocLocNganHang.nextSibling);
      }
    }
    if (!$('#ledger-status-col')) {
      var colThanh = document.querySelector('#ledger-table colgroup');
      if (colThanh && colThanh.children.length >= 4) {
        var colMoi = document.createElement('col');
        colMoi.id = 'ledger-status-col';
        colMoi.style.width = '104px';
        colMoi.style.display = 'none';
        colThanh.insertBefore(colMoi, colThanh.children[3]);
      }
    }
    if (!$('#ledger-status-header')) {
      var hangDau = document.querySelector('#ledger-table thead tr');
      if (hangDau && hangDau.children.length >= 4) {
        var thMoi = document.createElement('th');
        thMoi.id = 'ledger-status-header';
        thMoi.textContent = 'Trạng thái';
        thMoi.style.display = 'none';
        hangDau.insertBefore(thMoi, hangDau.children[3]);
      }
    }
    if (!$('#ledger-settlement-date-col')) {
      var colThanhNgay = document.querySelector('#ledger-table colgroup');
      if (colThanhNgay) {
        var colNgay = document.createElement('col');
        colNgay.id = 'ledger-settlement-date-col';
        colNgay.style.width = '98px';
        colNgay.style.display = 'none';
        var mocCol = document.getElementById('ledger-status-col');
        if (mocCol) colThanhNgay.insertBefore(colNgay, mocCol);
        else if (colThanhNgay.children.length >= 4) colThanhNgay.insertBefore(colNgay, colThanhNgay.children[3]);
      }
    }
    if (!$('#ledger-settlement-date-header')) {
      var hangDauNgay = document.querySelector('#ledger-table thead tr');
      if (hangDauNgay) {
        var thNgay = document.createElement('th');
        thNgay.id = 'ledger-settlement-date-header';
        thNgay.textContent = 'Ngày tất toán';
        thNgay.style.display = 'none';
        var mocTh = document.getElementById('ledger-status-header');
        if (mocTh) hangDauNgay.insertBefore(thNgay, mocTh);
        else if (hangDauNgay.children.length >= 4) hangDauNgay.insertBefore(thNgay, hangDauNgay.children[3]);
      }
    }
    if (!$('#ledger-due-date-col')) {
      var colThanhDen = document.querySelector('#ledger-table colgroup');
      if (colThanhDen) {
        var colDen = document.createElement('col');
        colDen.id = 'ledger-due-date-col';
        colDen.style.width = '98px';
        colDen.style.display = 'none';
        var mocColDen = document.getElementById('ledger-settlement-date-col') || document.getElementById('ledger-status-col');
        if (mocColDen) colThanhDen.insertBefore(colDen, mocColDen);
        else if (colThanhDen.children.length >= 4) colThanhDen.insertBefore(colDen, colThanhDen.children[3]);
      }
    }
    if (!$('#ledger-due-date-header')) {
      var hangDauDen = document.querySelector('#ledger-table thead tr');
      if (hangDauDen) {
        var thDen = document.createElement('th');
        thDen.id = 'ledger-due-date-header';
        thDen.textContent = 'Ngày đáo hạn';
        thDen.style.display = 'none';
        var mocThDen = document.getElementById('ledger-settlement-date-header') || document.getElementById('ledger-status-header');
        if (mocThDen) hangDauDen.insertBefore(thDen, mocThDen);
        else if (hangDauDen.children.length >= 4) hangDauDen.insertBefore(thDen, hangDauDen.children[3]);
      }
    }
  }

  function capNhatCotTietKiem() {
    var laTietKiem = state.cat === 'Tiết kiệm';
    var laCoPhieu = state.cat === 'Cổ phiếu';
    var boLocSapXep = $('#sort-select');
    if (boLocSapXep && boLocSapXep.value !== state.sort) {
      boLocSapXep.value = state.sort;
    }
    [
      ['ledger-category-col', !laTietKiem && !laCoPhieu],
      ['ledger-category-header', !laTietKiem && !laCoPhieu],
      ['ledger-due-date-col', laTietKiem],
      ['ledger-due-date-header', laTietKiem],
      ['ledger-settlement-date-col', laTietKiem],
      ['ledger-settlement-date-header', laTietKiem],
      ['ledger-action-type-col', laCoPhieu],
      ['ledger-action-type-header', laCoPhieu],
      ['ledger-status-col', laTietKiem],
      ['ledger-status-header', laTietKiem],
      ['ledger-quantity-col', laCoPhieu],
      ['ledger-quantity-header', laCoPhieu],
      ['ledger-price-col', laCoPhieu],
      ['ledger-price-header', laCoPhieu],
      ['ledger-fee-col', laCoPhieu],
      ['ledger-fee-header', laCoPhieu],
      ['ledger-previous-price-col', laCoPhieu],
      ['ledger-previous-price-header', laCoPhieu],
      ['ledger-current-price-col', !laTietKiem],
      ['ledger-current-price-header', !laTietKiem],
      ['ledger-difference-col', !laTietKiem],
      ['ledger-difference-header', !laTietKiem],
      ['ledger-total-difference-col', !laTietKiem],
      ['ledger-total-difference-header', !laTietKiem],
      ['ledger-yield-col', !laTietKiem && !laCoPhieu],
      ['ledger-yield-header', !laTietKiem && !laCoPhieu],
      ['ledger-estimated-interest-col', laTietKiem],
      ['ledger-estimated-interest-header', laTietKiem],
      ['ledger-actual-interest-col', laTietKiem],
      ['ledger-actual-interest-header', laTietKiem]
    ].forEach(function (cot) {
      var el = document.getElementById(cot[0]);
      if (el) el.style.display = cot[1] ? '' : 'none';
    });
    var tieuDeTaiSan = $('#ledger-asset-header');
    if (tieuDeTaiSan) tieuDeTaiSan.textContent = laCoPhieu ? 'Mã CP' : 'Tài sản & chi tiết';
    var boLocTrangThai = $('#status-filter');
    if (boLocTrangThai) {
      boLocTrangThai.style.display = laTietKiem ? '' : 'none';
      if (!laTietKiem) {
        state.status = '';
        boLocTrangThai.value = '';
      }
    }
    var boLocNganHang = $('#bank-filter');
    if (boLocNganHang) {
      boLocNganHang.style.display = laTietKiem ? '' : 'none';
      if (!laTietKiem) {
        state.bank = '';
        boLocNganHang.value = '';
      }
    }
    var bang = $('#ledger-table');
    if (bang) {
      bang.classList.toggle('la-tiet-kiem', laTietKiem);
      bang.classList.toggle('la-co-phieu', laCoPhieu);
    }
  }

  function renderBang() {
    capNhatNutThem();
    capNhatNutGiaMoi();
    capNhatCotThaoTac();
    capNhatCotTietKiem();

    var laTietKiem = state.cat === 'Tiết kiệm';
    var laCoPhieu = state.cat === 'Cổ phiếu';
    var footerLabel = document.querySelector('#ledger-table tfoot td');
    if (footerLabel) {
      footerLabel.colSpan = laCoPhieu ? 9 : 5;
      footerLabel.textContent = 'Tổng';
    }
    var footerTail = $('#ledger-footer-tail');
    if (footerTail) footerTail.colSpan = laTietKiem || laCoPhieu ? 1 : (state.cat ? 2 : 1);
    // Chân bảng: Tiết kiệm hiện 3 tổng (Tổng tiền, Lãi dự tính, Lãi thực lãnh);
    // các kênh khác giữ Tổng chênh lệch như cũ.
    // Tự tạo 2 ô nếu template cũ chưa có (server chưa nạp lại template).
    var oChenhLech = $('#tong-chenh-lech');
    var oDuTinh = $('#tong-lai-du-tinh');
    var oThucLanh = $('#tong-lai-thuc-lanh');
    if (footerTail && (!oDuTinh || !oThucLanh)) {
      if (!oDuTinh) {
        oDuTinh = document.createElement('td');
        oDuTinh.id = 'tong-lai-du-tinh';
        oDuTinh.className = 'ta-r mono';
        oDuTinh.style.display = 'none';
        footerTail.parentNode.insertBefore(oDuTinh, footerTail);
      }
      if (!oThucLanh) {
        oThucLanh = document.createElement('td');
        oThucLanh.id = 'tong-lai-thuc-lanh';
        oThucLanh.className = 'ta-r mono';
        oThucLanh.style.display = 'none';
        footerTail.parentNode.insertBefore(oThucLanh, footerTail);
      }
    }
    if (oChenhLech) oChenhLech.style.display = laTietKiem ? 'none' : '';
    if (oDuTinh) oDuTinh.style.display = laTietKiem ? '' : 'none';
    if (oThucLanh) oThucLanh.style.display = laTietKiem ? '' : 'none';

    var ds = locVaSapXep();
    var tbody = $('#ledger-tbody');
    var soCotHienThi = laCoPhieu ? 12 : (state.cat ? 9 : 8);

    tbody.innerHTML = ds.length
      ? ds.map(dongHTML).join('')
      : '<tr><td colspan="' + soCotHienThi + '" class="empty"><b>Chưa có giao dịch nào</b>Bấm “Thêm giao dịch” hoặc đổi bộ lọc.</td></tr>';

    var tongTien = 0, tongLech = 0, tongDuTinh = 0, tongThucLanh = 0;
    ds.forEach(function (r) {
      tongTien += tienCoDau(r);
      tongLech += tongChenhLech(r);
      var duTinh = laiDuTinh(r);
      if (duTinh) tongDuTinh += duTinh;
      tongThucLanh += so(r.actual_interest) || 0;
    });

    $('#tong-so-tien').textContent = (tongTien >= 0 ? '+' : '−') + soGon(Math.abs(tongTien));
    $('#tong-chenh-lech').textContent = (tongLech >= 0 ? '+' : '−') + soGon(Math.abs(tongLech));
    $('#tong-chenh-lech').className = 'ta-r mono ' + (tongLech > 0 ? 'pos' : tongLech < 0 ? 'neg' : '');
    if (oDuTinh) oDuTinh.textContent = soGon(tongDuTinh);
    if (oThucLanh) oThucLanh.textContent = soGon(tongThucLanh);
    var soGiaoDichTheoKenh = state.cat
      ? state.records.filter(function (r) { return r.category === state.cat; }).length
      : state.records.length;
    $('#so-dong-hien-thi').textContent = ds.length + ' / ' + soGiaoDichTheoKenh + ' giao dịch';

    var vn = state.meta && state.meta.nguon_gia;
    var goiY = state.cat === 'Tiết kiệm' || !vn ? '' : vn.san_sang
      ? 'Nguồn giá: ' + vn.nguon + (vn.du_phong ? ' · dự phòng ' + vn.du_phong : '')
      : 'Chưa lấy được giá tự động — bấm vào ô giá để nhập tay.';
    if (state.cat === 'Cổ phiếu') {
      var dsPhiMua = [], dsPhiBan = [];
      ds.forEach(function (r) {
        if (r.category !== 'Cổ phiếu' || (r.action !== 'Mua' && r.action !== 'Bán')) return;
        var phiPct = phiPctCua(r);
        if (phiPct <= 0) return;
        var nhanPhi = dinhDangSo(phiPct, 2) + '%';
        var dsPhi = r.action === 'Mua' ? dsPhiMua : dsPhiBan;
        if (dsPhi.indexOf(nhanPhi) < 0) dsPhi.push(nhanPhi);
      });
      var phanPhi = [];
      if (dsPhiMua.length) phanPhi.push('Phí mua ' + dsPhiMua.join(' / '));
      if (dsPhiBan.length) phanPhi.push('Phí & thuế bán ' + dsPhiBan.join(' / '));
      if (phanPhi.length) goiY += (goiY ? ' · ' : '') + phanPhi.join(' · ');
      goiY += (goiY ? '\n' : '') +
        'Cách tính: Giá gốc = giá mua (Mua) / giá vốn (Bán) · ' +
        'Chênh lệch = Giá hiện tại − Giá gốc − (Tiền phí ÷ Khối lượng) · ' +
        '% chênh lệch = Chênh lệch ÷ Giá gốc × 100 · ' +
        'Tổng chênh lệch = (Giá hiện tại − Giá gốc) × Khối lượng − Tiền phí';
    }
    $('#goi-y-gia').textContent = goiY;

    // gắn sự kiện cho form sửa nội tuyến
    var scope = tbody.querySelector('[data-form="edit"]');
    if (scope) ganSuKienForm(scope);
    var scopeView = tbody.querySelector('[data-form="view"]');
    if (scopeView) {
      capNhatNhom(scopeView);
      sapXepTruongTheoKenh(scopeView);
      capNhatInHoaTaiSan(scopeView);
      if (window.SoDinhDang) window.SoDinhDang.ganTatCa(scopeView);
    }
    if (window.SoDinhDang) window.SoDinhDang.ganTatCa(tbody);
  }

  function renderTatCa() {
    var t = tinhToan();
    renderKPI();
    renderTienMat(t);
    renderSoLuong();
    renderPhanBo(t);
    renderBang();
  }

  /* ------------------------------ Nạp dữ liệu ------------------------------ */
  function nap() {
    return goiAPI(API.data).then(function (kq) {
      if (!kq.ok) throw new Error(kq.error || 'Không đọc được dữ liệu.');
      state.records = kq.records || [];
      state.prices = kq.prices || {};
      state.meta = kq.meta || { kenh: [], hanh_dong: {} };
      var kenhHien = $$('#rail-categories [data-cat]').map(function (x) { return x.dataset.cat; });
      if (kenhHien.length && state.meta.kenh) {
        state.meta.kenh = state.meta.kenh.filter(function (c) {
          return c === 'Tiền mặt' || kenhHien.indexOf(c) !== -1;
        });
      }

      napBocLocHanhDong();
      napBoLocNganHang();

      renderTatCa();
      baoNguonTienNapLai();
      baoChiTieuNapLai();
      if (state.cat === 'Cổ phiếu') return napGiaPhienTruoc();
    }).catch(function (e) {
      toast('<b>Không tải được dữ liệu.</b><br>' + esc(e.message), 'loi');
    });
  }

  /* -------------------------------- Hành vi -------------------------------- */
  function dangMoFormThem() {
    return !$('#inline-add-panel').hidden;
  }

  function nhacLuuTruocKhiDoi() {
    toast('Bạn đang thêm giao dịch. Hãy bấm <b>Lưu giao dịch</b> hoặc <b>Hủy bỏ</b> trước khi chuyển kênh.', 'canh-bao');
  }

  function moFormThem(preset) {
    var panel = $('#inline-add-panel');
    if (!panel.hidden) {
      toast('Bạn đang thêm giao dịch. Hãy bấm <b>Lưu giao dịch</b> hoặc <b>Hủy bỏ</b> trước khi tạo giao dịch mới.', 'canh-bao');
      return;
    }
    var macDinh = Object.assign({
      tx_date: homNayISO(), category: state.cat || 'Cổ phiếu', action: '', use_cash: false
    }, preset || {});
    if (!macDinh.action) macDinh.action = hanhDongCua(macDinh.category)[0] || '';

    $('#add-form').innerHTML = formHTML(macDinh, 'add');
    // Khóa loại đầu tư theo kênh đang chọn — chỉ đổi được bằng cách Hủy và chọn kênh khác.
    var chonLoai = $('#add-form [data-f="category"]');
    if (chonLoai) {
      chonLoai.disabled = true;
      chonLoai.title = 'Đang thêm theo kênh ' + macDinh.category + '. Hãy Lưu hoặc Hủy để đổi kênh.';
    }
    $('#add-panel-title').textContent = 'Thêm giao dịch';
    $('#add-hint').textContent = '';
    $('#add-hint').className = 'form-hint';
    // Mở form mới thì luôn trả nút Lưu về trạng thái bấm được.
    state.dangLuu = false;
    var nutLuu = $('#save-add-btn');
    if (nutLuu) nutLuu.disabled = false;
    panel.hidden = false;
    ganSuKienForm($('[data-form="add"]'));
    panel.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    var first = $('[data-form="add"] [data-f="asset"]');
    if (first) first.focus();
  }

  function dongFormThem() {
    $('#inline-add-panel').hidden = true;
    $('#add-form').innerHTML = '';
  }

  function luuThem() {
    if (state.dangLuu) return;           // chặn bấm 2 lần gây ghi trùng
    var scope = $('[data-form="add"]');
    if (!scope) return;

    var nutLuu = $('#save-add-btn');
    var hint = $('#add-hint');

    // Luôn mở lại nút sau mỗi lần lưu: trước đây nút bị khoá vĩnh viễn sau lần
    // lưu thành công nên các giao dịch sau bấm không có phản ứng gì.
    function moLaiNut() {
      state.dangLuu = false;
      if (nutLuu) nutLuu.disabled = false;
    }

    function baoLoi(chu) {
      moLaiNut();
      if (hint) {
        hint.textContent = chu;
        hint.className = 'form-hint form-hint--loi';
      }
      toast('<b>Không lưu được giao dịch.</b><br>' + esc(chu), 'loi');
    }

    var du;
    try {
      du = docForm(scope);
    } catch (e) {
      baoLoi((e && e.message) || 'Dữ liệu trong biểu mẫu không hợp lệ.');
      return;
    }
    try {
      kiemTraLuongBan(du);
    } catch (e) {
      baoLoi((e && e.message) || 'Số lượng bán không hợp lệ.');
      return;
    }

    state.dangLuu = true;
    if (nutLuu) nutLuu.disabled = true;
    if (hint) {
      hint.textContent = 'Đang lưu…';
      hint.className = 'form-hint';
    }

    goiAPI(API.records, { method: 'POST', body: JSON.stringify(du) }).then(function (kq) {
      if (!kq.ok) {
        baoLoi(kq.error || 'Không lưu được.');
        return;
      }
      moLaiNut();
      if (hint) {
        hint.textContent = '';
        hint.className = 'form-hint';
      }
      toast('Đã thêm giao dịch <b>' + esc(kq.record.asset) + '</b>.', 'ok');
      dongFormThem();
      nap();
    }).catch(function (e) {
      baoLoi((e && e.message) || 'Không kết nối được máy chủ.');
    });
  }

  function luuSua(id) {
    var scope = $('[data-form="edit"]');
    var du = docForm(scope);
    var hint = $('[data-hint-sua]', scope.closest('.edit-card'));
    try {
      kiemTraLuongBan(du, id);
    } catch (e) {
      if (hint) { hint.textContent = e.message; hint.className = 'form-hint form-hint--loi'; }
      toast('<b>Không lưu được giao dịch.</b><br>' + esc(e.message), 'loi');
      return;
    }
    if (hint) hint.textContent = 'Đang lưu…';

    goiAPI(API.records + '/' + encodeURIComponent(id), { method: 'PATCH', body: JSON.stringify(du) })
      .then(function (kq) {
        if (!kq.ok) {
          if (hint) { hint.textContent = kq.error || 'Không lưu được.'; hint.className = 'form-hint form-hint--loi'; }
          return;
        }
        toast('Đã cập nhật giao dịch.', 'ok');
        state.editingId = null;
        nap();
      })
      .catch(function (e) {
        if (hint) { hint.textContent = e.message; hint.className = 'form-hint form-hint--loi'; }
      });
  }

  function xacNhanXoa(id) {
    var r = state.records.filter(function (x) { return x.id === id; })[0];
    if (!r) return;
    state.xoaId = id;
    $('#delete-text').innerHTML = 'Sẽ xóa <b>' + esc(r.asset) + '</b> — ' + esc(r.action) +
      ' ngày ' + esc(ngayHien(r.tx_date)) + ', số tiền <b>' + tien(r.total_amount) + '</b>.';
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
      if (state.editingId === id) state.editingId = null;
      nap();
    });
  }

  function lamMoiGia() {
    var nut = $('#refresh-prices-btn');
    nut.disabled = true;
    nut.textContent = 'Đang lấy giá…';

    goiAPI(API.refresh, { method: 'POST', body: '{}' }).then(function (kq) {
      if (kq.prices) state.prices = kq.prices;
      state.previousPrices = kq.previous_prices || {};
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
      state.previousPrices = {};
      renderTatCa();
      toast(esc(e.message), 'loi');
    }).then(function () {
      nut.disabled = false;
      nut.textContent = 'Làm mới giá';
    });
  }

  function napGiaPhienTruoc() {
    return goiAPI(API.previousPrices, { cache: 'no-store' }).then(function (kq) {
      if (!kq.ok) throw new Error(kq.error || 'Không lấy được giá phiên trước.');
      state.previousPrices = kq.prices || {};
      renderBang();
      var maLoi = Object.keys(kq.lỗi || {});
      if (maLoi.length) {
        toast('Không lấy được giá phiên trước cho: ' + maLoi.join(', '), 'canh-bao');
      }
    }).catch(function (e) {
      state.previousPrices = {};
      renderBang();
      toast('<b>Không tải được giá hôm qua.</b><br>' + esc(e.message), 'loi');
    });
  }

  function suaGiaTaiCho(span) {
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

  /* ------------------------------ Gắn sự kiện ------------------------------ */
  function ganSuKien() {
    $('#hom-nay').textContent = ngayHien(homNayISO());

    var khungChiTieu = $('#chitieu-frame');
    if (khungChiTieu) khungChiTieu.addEventListener('load', dongBoGiaoDienIframe);
    var khungNguonTien = $('#nguon-tien-frame');
    if (khungNguonTien) khungNguonTien.addEventListener('load', dongBoGiaoDienIframe);
    if (window.MutationObserver) {
      new MutationObserver(dongBoGiaoDienIframe).observe(document.documentElement, {
        attributes: true, attributeFilter: ['data-theme']
      });
    }

    $('#toggle-add-btn').addEventListener('click', function () {
      if ($('#inline-add-panel').hidden) moFormThem();
      else dongFormThem();
    });
    var nutRutCoPhieu = $('#withdraw-stock-btn');
    if (nutRutCoPhieu) {
      nutRutCoPhieu.addEventListener('click', function () {
        moFormThem({ category: 'Cổ phiếu', action: 'Rút tiền' });
      });
    }
    $('#close-add-btn').addEventListener('click', dongFormThem);
    $('#cancel-add-btn').addEventListener('click', dongFormThem);
    $('#save-add-btn').addEventListener('click', luuThem);

    $$('[data-nap-tien]').forEach(function (b) {
      b.addEventListener('click', function () { moFormThem({ category: 'Tiền mặt', action: 'Nạp tiền' }); });
    });
    $$('[data-rut-tien]').forEach(function (b) {
      b.addEventListener('click', function () { moFormThem({ category: 'Tiền mặt', action: 'Rút tiền' }); });
    });

    // Rail: mở màn hình Chi tiêu ngay trong trang / lọc theo kênh
    $('#rail-categories').addEventListener('click', function (e) {
      var nutNguonTien = e.target.closest('[data-view="nguon-tien"]');
      if (nutNguonTien) {
        thoatBaoCaoNhung();
        moNguonTien();
        dongRail();
        return;
      }
      var nutChiTieu = e.target.closest('[data-view="chi-tieu"]');
      if (nutChiTieu) {
        thoatBaoCaoNhung();
        moChiTieu();
        dongRail();
        return;
      }

      var nut = e.target.closest('[data-cat]');
      if (!nut) return;
      var catMoi = nut.dataset.cat;
      var doiKen = catMoi !== state.cat;
      if (doiKen && dangMoFormThem()) { nhacLuuTruocKhiDoi(); return; }

      thoatBaoCaoNhung();
      veSoDauTu();
      datActiveDanhMuc(nut);
      dongRail();
      if (!doiKen) return;
      state.cat = catMoi;
      var tieuDeTrang = $('#ledger-page-title');
      if (tieuDeTrang) {
        tieuDeTrang.textContent = tieuDeTheoKen(catMoi);
      }
      if (catMoi === 'Tiết kiệm') {
        state.sort = 'savings-priority';
      } else if (catMoi === 'Cổ phiếu') {
        state.sort = 'date-desc';
      } else if (state.sort === 'savings-priority' || state.sort === 'insertion-asc') {
        state.sort = 'date-desc';
      }
      var boLocSapXep = $('#sort-select');
      if (boLocSapXep) boLocSapXep.value = state.sort;
      renderKPI();
      napBocLocHanhDong();
      renderBang();
      if (catMoi === 'Cổ phiếu') napGiaPhienTruoc();
    });

    // Bảng: sửa / xóa / nhập giá
    $('#ledger-tbody').addEventListener('click', function (e) {
      var moChiTiet = e.target.closest('[data-mo-chi-tiet]');
      if (moChiTiet) {
        state.expandedId = state.expandedId === moChiTiet.dataset.moChiTiet ? null : moChiTiet.dataset.moChiTiet;
        state.editingId = null;
        renderBang();
        return;
      }
      if (e.target.closest('[data-huy-chi-tiet]')) {
        state.expandedId = null;
        renderBang();
        return;
      }
      var sua = e.target.closest('[data-sua]');
      if (sua) {
        state.editingId = state.editingId === sua.dataset.sua ? null : sua.dataset.sua;
        state.expandedId = null;
        renderBang();
        return;
      }
      if (e.target.closest('[data-huy-sua]')) {
        state.editingId = null;
        renderBang();
        return;
      }
      var luu = e.target.closest('[data-luu-sua]');
      if (luu) { luuSua(state.editingId); return; }

      var xoa = e.target.closest('[data-xoa]');
      if (xoa) { xacNhanXoa(xoa.dataset.xoa); return; }

      var gia = e.target.closest('[data-gia]');
      if (gia) suaGiaTaiCho(gia);
    });

    $('#confirm-delete-btn').addEventListener('click', thucHienXoa);
    $('#cancel-delete-btn').addEventListener('click', dongXoa);
    $('#delete-modal').addEventListener('click', function (e) {
      if (e.target.id === 'delete-modal') dongXoa();
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && !$('#delete-modal').hidden) dongXoa();
    });

    // Bộ lọc
    var henTimer = null;
    $('#search-input').addEventListener('input', function (e) {
      clearTimeout(henTimer);
      var v = e.target.value;
      henTimer = setTimeout(function () { state.search = v; renderBang(); }, 120);
    });

    $('#action-filter').addEventListener('change', function (e) {
      state.action = e.target.value;
      renderBang();
    });

    var boLocTrangThai = $('#status-filter');
    if (boLocTrangThai) boLocTrangThai.addEventListener('change', function (e) {
      state.status = e.target.value;
      renderBang();
    });

    var boLocNganHang = $('#bank-filter');
    if (boLocNganHang) boLocNganHang.addEventListener('change', function (e) {
      state.bank = e.target.value;
      renderBang();
    });

    $('#sort-select').addEventListener('change', function (e) {
      state.sort = e.target.value;
      renderBang();
    });

    var tu = $('#inv-ledger-date-from');
    var den = $('#inv-ledger-date-to');
    if (typeof flatpickr === 'function') {
      flatpickr(tu, { dateFormat: 'Y/m/d', allowInput: true, disableMobile: true });
      flatpickr(den, { dateFormat: 'Y/m/d', allowInput: true, disableMobile: true });
    }
    tu.addEventListener('change', function () { state.from = tu.value; renderBang(); });
    den.addEventListener('change', function () { state.to = den.value; renderBang(); });
    $('#inv-ledger-date-clear').addEventListener('click', function () {
      tu.value = ''; den.value = ''; state.from = ''; state.to = '';
      renderBang();
    });

    $('#refresh-prices-btn').addEventListener('click', lamMoiGia);

    // Rail mobile
    $('#mobile-rail-toggle').addEventListener('click', function () {
      $('#category-rail').classList.add('is-open');
      $('#rail-overlay').classList.add('is-open');
    });
    $('#rail-close').addEventListener('click', dongRail);
    $('#rail-overlay').addEventListener('click', dongRail);

    // Không rời trang khi đang nhập dở giao dịch
    $$('.rail__link').forEach(function (a) {
      a.addEventListener('click', function (e) {
        if (!dangMoFormThem()) return;
        e.preventDefault();
        nhacLuuTruocKhiDoi();
      });
    });

    // Màn hình chưa xây dựng
    $$('[data-chua-xay]').forEach(function (a) {
      a.addEventListener('click', function (e) {
        e.preventDefault();
        toast('Màn hình <b>' + esc(a.dataset.chuaXay) + '</b> chưa được xây dựng.', 'canh-bao');
      });
    });
  }

  function dongRail() {
    $('#category-rail').classList.remove('is-open');
    $('#rail-overlay').classList.remove('is-open');
  }

  /* --------------------- Màn hình Chi tiêu trong trang --------------------- */
  function datActiveDanhMuc(nut) {
    $$('.rail__item', $('#rail-categories')).forEach(function (x) {
      x.classList.toggle('is-active', x === nut);
    });
    $$('.rail [data-report-view]').forEach(function (x) {
      x.classList.remove('is-active');
      x.removeAttribute('aria-current');
    });
  }

  function baoNguonTienNapLai() {
    var frame = $('#nguon-tien-frame');
    if (!frame || !frame.getAttribute('src')) return;
    try {
      if (frame.contentWindow) frame.contentWindow.postMessage({ type: 'refresh-source-money' }, '*');
    } catch (e) { /* bỏ qua */ }
  }

  function baoChiTieuNapLai() {
    var frame = $('#chitieu-frame');
    if (!frame || !frame.getAttribute('src')) return;
    try {
      if (frame.contentWindow) frame.contentWindow.postMessage({ type: 'refresh-expense' }, '*');
    } catch (e) { /* bỏ qua */ }
  }

  function dongBoGiaoDienIframe() {
    ['chitieu-frame', 'nguon-tien-frame'].forEach(function (id) {
      var frame = $('#' + id);
      if (!frame) return;
      var doc;
      try { doc = frame.contentDocument; } catch (e) { return; }
      if (!doc || !doc.documentElement) return;
      if (document.documentElement.getAttribute('data-theme') === 'dark') {
        doc.documentElement.setAttribute('data-theme', 'dark');
      } else {
        doc.documentElement.removeAttribute('data-theme');
      }
    });
  }

  function moNguonTien() {
    var khung = $('#nguon-tien-view');
    var main = $('#ledger-main');
    var frame = $('#nguon-tien-frame');
    var khungChiTieu = $('#chitieu-view');
    if (!khung || !main || !frame) return;
    if (dangMoFormThem()) { nhacLuuTruocKhiDoi(); return; }

    if (!frame.getAttribute('src')) frame.setAttribute('src', frame.dataset.src);
    else baoNguonTienNapLai();
    main.hidden = true;
    if (khungChiTieu) khungChiTieu.hidden = true;
    khung.hidden = false;
    datActiveDanhMuc($('[data-view="nguon-tien"]'));
    dongBoGiaoDienIframe();
    try { if (location.hash !== '#nguon-tien') location.hash = 'nguon-tien'; } catch (e) { /* bỏ qua */ }
  }

  function moChiTieu() {
    var khung = $('#chitieu-view');
    var main = $('#ledger-main');
    var frame = $('#chitieu-frame');
    var khungNguonTien = $('#nguon-tien-view');
    if (!khung || !main || !frame) return;
    if (dangMoFormThem()) { nhacLuuTruocKhiDoi(); return; }

    if (!frame.getAttribute('src')) frame.setAttribute('src', frame.dataset.src);
    else baoChiTieuNapLai();
    main.hidden = true;
    if (khungNguonTien) khungNguonTien.hidden = true;
    khung.hidden = false;
    datActiveDanhMuc($('[data-view="chi-tieu"]'));
    dongBoGiaoDienIframe();
    try { if (location.hash !== '#chi-tieu') location.hash = 'chi-tieu'; } catch (e) { /* bỏ qua */ }
  }

  function veSoDauTu() {
    var khungChiTieu = $('#chitieu-view');
    var khungNguonTien = $('#nguon-tien-view');
    var main = $('#ledger-main');
    if (!main) return;
    if (khungChiTieu) khungChiTieu.hidden = true;
    if (khungNguonTien) khungNguonTien.hidden = true;
    main.hidden = false;
    try { history.replaceState(null, '', location.pathname + location.search); } catch (e) { /* bỏ qua */ }
  }

  function thoatBaoCaoNhung() {
    var app = document.querySelector('.app');
    var body = app ? app.querySelector('.body') : null;
    var report = app ? app.querySelector('.report-inline-view') : null;
    if (report) report.remove();
    if (body) {
      body.hidden = false;
      body.style.display = '';
    }
  }

  /* --------------------------------- Chạy --------------------------------- */
  document.addEventListener('DOMContentLoaded', function () {
    buSungCotTrangThaiNeuThieu();
    ganSuKien();
    window.addEventListener('message', function (event) {
      if (!event.data || event.data.type !== 'source-money-changed') return;
      nap();
      baoNguonTienNapLai();
    });
    if (location.hash === '#nguon-tien') moNguonTien();
    else if (location.hash === '#chi-tieu') moChiTieu();
    window.addEventListener('hashchange', function () {
      if (location.hash === '#nguon-tien') moNguonTien();
      else if (location.hash === '#chi-tieu') moChiTieu();
      else veSoDauTu();
    });
    nap().then(function () {
      // Không tự mở form thêm giao dịch khi tài khoản chưa có dữ liệu:
      // form chỉ mở khi người dùng bấm nút "Thêm giao dịch" / "Rút tiền".
      // (Tự mở sẽ khoá điều hướng menu sang trang khác do cảnh báo đang thao tác.)
    });
  });
})();
