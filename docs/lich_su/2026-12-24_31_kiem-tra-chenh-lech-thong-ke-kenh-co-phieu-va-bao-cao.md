# Kiểm tra chênh lệch thống kê giữa Sổ Đầu Tư (kênh Cổ phiếu) và Báo cáo lời lỗ cổ phiếu

- **Thời gian:** 2026-12-24 21:39
- **Loại:** Kiểm tra
- **Tệp liên quan:** `static/ledger.js` (`thongKeCoPhieu`), `static/pnl-report.js` (`tinhMa`, `thongKeCoPhieu`)
- **Trạng thái:** Đã xác định nguyên nhân, chờ người dùng xác nhận hướng sửa

## Yêu cầu (nguyên văn)

> bạn xem sao 2 thống kê này khác nhau?

Kèm 2 ảnh:
- Ảnh 1 — **CỔ PHIẾU** (Sổ Đầu Tư): Tổng vốn đầu tư `321.797.213 ₫`, Giá trị thị trường `313.979.100 ₫`, Lãi/Lỗ chưa chốt `−7.818.113 ₫` (`-2,4%`), **Lãi/Lỗ đã chốt `—` (Thiếu giá vốn của lệnh bán)**, **Tổng lãi/lỗ `—` (Chưa đủ dữ liệu để tính tổng lãi/lỗ)**, Tiền mặt `0 ₫`.
- Ảnh 2 — **Báo cáo lời lỗ cổ phiếu**: cùng 4 thẻ đầu, nhưng **Lãi/Lỗ đã chốt `+2.202.760 ₫` (`Σ (tiền bán − giá vốn − phí)`)**, **Tổng lãi/lỗ `−5.615.353 ₫` (`Chưa chốt + Đã chốt`)**.

## 1. Trạng thái mã/code trước khi kiểm tra

`static/ledger.js` — `thongKeCoPhieu()` vẫn yêu cầu `ref_price` cho mọi lệnh `Bán`:

```js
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
```

```js
    var laiLoDaChotValue = thieuGiaVon ? null : Math.round(laiLoDaChot);
    return {
      ...
      laiLoDaChot: laiLoDaChotValue,
      tongLaiLo: laiLoChuaChot === null || laiLoDaChotValue === null
        ? null : laiLoChuaChot + laiLoDaChotValue
    };
```

`static/pnl-report.js` — `tinhMa()` (đã sửa ở lịch sử mục 30) khi có lệnh `Bán` thiếu `ref_price` (`thieuRefBan`) thì dùng `realizedFallback` tính theo dòng tiền thực `total_amount − vốn bình quân còn lại (gồm phí mua)`; `thongKeCoPhieu()` của báo cáo lấy `p.realized` này nên ra `+2.202.760 ₫` và tổng `−5.615.353 ₫`.

## 2. Nguyên nhân chênh lệch

- Dữ liệu DB hiện tại: 2 lệnh bán **TCB** và **VAB** đều có `ref_price = null`, nên kênh Cổ phiếu (`ledger.js`) phát hiện `thieuGiaVon = true` → `Lãi/Lỗ đã chốt = null` → hiển thị `—`; `Tổng lãi/lỗ = null` → `—`.
- Báo cáo lời lỗ (`pnl-report.js`) sau bản sửa 21:36 đã có phương án dự phòng khi thiếu `ref_price`: TCB `+4.602.948 ₫` và VAB `−2.400.188 ₫`, cộng lại `+2.202.760 ₫`; tổng với phần chưa chốt `−7.818.113 ₫` ra `−5.615.353 ₫`.
- 4 thẻ còn lại giống nhau vì cùng tính trên vốn/giá trị thị trường hiện tại giống công thức.

## 3. Đề xuất

Cập nhật `thongKeCoPhieu()` trong `static/ledger.js` (kênh Cổ phiếu) áp dụng cùng quy tắc dự phòng khi lệnh `Bán` thiếu `ref_price`: tính lãi/lỗ đã chốt theo dòng tiền thực (`total_amount − vốn gốc còn lại gồm phí mua`), để `Lãi/Lỗ đã chốt = +2.202.760 ₫` và `Tổng lãi/lỗ = −5.615.353 ₫` thống nhất với báo cáo. Chưa sửa mã nguồn; chờ người dùng xác nhận.
