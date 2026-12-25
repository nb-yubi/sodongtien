# Sắp xếp cột bảng Cổ phiếu theo thứ tự mới, bỏ cột Lãi / Kỳ vọng

- **Thời gian:** 2026-12-24 11:08
- **Loại:** Điều chỉnh UI
- **Tệp liên quan:** `templates/sodautu.html`, `static/ledger.js`, `static/ledger.css`, `specs/spec-menu-co-phieu.md`
- **Trạng thái:** Hoàn tất

## Yêu cầu (nguyên văn)

> sắp xếp theo thứ tự như hình
> xóa cột gạch chéo
> cột số 2, tiêu đề sửa thành Mã CP

## 1. Nội dung hiện tại (trước khi sửa)

Thứ tự cột Cổ phiếu trước khi sửa:
`NGÀY · TÀI SẢN & CHI TIẾT · GIÁ HÔM QUA · GIÁ HIỆN TẠI · CHÊNH LỆCH · TỔNG TIỀN · TỔNG CHÊNH LỆCH · LÃI / KỲ VỌNG · THAO TÁC`

`templates/sodautu.html` (trước):

```html
<col id="ledger-status-col" style="width:104px; display:none">
<col id="ledger-previous-price-col" style="width:110px; display:none">
```

```html
<th>Tài sản &amp; chi tiết</th>
<th id="ledger-due-date-header" style="display:none">Ngày đáo hạn</th>
<th id="ledger-settlement-date-header" style="display:none">Ngày tất toán</th>
<th id="ledger-status-header" style="display:none">Trạng thái</th>
<th class="ta-r" id="ledger-previous-price-header" style="display:none">Giá hôm qua</th>
```

`static/ledger.js` (trước): hiển thị `Trạng thái` chỉ cho Tiết kiệm, hiển thị `Lãi / Kỳ vọng` cho mọi kênh trừ Tiết kiệm; dòng Mua/Bán hiển thị mô tả `Mua ... CP · giá ... · phí ...` trong ô Tài sản & chi tiết.

## 2. Nội dung sau khi sửa

Thứ tự cột Cổ phiếu sau khi sửa (theo ảnh):
`NGÀY · Mã CP · Trạng thái · Khối lượng · Giá · Phí · GIÁ HÔM QUA · GIÁ HIỆN TẠI · CHÊNH LỆCH · TỔNG TIỀN · TỔNG CHÊNH LỆCH · THAO TÁC`
(đã bỏ cột `LÃI / KỲ VỌNG`).

`templates/sodautu.html` (sau):

```html
<col id="ledger-status-col" style="width:104px; display:none">
<col id="ledger-quantity-col" style="width:86px; display:none">
<col id="ledger-price-col" style="width:76px; display:none">
<col id="ledger-fee-col" style="width:88px; display:none">
<col id="ledger-previous-price-col" style="width:110px; display:none">
```

```html
<th id="ledger-asset-header">Tài sản &amp; chi tiết</th>
<th id="ledger-due-date-header" style="display:none">Ngày đáo hạn</th>
<th id="ledger-settlement-date-header" style="display:none">Ngày tất toán</th>
<th id="ledger-status-header" style="display:none">Trạng thái</th>
<th class="ta-r" id="ledger-quantity-header" style="display:none">Khối lượng</th>
<th class="ta-r" id="ledger-price-header" style="display:none">Giá</th>
<th class="ta-r" id="ledger-fee-header" style="display:none">Phí</th>
<th class="ta-r" id="ledger-previous-price-header" style="display:none">Giá hôm qua</th>
```

`static/ledger.css` (thêm):

