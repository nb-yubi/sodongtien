# Thêm % chênh lệch giá hiện tại so với giá vốn TB dưới cột Giá hiện tại

- **Thời gian:** 2026-12-24 19:26
- **Loại:** Điều chỉnh UI
- **Tệp liên quan:** `static/pnl-report.js`, `static/pnl-report.css`, `templates/baocaoloilocophieu.html`, `docs/2.baocaoloilocophieu.md`
- **Trạng thái:** Hoàn tất

## Yêu cầu (nguyên văn)

> dưới giá hiện tại bạn thêm % trên lệch giá giữa giá hiện tại và giá mú a tb, nếu giá giảm thì hiển thị màu đỏ,  nếu giá dương thì hiển thị màu xanh lá

## 1. Nội dung hiện tại (trước khi sửa)

Ở bảng **Báo cáo lời lỗ cổ phiếu**, cột `Giá hiện tại` chỉ hiển thị con số giá (hoặc `—`), không có dòng phụ bên dưới.

`static/pnl-report.js` (trước):

```javascript
  function dongHTML(p) {
    var cur = curPrice(p);
    var giaHien = cur !== null ? cur : p.avgBuyPrice;
    var qtySpread = p.status === 'open' ? p.holdingQty : p.sellQty;
```

```javascript
    html += '<td class="ta-r cell-num"><span class="price-cell" data-gia="' + esc(p.ticker) + '" title="Bấm để nhập giá thủ công">' +
      (giaHien ? soGon(giaHien) : '—') + '</span></td>';
```

`static/pnl-report.css` (trước):

```css
.cell-num .sub { display: block; font-size: 10px; color: var(--on-surface-variant); }
```

## 2. Nội dung sau khi sửa

Dưới mỗi giá hiện tại có thêm dòng `%` chênh lệch giữa giá hiện tại và `Giá vốn TB` (`avgBuyPrice`):
`(giá hiện tại − giá vốn TB) ÷ giá vốn TB × 100`, định dạng `+x,x%` / `-x,x%`.
Dương → xanh lá (`pos`), âm → đỏ (`neg`), bằng `0` → màu phụ mặc định; ẩn khi chưa có giá hiện tại.

`static/pnl-report.js` (sau):

```javascript
  function dongHTML(p) {
    var cur = curPrice(p);
    var giaHien = cur !== null ? cur : p.avgBuyPrice;
    var lechPct = cur !== null && p.avgBuyPrice > 0
      ? ((cur - p.avgBuyPrice) / p.avgBuyPrice) * 100
      : null;
    var qtySpread = p.status === 'open' ? p.holdingQty : p.sellQty;
```

```javascript
    html += '<td class="ta-r cell-num"><span class="price-cell" data-gia="' + esc(p.ticker) + '" title="Bấm để nhập giá thủ công">' +
      (giaHien ? soGon(giaHien) : '—') + '</span>' +
      (lechPct !== null
        ? '<span class="sub ' + (lechPct > 0 ? 'pos' : lechPct < 0 ? 'neg' : '') + '">' + phanTram(lechPct) + '</span>'
        : '') + '</td>';
```

`static/pnl-report.css` (sau):

```css
.cell-num .sub { display: block; font-size: 10px; color: var(--on-surface-variant); }
.cell-num .sub.pos { color: var(--success); }
.cell-num .sub.neg { color: var(--error); }
```

`templates/baocaoloilocophieu.html` (sau): cache-bust `pnl-report.css?v=202612241926` và `pnl-report.js?v=202612241926`.

`docs/2.baocaoloilocophieu.md` (sau): mục 5 cột `Giá hiện tại` bổ sung mô tả dòng `%` chênh lệch và màu hiển thị.

## 3. Thay đổi chi tiết

| Hạng mục | Trước | Sau |
|---|---|---|
| Dưới ô Giá hiện tại | Không có dòng phụ | `%` chênh lệch giá hiện tại so với giá vốn TB |
| Màu chênh lệch | — | Dương: xanh lá (`--success`); âm: đỏ (`--error`) |
| Khi chưa có giá hiện tại | — | Không hiển thị dòng `%` |
| Chỉnh sửa giá tại chỗ | Bấm vào số giá | Vẫn bấm vào số giá; dòng `%` nằm ngoài vùng bấm sửa giá |

Ví dụ với dữ liệu trong ảnh:
- VAB: giá vốn TB `10.400`, giá hiện tại `9.130` → `-12,2%` (đỏ).
- TCB: giá vốn TB `14.560`, giá hiện tại `18.800` → `+29,1%` (xanh lá).

## 4. Kiểm chứng

- `node --check static/pnl-report.js` không báo lỗi cú pháp.
- Quy tắc CSS `.cell-num .sub.pos` / `.cell-num .sub.neg` có độ ưu tiên cao hơn `.cell-num .sub` nên màu xanh/đỏ áp dụng đúng.
- `phanTram()` có sẵn tự thêm dấu `+`/`-` và định dạng 1 chữ số thập phân kiểu Việt Nam.

## 5. Ghi chú / việc còn lại

- Cần tải lại trang trên trình duyệt để kiểm tra trực quan.
