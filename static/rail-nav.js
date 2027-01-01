/* ==========================================================================
   File: static/rail-nav.js
   Menu mẹ trong thanh điều hướng: bấm vào thì menu con sổ xuống tại chỗ
   (accordion), không mở sang bên cạnh và không mở nhiều menu cùng lúc.
   ========================================================================== */
(function () {
  'use strict';

  function moMenu(nut, mo) {
    nut.setAttribute('aria-expanded', mo ? 'true' : 'false');
    var khung = document.getElementById(nut.getAttribute('aria-controls'));
    if (khung) khung.classList.toggle('is-open', mo);
  }

  function ganSuKien() {
    var nutMe = Array.prototype.slice.call(document.querySelectorAll('[data-rail-parent]'));

    // Xác định "cùng cấp": cùng một khung menu con; nếu là mục gốc thì cùng một nhóm.
    function cungCap(a, b) {
      var khungA = a.parentElement.closest('[data-rail-children]');
      var khungB = b.parentElement.closest('[data-rail-children]');
      if (khungA || khungB) return khungA === khungB;
      return a.closest('.rail__group') === b.closest('.rail__group');
    }

    nutMe.forEach(function (nut) {
      nut.addEventListener('click', function () {
        var dangMo = nut.getAttribute('aria-expanded') === 'true';
        // Chỉ đóng các menu mẹ cùng cấp, không đóng menu cha.
        nutMe.forEach(function (khac) {
          if (khac !== nut && cungCap(khac, nut)) moMenu(khac, false);
        });
        moMenu(nut, !dangMo);
      });
    });

    // Menu đang chứa mục hiện tại thì luôn mở sẵn.
    nutMe.forEach(function (nut) {
      var khung = document.getElementById(nut.getAttribute('aria-controls'));
      if (khung && khung.querySelector('.is-active, [aria-current="page"]')) moMenu(nut, true);
    });

    // Mục con trong BÁO CÁO đổi nội dung tại chỗ, không điều hướng sang trang khác.
    var app = document.querySelector('.app');
    var body = app ? app.querySelector('.body') : null;
    if (!app || !body) return;

    function datFocusBaoCao(nut) {
      var rail = nut.closest('.rail') || document;
      var dsDangChon = rail.querySelectorAll('.is-active, [aria-current="page"]');
      Array.prototype.slice.call(dsDangChon).forEach(function (x) {
        if (x === nut || x.hasAttribute('data-flow-filter')) return;
        x.classList.remove('is-active');
        x.removeAttribute('aria-current');
      });
      nut.classList.add('is-active');
      nut.setAttribute('aria-current', 'page');
    }

    function hienKhung() {
      var cu = app.querySelector('.report-inline-view');
      if (cu) cu.remove();
      body.hidden = false;
      body.style.display = '';
    }

    var NHAN_BAO_CAO = {
      stock: 'Báo cáo cổ phiếu',
      cash: 'Quản lý dòng tiền',
      price: 'Bảng giá cổ phiếu',
      asset: 'Thống kê tài sản',
      phanquyen: 'Phân Quyền Hệ Thống'
    };

    // Dấu hiệu nhận biết đang đứng riêng tại đúng màn hình của từng mục.
    var TREN_TRANG = {
      stock: 'script[src*="pnl-report.js"]',
      cash: 'script[src*="cashflow.js"]',
      price: 'script[src*="bc_banggia.js"]',
      asset: 'script[src*="thongketaisan.js"]',
      phanquyen: 'script[src*="phanquyen.js"]'
    };

    function moBaoCaoTaiCho(loai, nut) {
      if (!NHAN_BAO_CAO[loai]) return;
      var nhan = NHAN_BAO_CAO[loai];
      var khung = app.querySelector('.report-inline-view');
      if (!khung) {
        khung = document.createElement('section');
        khung.className = 'report-inline-view';
        khung.setAttribute('aria-label', nhan);
        app.appendChild(khung);
      }
      var src = nut.getAttribute('href');
      if (src && src.indexOf('?') === -1) src += '?embed=1';
      else if (src) src += '&embed=1';
      var frame = khung.querySelector('iframe');
      if (!frame) {
        frame = document.createElement('iframe');
        frame.title = nhan;
        khung.appendChild(frame);
      }
      frame.src = src;
      body.hidden = true;
      body.style.display = 'none';
      datFocusBaoCao(nut);

      try { history.replaceState(null, '', location.pathname + location.search); } catch (e) { /* bỏ qua */ }
    }

    // Tự nhận diện liên kết Phân quyền trong thanh điều hướng (kể cả khi
    // template đang dùng bản cũ) để luôn mở tại chỗ, giữ nguyên thanh menu.
    document.querySelectorAll('.rail a[href]').forEach(function (nut) {
      if (nut.hasAttribute('data-report-view')) return;
      var href = nut.getAttribute('href') || '';
      if (/\/phan-quyen\/?(\?|#|$)/.test(href)) nut.setAttribute('data-report-view', 'phanquyen');
    });

    document.querySelectorAll('[data-report-view]').forEach(function (nut) {
      nut.addEventListener('click', function (e) {
        // Đang là mục chọn: nếu đang mở tại chỗ bằng iframe thì giữ nguyên khung,
        // không chuyển hẳn sang trang riêng làm mất thanh điều hướng.
        var loai = nut.getAttribute('data-report-view');
        var dauHieuTrang = TREN_TRANG[loai];
        if (nut.getAttribute('aria-current') === 'page') {
          if (app.querySelector('.report-inline-view') ||
            (dauHieuTrang && document.querySelector(dauHieuTrang))) e.preventDefault();
          return;
        }
        e.preventDefault();

        // Trong trang tương ứng, trở về nội dung gốc thay vì tạo iframe.
        var dangMo = document.body.classList.contains('page-embed');
        if (!dangMo) {
          var trenTrang = !!(dauHieuTrang && document.querySelector(dauHieuTrang));
          if (trenTrang) {
            hienKhung();
            datFocusBaoCao(nut);
            return;
          }
        }
        moBaoCaoTaiCho(loai, nut);
      });
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', ganSuKien);
  } else {
    ganSuKien();
  }
})();
