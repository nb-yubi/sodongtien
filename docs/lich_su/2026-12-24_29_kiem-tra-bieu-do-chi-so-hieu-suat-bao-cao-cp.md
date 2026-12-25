# Kiểm tra biểu đồ Lời/Lỗ và Chỉ số hiệu suất báo cáo lời lỗ CP

- **Thời gian:** 2026-12-24 21:30
- **Loại:** Kiểm tra
- **Tệp liên quan:** `static/pnl-report.js`, `docs/2.baocaoloilocophieu.md` (dữ liệu đối chiếu: `investment_transactions`, `stock_market_prices`)
- **Trạng thái:** Chờ người dùng quyết định hướng sửa

## Yêu cầu (nguyên văn)

> bạn kiểm tra lại thông tin này giúp tôi

Kèm ảnh chụp khu vực **Lời / Lỗ theo từng mã** (6 mã TCB, VAB, HCM, DPG, CTG, BSR đều `0 ₫`) và **Chỉ số hiệu suất** (Mã hiệu quả nhất `TCB 0 ₫`, Mã cần theo dõi / lỗ `TCB 0 ₫`, Tổng số giao dịch CP `8 (6 mua · 2 bán)`, Tỷ lệ mã thắng `0%`).

## 1. Dữ liệu thực tế trong DB

### Giao dịch cổ phiếu (8 lệnh — `ref_price = null` ở cả 8 lệnh)

| Ngày | Mã | Hành động | SL | Giá | Phí | Thành tiền | `ref_price` |
|---|---|---|---|---:|---:|---:|---|
| 2026-12-24 | TCB | Bán | 300 | 30.000 | 22.500 | 8.977.500 | null |
| 2026-12-24 | VAB | Bán | 1.669 | 9.000 | 37.552 | 14.983.448 | null |
| 2026-12-14 | VAB | Mua | 1.669 | 10.400 | 26.036 | 17.383.636 | null |
| 2026-12-14 | TCB | Mua | 300 | 14.560 | 6.552 | 4.374.552 | null |
| 2026-12-14 | HCM | Mua | 9.771 | 19.440 | 284.922 | 190.233.162 | null |
| 2026-12-14 | DPG | Mua | 2.000 | 36.700 | 110.100 | 73.510.100 | null |
| 2026-12-14 | CTG | Mua | 1.000 | 35.170 | 52.755 | 35.222.755 | null |
| 2026-12-14 | BSR | Mua | 900 | 25.330 | 34.196 | 22.831.196 | null |

### Giá hiện tại (`stock_market_prices`)

| Mã | Giá hiện tại |
|---|---:|
| BSR | 19.100 |
| CTG | 28.050 |
| DPG | 26.400 |
| HCM | 22.100 |
| TCB | 18.800 |
| VAB | 9.130 |

Tiền mặt kênh Cổ phiếu: `0 ₫`.

## 2. Kết quả đối chiếu logic hiện tại

Trong `static/pnl-report.js` (`tinhMa`):

- Kỳ vọng đang nắm giữ (`target`) chỉ cộng khi lệnh **Mua** có `ref_price > 0`.
- Lãi/Lỗ đã chốt (`realized`) chỉ cộng khi lệnh **Bán** có `ref_price > 0`.
- Lời/Lỗ ròng (`netPnl`) = `closed ? realized : realized + target`.

Vì cả 8 lệnh đều có `ref_price = null`:

| Mã | buyQty | sellQty | Trạng thái | `target` | `realized` | `netPnl` |
|---|---:|---:|---|---:|---:|---:|
| BSR | 900 | 0 | Đang giữ | 0 | 0 | **0** |
| CTG | 1.000 | 0 | Đang giữ | 0 | 0 | **0** |
| DPG | 2.000 | 0 | Đang giữ | 0 | 0 | **0** |
| HCM | 9.771 | 0 | Đang giữ | 0 | 0 | **0** |
| TCB | 300 | 300 | Đã chốt | 0 | 0 | **0** |
| VAB | 1.669 | 1.669 | Đã chốt | 0 | 0 | **0** |

Do đó:

- Biểu đồ `renderChart` dùng `netPnl` → cả 6 mã đều `0 ₫` (đúng với code hiện tại).
- `renderHighlights` chọn `best`/`worst` bằng `netPnl`; khi mọi mã bằng 0, `reduce` giữ phần tử đầu danh sách là **TCB** cho cả hai thẻ → trùng nhau.
- Tỷ lệ mã thắng = số mã `netPnl > 0` / tổng số mã = `0%`.
- Tổng số giao dịch `8 (6 mua · 2 bán)` đúng với DB.
- Cột `TỔNG C.LỆCH (MUA)`, `TỔNG C.LỆCH (BÁN)` trong bảng vẫn có số thật (tính theo giá hiện tại / giá bán bình quân), nên phần bảng và phần biểu đồ đang không khớp nhau; cột **Lời / Lỗ ròng** và **Hiệu suất** trong bảng cũng ra `0 ₫` / `0%`.

## 3. Số liệu thực tế nếu tính theo giá hiện tại và tiền bán (đối chiếu)

| Mã | SL đang giữ | Vốn còn giữ (gồm phí mua) | Giá hiện tại | Giá trị thị trường | Lãi/Lỗ chưa chốt |
|---|---:|---:|---:|---:|---:|
| BSR | 900 | 22.831.196 | 19.100 | 17.190.000 | −5.641.196 |
| CTG | 1.000 | 35.222.755 | 28.050 | 28.050.000 | −7.172.755 |
| DPG | 2.000 | 73.510.100 | 26.400 | 52.800.000 | −20.710.100 |
| HCM | 9.771 | 190.233.162 | 22.100 | 215.939.100 | +25.705.938 |
| **Tổng đang giữ** | | **321.797.213** | | **313.979.100** | **−7.818.113** |

| Mã đã bán hết | Tiền bán | Vốn gồm phí mua | Lãi/Lỗ đã chốt |
|---|---:|---:|---:|
| TCB | 8.977.500 | 4.374.552 | +4.602.948 |
| VAB | 14.983.448 | 17.383.636 | −2.400.188 |
| **Tổng đã chốt** | | | **+2.202.760** |

→ Tổng lãi/lỗ toàn danh mục: **−5.615.353 ₫** (chưa chốt −7.818.113 + đã chốt +2.202.760).

Nếu dùng công thức `(giá bán − giá vốn TB) × SL − phí bán` (chưa trừ phí mua): TCB `+4.609.500`, VAB `−2.374.152`, tổng `+2.235.348` (chênh `+32.588` do chưa trừ phí mua TCB 6.552 + VAB 26.036).

## 4. Kết luận & đề xuất

- **Thông tin trên ảnh đúng với code hiện tại** nhưng **chưa phản ánh lãi/lỗ thực tế**, vì toàn bộ lệnh đều thiếu `ref_price` (giá bán mục tiêu của lệnh Mua / giá vốn lúc Bán).
- Đề xuất sửa (chờ xác nhận):
  1. Ưu tiên `ref_price` nếu có (giữ công thức kỳ vọng như cũ).
  2. Nếu không có `ref_price`: mã đang giữ dùng `(giá hiện tại − giá vốn TB) × SL còn giữ − phí mua còn phân bổ`; mã đã bán dùng `tiền bán thực nhận − vốn gốc còn lại (gồm phí mua)`.
  3. Xử lý trường hợp mọi mã đều 0 để không chọn trùng một mã cho cả "hiệu quả nhất" và "cần theo dõi / lỗ".
- Chưa sửa mã nguồn; chờ người dùng xác nhận hướng sửa.
