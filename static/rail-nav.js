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
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', ganSuKien);
  } else {
    ganSuKien();
  }
})();
