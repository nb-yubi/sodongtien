# Thêm cột Hành động, bỏ Trạng thái và chữ hành động ở Mã CP, chia đều cột

- **Thời gian:** 2026-12-24 11:13
- **Loại:** Điều chỉnh UI
- **Tệp liên quan:** `templates/sodautu.html`, `static/ledger.js`, `static/ledger.css`, `specs/spec-menu-co-phieu.md`
- **Trạng thái:** Hoàn tất

## Yêu cầu (nguyên văn)

> thêm cột hành động mua hoặc bán ( thêm màu nền)
> xóa chữ gạch chéo
> canh chỉnh các cột lại đều nhau

## 1. Nội dung hiện tại (trước khi sửa)

Cột Cổ phiếu trước khi sửa:
`NGÀY · Mã CP · Trạng thái · KHỐI LƯỢNG · GIÁ · PHÍ · GIÁ HÔM QUA · GIÁ HIỆN TẠI · CHÊNH LỆCH · TỔNG TIỀN · TỔNG CHÊNH LỆCH · THAO TÁC`
- Ô Mã CP hiển thị `VAB · Mua` (bị gạch bỏ phần `· Mua`).
- Cột Trạng thái bị gạch X toàn bộ.
- Bề rộng các cột đặt riêng từng cột nên không đều nhau.

`static/ledger.css` (trước):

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

`templates/sodautu.html` (trước):

```html
<col>
<col id="ledger-due-date-col" style="width:98px; display:none">
```

```html
<th id="ledger-asset-header">Tài sản &amp; chi tiết</th>
<th id="ledger-due-date-header" style="display:none">Ngày đáo hạn</th>
```

## 2. Nội dung sau khi sửa

Cột Cổ phiếu sau khi sửa:
`NGÀY · MÃ CP · HÀNH ĐỘNG · KHỐI LƯỢNG · GIÁ · PHÍ · GIÁ HÔM QUA · GIÁ HIỆN TẠI · CHÊNH LỆCH · TỔNG TIỀN · TỔNG CHÊNH LỆCH · THAO TÁC`
- Ô `Mã CP` chỉ còn mã (ví dụ `VAB`), bỏ `· Mua`.
- Bỏ cột `Trạng thái` khỏi bảng Cổ phiếu.
- Thêm cột `Hành động` với nhãn màu nền: `Mua` (xanh), `Bán` (đỏ), `Cổ tức` (vàng), `Rút tiền` (xám).
- Các cột chia đều bề rộng (`8.3333%` × 12 cột).

`templates/sodautu.html` (sau):

```html
<col>
<col id="ledger-action-type-col" style="width:96px; display:none">
<col id="ledger-due-date-col" style="width:98px; display:none">
```

```html
<th id="ledger-asset-header">Tài sản &amp; chi tiết</th>
<th class="ta-c" id="ledger-action-type-header" style="display:none">Hành động</th>
<th id="ledger-due-date-header" style="display:none">Ngày đáo hạn</th>
```

`static/ledger.css` (sau):

```css
/* Bảng Cổ phiếu có 12 cột: chia đều bề rộng, căn chỉnh đều nhau, không cuộn ngang. */
table.ledger.la-co-phieu { min-width: 1180px; table-layout: fixed; }
table.ledger.la-co-phieu thead th,
table.ledger.la-co-phieu tbody td { padding-left: 8px; padding-right: 8px; }
table.ledger.la-co-phieu colgroup col { width: 8.3333% !important; }
table.ledger.la-co-phieu tbody td.cell-action { text-align: center; vertical-align: middle; }
```

```css
table.ledger thead th.ta-c { text-align: center; }
```

`static/ledger.js` (sau):
- Bỏ hàm tính số lượng đang giữ theo mã và bỏ nhánh render `Trạng thái` cho Cổ phiếu.
- `Mã CP` trong menu Cổ phiếu chỉ render `r.asset`; các kênh khác giữ `asset · action` như cũ.
- Thêm ô `Hành động` dạng `<span class="pill ...">` cho Cổ phiếu.
- `capNhatCotTietKiem()` ẩn cột `Trạng thái` với Cổ phiếu, hiện cột `Hành động` với Cổ phiếu.

## 3. Thay đổi chi tiết

| Hạng mục | Trước | Sau |
|---|---|---|
| Cột sau Mã CP | Trạng thái | Hành động (có màu nền) |
| Ô Mã CP | `VAB · Mua` | `VAB` |
| Cột Trạng thái ở Cổ phiếu | Hiển thị | Đã xóa khỏi bảng Cổ phiếu |
| Bề rộng cột | Đặt riêng từng cột | Chia đều 12 cột, `table-layout: fixed` |
| Căn tiêu đề | `ta-c` chưa có rule | Căn giữa cho tiêu đề Hành động |

## 4. Kiểm chứng

- `node --check static/ledger.js` không báo lỗi cú pháp.
- Colspan dòng chi tiết/sửa/rỗng và chân bảng Cổ phiếu vẫn là 12 cột (Tổng gộp 9 cột + Tổng tiền + Tổng chênh lệch + Thao tác).
- Cache-bust `ledger.css` và `ledger.js` sang `?v=202612241130`.

## 5. Ghi chú / việc còn lại

- Cần tải lại trang trên trình duyệt để kiểm tra trực quan.