```css
/* Bảng Cổ phiếu có 12 cột: thu gọn padding/cột để vừa khung, không phải cuộn ngang. */
table.ledger.la-co-phieu { min-width: 1160px; }
table.ledger.la-co-phieu thead th,
table.ledger.la-co-phieu tbody td { padding-left: 8px; padding-right: 8px; }
table.ledger.la-co-phieu col:first-child { width: 84px !important; }
table.ledger.la-co-phieu #ledger-quantity-col { width: 84px !important; }
table.ledger.la-co-phieu #ledger-price-col { width: 70px !important; }
table.ledger.la-co-phieu #ledger-fee-col { width: 82px !important; }
table.ledger.la-co-phieu #ledger-status-col { width: 96px !important; }
table.ledger.la-co-phieu #ledger-previous-price-col { width: 90px !important; }
table.ledger.la-co-phieu #ledger-current-price-col { width: 92px !important; }
table.ledger.la-co-phieu #ledger-difference-col { width: 92px !important; }
table.ledger.la-co-phieu #ledger-amount-col { width: 102px !important; }
table.ledger.la-co-phieu #ledger-total-difference-col { width: 110px !important; }
table.ledger.la-co-phieu #ledger-actions-col { width: 104px !important; }
```

`static/ledger.js` (sau):

- `capNhatCotTietKiem()`:
  - `Trạng thái` hiển thị cho cả `Tiết kiệm` và `Cổ phiếu`.
  - Thêm hiển thị `Khối lượng`, `Giá`, `Phí` cho `Cổ phiếu`.
  - Ẩn `Lãi / Kỳ vọng` khi chọn `Cổ phiếu`.
  - Đổi tiêu đề ô tài sản thành `Mã CP` khi chọn `Cổ phiếu`.
- `dongHTML()`:
  - Với Cổ phiếu, bỏ dòng mô tả `Mua ... CP · giá ... · phí ...` trong ô Mã CP (thông tin đã chuyển ra 3 cột mới).
  - Thêm 4 ô: Trạng thái (pill), Khối lượng, Giá, Phí (kèm % phí bên dưới).
  - Không xuất ô `Lãi / Kỳ vọng`; colspan dòng chi tiết/sửa/rỗng cho Cổ phiếu là 12.
- `renderBang()`:
  - Chân bảng Cổ phiếu: ô `Tổng` gộp 9 cột, `Tổng tiền`, `Tổng chênh lệch`, ô cuối gộp 1 cột cho `Thao tác`.
  - Tính số lượng đang giữ theo mã để gán trạng thái `Đang giữ` / `Đã chốt` / `Đã rút`.

## 3. Thay đổi chi tiết

| Hạng mục | Trước | Sau |
|---|---|---|
| Cột số 2 | `Tài sản & chi tiết` | `Mã CP` (vẫn hiển thị mã + hành động) |
| Cột Trạng thái | Chỉ có ở Tiết kiệm | Có ở Cổ phiếu: Đang giữ / Đã chốt / Đã rút |
| Cột Khối lượng / Giá / Phí | Nằm trong dòng mô tả | 3 cột riêng, căn phải |
| Cột Lãi / Kỳ vọng | Hiển thị | Đã xóa khỏi bảng Cổ phiếu |
| Thứ tự cột | Ngày, Tài sản, Giá hôm qua, Giá hiện tại, Chênh lệch, Tổng tiền, Tổng chênh lệch, Lãi/Kỳ vọng, Thao tác | Ngày, Mã CP, Trạng thái, Khối lượng, Giá, Phí, Giá hôm qua, Giá hiện tại, Chênh lệch, Tổng tiền, Tổng chênh lệch, Thao tác |

## 4. Kiểm chứng

- `node --check static/ledger.js` không báo lỗi cú pháp.
- Các kênh Tiết kiệm / Chứng chỉ quỹ / Tự động sinh lời / Tiền mặt và chế độ Tất cả giữ nguyên cột hiển thị như trước; riêng chân bảng dùng colspan động theo kênh.
- Cache-bust `ledger.css` và `ledger.js` sang `?v=202612240900` trong `templates/sodautu.html`.

## 5. Ghi chú / việc còn lại

- Chưa mở trình duyệt chụp lại giao diện thật vì cần đăng nhập dữ liệu Supabase; cần người dùng tải lại trang để kiểm tra trực quan.
