/* Lịch vạn niên dùng chung: thay ô nhập năm của flatpickr bằng hộp chọn năm.
   Nạp ngay sau vendor/flatpickr.min.js để mọi lần gọi flatpickr(...) đều có hộp chọn năm. */
(function () {
  'use strict';

  if (typeof window.flatpickr !== 'function') return;

  var flatpickrGoc = window.flatpickr;
  var NAM_NHO_NHAT = 1970;

  function taoDanhSachNam(fp, namDangChon) {
    var namHienTai = new Date().getFullYear();
    var minNam = fp.config.minDate ? fp.config.minDate.getFullYear() : NAM_NHO_NHAT;
    var maxNam = fp.config.maxDate ? fp.config.maxDate.getFullYear() : namHienTai + 10;
    var nam = namDangChon || fp.currentYear || namHienTai;
    minNam = Math.min(minNam, nam, namHienTai);
    maxNam = Math.max(maxNam, nam, namHienTai);
    return { min: minNam, max: maxNam };
  }

  function laNamHopLe(fp, nam) {
    if (fp.config.minDate && nam < fp.config.minDate.getFullYear()) return false;
    if (fp.config.maxDate && nam > fp.config.maxDate.getFullYear()) return false;
    return true;
  }

  function dongBoNam(fp) {
    if (!fp || !fp.calendarContainer) return;
    var cacChon = fp.calendarContainer.querySelectorAll('select.flatpickr-year-select');
    for (var i = 0; i < cacChon.length; i++) {
      var chon = cacChon[i];
      var oNhap = chon._fpYearInput;
      var nam = oNhap ? parseInt(oNhap.value, 10) : NaN;
      if (isNaN(nam)) nam = fp.currentYear;
      if (nam && chon.value !== String(nam)) chon.value = String(nam);
    }
  }

  function taoMotChonNam(fp, oNhap) {
    var khung = oNhap.parentNode;
    if (!khung || khung.dataset.fpYearSelect === '1') return;
    var nha = khung.parentNode;
    if (!nha) return;

    var namDangChon = parseInt(oNhap.value, 10);
    if (isNaN(namDangChon)) namDangChon = fp.currentYear;
    var khoang = taoDanhSachNam(fp, namDangChon);

    var chon = document.createElement('select');
    chon.className = 'flatpickr-monthDropdown-months flatpickr-year-select';
    chon.setAttribute('aria-label', 'Chọn năm');
    chon.title = 'Chọn năm';
    for (var nam = khoang.max; nam >= khoang.min; nam--) {
      if (!laNamHopLe(fp, nam)) continue;
      var lua = document.createElement('option');
      lua.value = String(nam);
      lua.textContent = String(nam);
      lua.className = 'flatpickr-monthDropdown-month';
      if (nam === namDangChon) lua.selected = true;
      chon.appendChild(lua);
    }
    chon.value = String(namDangChon);

    chon._fpYearInput = oNhap;
    khung.style.display = 'none';
    khung.dataset.fpYearSelect = '1';
    nha.insertBefore(chon, khung.nextSibling);

    chon.addEventListener('change', function () {
      var namMoi = parseInt(chon.value, 10);
      if (!isNaN(namMoi) && laNamHopLe(fp, namMoi)) {
        fp.changeYear(namMoi);
        fp.redraw();
      }
      dongBoNam(fp);
    });

    // Không để phím mũi tên / Enter / Esc của hộp chọn bị lịch flatpickr xử lý.
    ['keydown', 'keyup', 'keypress'].forEach(function (loai) {
      chon.addEventListener(loai, function (e) { e.stopPropagation(); });
    });
  }

  function ganChonNam(fp) {
    if (!fp || !fp.calendarContainer) return;
    var cacO = fp.calendarContainer.querySelectorAll(
      '.flatpickr-current-month input.cur-year'
    );
    for (var i = 0; i < cacO.length; i++) {
      taoMotChonNam(fp, cacO[i]);
    }
    dongBoNam(fp);
  }

  function pluginChonNam(fp) {
    return {
      onReady: function () { ganChonNam(fp); dongBoNam(fp); },
      onOpen: function () { ganChonNam(fp); dongBoNam(fp); },
      onMonthChange: function () { dongBoNam(fp); },
      onYearChange: function () { dongBoNam(fp); },
      onValueUpdate: function () { dongBoNam(fp); }
    };
  }

  function flatpickrCoChonNam(dinhDanh, tuyChon) {
    var tuyChonMoi = {};
    if (tuyChon && typeof tuyChon === 'object') {
      for (var khoa in tuyChon) {
        if (Object.prototype.hasOwnProperty.call(tuyChon, khoa)) {
          tuyChonMoi[khoa] = tuyChon[khoa];
        }
      }
    }
    var dsPlugin = Array.isArray(tuyChonMoi.plugins)
      ? tuyChonMoi.plugins.slice()
      : (tuyChonMoi.plugins ? [tuyChonMoi.plugins] : []);
    if (dsPlugin.indexOf(pluginChonNam) < 0) dsPlugin.push(pluginChonNam);
    tuyChonMoi.plugins = dsPlugin;
    return flatpickrGoc(dinhDanh, tuyChonMoi);
  }

  Object.getOwnPropertyNames(flatpickrGoc).forEach(function (khoa) {
    if (khoa === 'prototype' || khoa === 'length' || khoa === 'name') return;
    try { flatpickrCoChonNam[khoa] = flatpickrGoc[khoa]; } catch (e) { /* bỏ qua */ }
  });
  window.flatpickr = flatpickrCoChonNam;
})();
