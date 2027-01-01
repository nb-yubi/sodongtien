# Cho phép chọn năm trong tất cả lịch vạn niên

- **Thời gian:** 2027-01-01 11:04
- **Loại:** Điều chỉnh UI
- **Tệp liên quan:** `static/date-picker.js` (mới), `templates/quanlychitieu.html`, `templates/quanlydongtien.html`, `templates/sodautu.html`, `templates/baocaoloilocophieu.html`, `docs/quanhe__menu_table_file.md`, `specs/spec-menu-chi-tieu.md`, `specs/spec-menu-nguon-tien.md`, `specs/spec-menu-co-phieu.md`, `docs/3.quanlychitieu.md`
- **Trạng thái:** Hoàn tất

## Yêu cầu (nguyên văn)

> taát cả lịch vạn niên bạn cho điều chỉnh cho có thể chọn năm

## 1. Nội dung hiện tại (trước khi sửa)

Các trang chỉ nạp flatpickr (ô năm là ô nhập số, không có hộp chọn năm):

```html
<!-- templates/quanlychitieu.html -->
<script src="{{ url_for('static', filename='vendor/flatpickr.min.js') }}"></script>
<script src="{{ url_for('static', filename='number-input.js') }}"></script>
<script src="{{ url_for('static', filename='expense.js') }}?v=202701011047"></script>
```

```html
<!-- templates/quanlydongtien.html -->
<script src="{{ url_for('static', filename='vendor/flatpickr.min.js') }}"></script>
<script src="{{ url_for('static', filename='number-input.js') }}"></script>
<script src="{{ url_for('static', filename='cashflow.js') }}?v=202701010930"></script>
```

```html
<!-- templates/sodautu.html -->
<script src="{{ url_for('static', filename='vendor/flatpickr.min.js') }}"></script>
<script src="{{ url_for('static', filename='number-input.js') }}"></script>
<script src="{{ url_for('static', filename='ledger.js') }}?v=202612281200"></script>
```

```html
<!-- templates/baocaoloilocophieu.html -->
<script src="{{ url_for('static', filename='vendor/flatpickr.min.js') }}"></script>
<script src="{{ url_for('static', filename='number-input.js') }}"></script>
<script src="{{ url_for('static', filename='pnl-report.js') }}?v=202612281330"></script>
```

Các lời gọi khởi tạo lịch hiện tại (giữ nguyên, không sửa):

```javascript
// static/expense.js
fpNgay = flatpickr($('#ef-date'), { dateFormat: 'Y/m/d', allowInput: true, disableMobile: true });
flatpickr(tu, { dateFormat: 'Y/m/d', allowInput: true, disableMobile: true });
flatpickr(den, { dateFormat: 'Y/m/d', allowInput: true, disableMobile: true });
```

```javascript
// static/cashflow.js
if (window.flatpickr) flatpickr(form.querySelector('[data-edit="tx_date"]'), { dateFormat: 'Y/m/d', allowInput: true, disableMobile: true });
flatpickr(ngay, { dateFormat: 'Y/m/d', defaultDate: homNayISO(), allowInput: true, disableMobile: true });
flatpickr(tu, { dateFormat: 'Y/m/d', allowInput: true, disableMobile: true });
flatpickr(den, { dateFormat: 'Y/m/d', allowInput: true, disableMobile: true });
```

```javascript
// static/ledger.js
flatpickr(inp, { dateFormat: 'Y/m/d', allowInput: true, disableMobile: true });
flatpickr(tu, { dateFormat: 'Y/m/d', allowInput: true, disableMobile: true });
flatpickr(den, { dateFormat: 'Y/m/d', allowInput: true, disableMobile: true });
```

```javascript
// static/pnl-report.js
flatpickr(tu, { dateFormat: 'Y/m/d', allowInput: true, disableMobile: true });
flatpickr(den, { dateFormat: 'Y/m/d', allowInput: true, disableMobile: true });
```

## 2. Nội dung sau khi sửa

### Thêm `static/date-picker.js`

Nạp ngay sau `vendor/flatpickr.min.js`; file bọc `window.flatpickr`, tự gắn plugin `pluginChonNam` cho mọi lần khởi tạo nên mọi lịch vạn niên trong ứng dụng đều có hộp chọn năm. Hộp chọn năm dùng lại lớp giao diện của flatpickr (`flatpickr-monthDropdown-months`) để đồng bộ sáng/tối; danh sách năm từ `1970` đến `năm hiện tại + 10` (mới nhất trước), tôn trọng `minDate`/`maxDate` nếu lịch có cấu hình. Khi đổi năm, lịch gọi `changeYear()` + `redraw()` để cập nhật lưới ngày; phím mũi tên/Enter/Esc trong hộp chọn năm không bị flatpickr bắt sự kiện.

