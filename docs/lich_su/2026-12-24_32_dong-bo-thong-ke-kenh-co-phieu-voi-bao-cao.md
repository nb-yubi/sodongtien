# Đồng bộ thống kê kênh Cổ phiếu với Báo cáo lời lỗ khi thiếu giá vốn lệnh bán

- **Thời gian:** 2026-12-24 21:41
- **Loại:** Sửa lỗi / Điều chỉnh logic
- **Tệp liên quan:** `static/ledger.js`, `templates/sodautu.html`, `specs/spec-menu-co-phieu.md`
- **Trạng thái:** Hoàn tất

## Yêu cầu (nguyên văn)

> sửa đổi luôn

(Đồng ý sửa `static/ledger.js` theo đề xuất tại `docs/lich_su/2026-12-24_31_kiem-tra-chenh-lech-thong-ke-kenh-co-phieu-va-bao-cao.md`.)

## 1. Nội dung hiện tại (trước khi sửa)

`static/ledger.js` — `thongKeCoPhieu()`: khi lệnh `Bán` thiếu `ref_price` thì `thieuGiaVon = true`, `laiLoDaChotValue = null`, `tongLaiLo = null`; không cộng tiền cổ tức/nhận lãi vào lãi đã chốt.

```js
  function thongKeCoPhieu() {
    var nhom = {};
    var laiLoDaChot = 0;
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
            if (soLuongDangGiu > 0) {
              vonDangGiu -= (vonDangGiu / soLuongDangGiu) * soLuongTru;
            }
            soLuongDangGiu -= soLuongTru;
          }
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
    var laiLoDaChotValue = thieuGiaVon ? null : Math.round(laiLoDaChot);
    return {
      vonDauTu: vonDauTu,
      giaTriThiTruong: giaTriThiTruong,
      laiLoChuaChot: laiLoChuaChot,
      phanTramChuaChot: laiLoChuaChot === null || vonDauTu <= 0
        ? null : (laiLoChuaChot / vonDauTu) * 100,
      laiLoDaChot: laiLoDaChotValue,
      tongLaiLo: laiLoChuaChot === null || laiLoDaChotValue === null
        ? null : laiLoChuaChot + laiLoDaChotValue
    };
  }
```

`templates/sodautu.html` (trước): `<script src="{{ url_for('static', filename='ledger.js') }}?v=202612241937"></script>`.

## 2. Nội dung sau khi sửa

`static/ledger.js` — `thongKeCoPhieu()` (sau): thêm `laiLoDaChotDuPhong` và `vonBan`; khi có lệnh bán thiếu `ref_price` thì dùng lãi/lỗ theo dòng tiền thực (`total_amount − vốn gốc còn lại gồm phí mua`); cộng tiền `Cổ tức`/`Nhận lãi` bằng tiền vào lãi đã chốt giống báo cáo; `Tổng lãi/lỗ` chỉ `null` khi thiếu giá thị trường.

```js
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
```

`templates/sodautu.html` (sau): `<script src="{{ url_for('static', filename='ledger.js') }}?v=202612242141"></script>`.

`specs/spec-menu-co-phieu.md`: cập nhật mục 4 và mục 8 của phần tầng thống kê theo phương án dự phòng dòng tiền thực (chỉ `—` khi thiếu giá hiện tại của mã đang giữ).

## 3. Kiểm chứng

- `node --check static/ledger.js` → OK; `node --check static/pnl-report.js` → OK.
- Chạy trực tiếp `thongKeCoPhieu()` + `renderKPI()` của `ledger.js` với 8 lệnh cổ phiếu và bảng giá hiện tại:
  - Tổng vốn đầu tư `321.797.213 ₫`
  - Giá trị thị trường `313.979.100 ₫`
  - Lãi/Lỗ chưa chốt `−7.818.113 ₫` (`-2,4%`)
  - Lãi/Lỗ đã chốt `+2.202.760 ₫`
  - Tổng lãi/lỗ `−5.615.353 ₫`
  - Tiền mặt `0 ₫`
- Trùng khớp hoàn toàn với 6 thẻ KPI của Báo cáo lời lỗ cổ phiếu.
