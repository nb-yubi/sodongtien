# Sắp xếp lại cột Tổng chênh lệch đứng ngay sau cột Giá hiện tại

- **Thời gian:** 2026-12-24 19:45
- **Loại:** Điều chỉnh UI
- **Tệp liên quan:** `templates/baocaoloilocophieu.html`, `static/pnl-report.js`, `docs/2.baocaoloilocophieu.md`
- **Trạng thái:** Hoàn tất

## Yêu cầu (nguyên văn)

> sắp xếp như hình giúp tôi

(ảnh chụp bảng Báo cáo lời lỗ cổ phiếu có đánh số thứ tự cột: `1 Mã CP`, `2 Trạng thái`, `3 SL mua / bán`, `4 Giá vốn TB`, `5 Giá hiện tại`, `6 Tổng chênh lệch`, `7 Giá bán / MT`, `8 Phí & Thuế`, `9 Lời / Lỗ ròng`, `10 Hiệu suất`)

## 1. Nội dung hiện tại (trước khi sửa)

Thứ tự 10 cột đang là:
`Mã CP · Trạng thái · SL mua / bán · Giá vốn TB · Giá hiện tại · Giá bán / MT · Tổng chênh lệch · Phí & Thuế · Lời / Lỗ ròng · Hiệu suất`
(cột `Tổng chênh lệch` đứng sau `Giá bán / MT`).

`templates/baocaoloilocophieu.html` (trước):

```html
                <th class="ta-r">Giá vốn TB</th>
                <th class="ta-r">Giá hiện tại</th>
                <th class="ta-r">Giá bán / MT</th>
                <th class="ta-r">Tổng chênh lệch</th>
                <th class="ta-r">Phí &amp; Thuế</th>
```

```html
                <td colspan="6">Tổng chênh lệch các mã đang lọc</td>
                <td class="ta-r mono" id="report-total-spread">0 ₫</td>
                <td colspan="3"></td>
```

`static/pnl-report.js` (trước, thứ tự dựng ô trong `dongHTML`):

```javascript
    html += '<td class="ta-r cell-num"><span class="price-cell" data-gia="' + esc(p.ticker) + '" title="Bấm để nhập giá thủ công">' +
      (giaHien ? soGon(giaHien) : '—') + '</span>' +
      (lechPct !== null
        ? '<span class="sub ' + (lechPct > 0 ? 'pos' : lechPct < 0 ? 'neg' : '') + '">' + phanTram(lechPct) + '</span>'
        : '') + '</td>';

    html += '<td class="ta-r cell-num">' + (p.refOrSellPrice ? soGon(p.refOrSellPrice) : '—') +
      '<span class="sub">' + (p.status === 'closed' ? 'Giá bán TB' : 'Giá mục tiêu') + '</span></td>';

    html += '<td class="ta-r cell-num ' + (chenh > 0 ? 'pos' : chenh < 0 ? 'neg' : 'muted') + '">' +
      (qtySpread ? dauTien(chenh) : '—') +
      '<span class="sub">' + (qtySpread
        ? phanTram(pct) + ' · ' + dauTien(moiCp) + '/CP'
        : 'không còn vị thế') + '</span></td>';
```

## 2. Nội dung sau khi sửa

Thứ tự 10 cột theo đúng số thứ tự trong ảnh:
`1 Mã CP · 2 Trạng thái · 3 SL mua / bán · 4 Giá vốn TB · 5 Giá hiện tại · 6 Tổng chênh lệch · 7 Giá bán / MT · 8 Phí & Thuế · 9 Lời / Lỗ ròng · 10 Hiệu suất`

`templates/baocaoloilocophieu.html` (sau):

```html
                <th class="ta-r">Giá vốn TB</th>
                <th class="ta-r">Giá hiện tại</th>
                <th class="ta-r">Tổng chênh lệch</th>
                <th class="ta-r">Giá bán / MT</th>
                <th class="ta-r">Phí &amp; Thuế</th>
```

```html
                <td colspan="5">Tổng chênh lệch các mã đang lọc</td>
                <td class="ta-r mono" id="report-total-spread">0 ₫</td>
                <td colspan="4"></td>
```

`static/pnl-report.js` (sau, thứ tự dựng ô trong `dongHTML`):

```javascript
    html += '<td class="ta-r cell-num"><span class="price-cell" data-gia="' + esc(p.ticker) + '" title="Bấm để nhập giá thủ công">' +
      (giaHien ? soGon(giaHien) : '—') + '</span>' +
      (lechPct !== null
        ? '<span class="sub ' + (lechPct > 0 ? 'pos' : lechPct < 0 ? 'neg' : '') + '">' + phanTram(lechPct) + '</span>'
        : '') + '</td>';

    html += '<td class="ta-r cell-num ' + (chenh > 0 ? 'pos' : chenh < 0 ? 'neg' : 'muted') + '">' +
      (qtySpread ? dauTien(chenh) : '—') +
      '<span class="sub">' + (qtySpread
        ? phanTram(pct) + ' · ' + dauTien(moiCp) + '/CP'
        : 'không còn vị thế') + '</span></td>';

    html += '<td class="ta-r cell-num">' + (p.refOrSellPrice ? soGon(p.refOrSellPrice) : '—') +
      '<span class="sub">' + (p.status === 'closed' ? 'Giá bán TB' : 'Giá mục tiêu') + '</span></td>';
```

`templates/baocaoloilocophieu.html` (sau): cache-bust `pnl-report.js?v=202612241945`; bề rộng cột Giá hiện tại 132px, Tổng chênh lệch 142px, Giá bán / MT 108px.

`docs/2.baocaoloilocophieu.md` (sau): cập nhật thứ tự mục 5–7 (Giá hiện tại, Tổng chênh lệch, Giá bán / MT).

## 3. Thay đổi chi tiết

| Hạng mục | Trước | Sau |
|---|---|---|
| Cột 6 | Giá bán / MT | Tổng chênh lệch |
| Cột 7 | Tổng chênh lệch | Giá bán / MT |
| Dòng tổng `tfoot` | Nhãn colspan 6, số ở cột 7, đệm colspan 3 | Nhãn colspan 5, số ở cột 6, đệm colspan 4 |
| Bề rộng cột 6–7 | 108px / 142px | 142px / 108px |

## 4. Kiểm chứng

- `node --check static/pnl-report.js` không báo lỗi cú pháp.
- Tổng số cột `thead` = 10, `dongHTML` dựng 10 ô, tổng colspan ở `tfoot` = 5 + 1 + 4 = 10.

## 5. Ghi chú / việc còn lại

- Cần tải lại trang trên trình duyệt (Ctrl+F5) để kiểm tra trực quan.