```javascript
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
```

### Thêm script vào 4 template

```html
<!-- templates/quanlychitieu.html -->
<script src="{{ url_for('static', filename='vendor/flatpickr.min.js') }}"></script>
<script src="{{ url_for('static', filename='date-picker.js') }}?v=202701011105"></script>
<script src="{{ url_for('static', filename='number-input.js') }}"></script>
<script src="{{ url_for('static', filename='expense.js') }}?v=202701011047"></script>
```

```html
<!-- templates/quanlydongtien.html -->
<script src="{{ url_for('static', filename='vendor/flatpickr.min.js') }}"></script>
<script src="{{ url_for('static', filename='date-picker.js') }}?v=202701011105"></script>
<script src="{{ url_for('static', filename='number-input.js') }}"></script>
<script src="{{ url_for('static', filename='cashflow.js') }}?v=202701010930"></script>
```

```html
<!-- templates/sodautu.html -->
<script src="{{ url_for('static', filename='vendor/flatpickr.min.js') }}"></script>
<script src="{{ url_for('static', filename='date-picker.js') }}?v=202701011105"></script>
<script src="{{ url_for('static', filename='number-input.js') }}"></script>
<script src="{{ url_for('static', filename='ledger.js') }}?v=202612281200"></script>
```

```html
<!-- templates/baocaoloilocophieu.html -->
<script src="{{ url_for('static', filename='vendor/flatpickr.min.js') }}"></script>
<script src="{{ url_for('static', filename='date-picker.js') }}?v=202701011105"></script>
<script src="{{ url_for('static', filename='number-input.js') }}"></script>
<script src="{{ url_for('static', filename='pnl-report.js') }}?v=202612281330"></script>
```

## 3. Thay đổi chi tiết

| Hạng mục | Trước | Sau |
|---|---|---|
| Chọn năm trong lịch | Chỉ có ô nhập số năm của flatpickr | Hộp chọn năm (1970 → năm hiện tại + 10, mới nhất trước), tôn trọng `minDate`/`maxDate` |
| Phạm vi áp dụng | — | Tất cả lịch vạn niên: Chi tiêu (ngày giao dịch, khoảng ngày), Nguồn tiền (form thêm/sửa, khoảng ngày), Sổ đầu tư (ngày giao dịch, ngày đáo hạn, ngày tất toán, khoảng ngày), Báo cáo lời lỗ CP (khoảng ngày) |
| Cơ chế | Không có | File dùng chung `static/date-picker.js` bọc `window.flatpickr` và tự thêm plugin chọn năm; không phải sửa từng lời gọi `flatpickr(...)` |
| Giao diện hộp chọn năm | — | Dùng lại lớp `flatpickr-monthDropdown-months` của flatpickr nên khớp giao diện Sáng/Tối |
| Tài liệu | Chỉ ghi flatpickr | Cập nhật `docs/quanhe__menu_table_file.md`, `specs/spec-menu-chi-tieu.md`, `specs/spec-menu-nguon-tien.md`, `specs/spec-menu-co-phieu.md`, `docs/3.quanlychitieu.md` |

## 4. Kiểm chứng

- Kiểm tra cú pháp: `node --check static/date-picker.js` (và `expense.js`, `cashflow.js`, `ledger.js`, `pnl-report.js`) — hợp lệ.
- Chạy trang thử với flatpickr + `date-picker.js` trong trình duyệt headless:
  - Mở lịch: có `select.flatpickr-year-select` với 68 lựa chọn (2037 → 1970), giá trị mặc định `2027`, ô nhập năm cũ bị ẩn.
  - Chọn năm `2025`: lưới ngày cập nhật tháng 1/2025 (31 ngày), ô `cur-year` đồng bộ `2025`.
  - Chọn ngày 15 → ô ngày nhận `2025/01/15`; mở lại lịch vẫn hiển thị năm `2025`.
- Chụp ảnh giao diện lịch: hộp chọn năm hiển thị cạnh hộp chọn tháng, không bị chồng lấn.

## 5. Ghi chú / việc còn lại

- Không sửa các file JS nghiệp vụ nên không cần tăng cache JS cũ; chỉ thêm thẻ script `date-picker.js` vào 4 template.
- Trang Thống kê tài sản còn liên kết CSS flatpickr nhưng không có ô ngày/lịch nên không cần nạp thêm JS.
