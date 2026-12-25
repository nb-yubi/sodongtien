# Đổi vị trí cột Tổng chênh lệch lên trước cột Giá hiện tại

- **Thời gian:** 2026-12-24 19:41
- **Loại:** Điều chỉnh UI
- **Tệp liên quan:** `templates/baocaoloilocophieu.html`, `static/pnl-report.js`, `docs/2.baocaoloilocophieu.md`
- **Trạng thái:** Hoàn tất

## Yêu cầu (nguyên văn)

> báo cáo/cổ phiếu bạn điều chỉnh vị trí cột TỔNG CHÊNH LỆCH để trước cột GIÁ HIỆN TẠI

## 1. Nội dung hiện tại (trước khi sửa)

Thứ tự 10 cột bảng Báo cáo lời lỗ cổ phiếu:
`Mã CP · Trạng thái · SL mua / bán · Giá vốn TB · Giá hiện tại · Giá bán / MT · Tổng chênh lệch · Phí & Thuế · Lời / Lỗ ròng · Hiệu suất`

`templates/baocaoloilocophieu.html` (trước):

```html
              <col style="width:108px">
              <col style="width:132px">
              <col style="width:108px">
              <col style="width:142px">
              <col style="width:100px">
```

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

Thứ tự 10 cột mới:
`Mã CP · Trạng thái · SL mua / bán · Giá vốn TB · Tổng chênh lệch · Giá hiện tại · Giá bán / MT · Phí & Thuế · Lời / Lỗ ròng · Hiệu suất`

`templates/baocaoloilocophieu.html` (sau):

```html
              <col style="width:108px">
              <col style="width:142px">
              <col style="width:132px">
              <col style="width:108px">
              <col style="width:100px">
```

```html
                <th class="ta-r">Giá vốn TB</th>
                <th class="ta-r">Tổng chênh lệch</th>
                <th class="ta-r">Giá hiện tại</th>
                <th class="ta-r">Giá bán / MT</th>
                <th class="ta-r">Phí &amp; Thuế</th>
```

```html
                <td colspan="4">Tổng chênh lệch các mã đang lọc</td>
                <td class="ta-r mono" id="report-total-spread">0 ₫</td>
                <td colspan="5"></td>
```

`static/pnl-report.js` (sau, thứ tự dựng ô trong `dongHTML`):

```javascript
    html += '<td class="ta-r cell-num ' + (chenh > 0 ? 'pos' : chenh < 0 ? 'neg' : 'muted') + '">' +
      (qtySpread ? dauTien(chenh) : '—') +
      '<span class="sub">' + (qtySpread
        ? phanTram(pct) + ' · ' + dauTien(moiCp) + '/CP'
        : 'không còn vị thế') + '</span></td>';

    html += '<td class="ta-r cell-num"><span class="price-cell" data-gia="' + esc(p.ticker) + '" title="Bấm để nhập giá thủ công">' +
      (giaHien ? soGon(giaHien) : '—') + '</span>' +
      (lechPct !== null
        ? '<span class="sub ' + (lechPct > 0 ? 'pos' : lechPct < 0 ? 'neg' : '') + '">' + phanTram(lechPct) + '</span>'
        : '') + '</td>';

    html += '<td class="ta-r cell-num">' + (p.refOrSellPrice ? soGon(p.refOrSellPrice) : '—') +
      '<span class="sub">' + (p.status === 'closed' ? 'Giá bán TB' : 'Giá mục tiêu') + '</span></td>';
```

`templates/baocaoloilocophieu.html` (sau): cache-bust `pnl-report.js?v=202612241941`.

`docs/2.baocaoloilocophieu.md` (sau): cập nhật thứ tự mục 5–7 (Tổng chênh lệch trước Giá hiện tại).

## 3. Thay đổi chi tiết

| Hạng mục | Trước | Sau |
|---|---|---|
| Cột đứng sau `Giá vốn TB` | `Giá hiện tại` | `Tổng chênh lệch` |
| Cột đứng sau `Tổng chênh lệch` | `Giá bán / MT` | `Giá hiện tại` |
| Dòng tổng `tfoot` | Nhãn colspan 6, số ở cột 7 | Nhãn colspan 4, số ở cột 5, đệm colspan 5 |
| Bề rộng cột | Giá hiện tại 132px, Tổng chênh lệch 142px | Tổng chênh lệch 142px, Giá hiện tại 132px (theo đúng cột) |
| Ô Giá hiện tại | Vẫn hiển thị `%` chênh lệch so với giá vốn TB bên dưới | Giữ nguyên |

## 4. Kiểm chứng

- `node --check static/pnl-report.js` không báo lỗi cú pháp.
- Tổng số cột `thead` = 10, `dongHTML` dựng 10 ô, tổng colspan ở `tfoot` = 4 + 1 + 5 = 10.

## 5. Ghi chú / việc còn lại

- Cần tải lại trang trên trình duyệt (Ctrl+F5) để kiểm tra trực quan.
