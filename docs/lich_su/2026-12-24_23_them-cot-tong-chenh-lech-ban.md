# Thêm cột Tổng chênh lệch (BÁN) sau cột Giá bán / MT

- **Thời gian:** 2026-12-24 20:56
- **Loại:** Điều chỉnh UI / Bổ sung tính toán
- **Tệp liên quan:** `templates/baocaoloilocophieu.html`, `static/pnl-report.js`, `static/pnl-report.css`, `docs/2.baocaoloilocophieu.md`
- **Trạng thái:** Hoàn tất

## Yêu cầu (nguyên văn)

> thêm cột Tổng chênh lệch (BÁN) đế sau cột Giá bán / MT

## 1. Nội dung hiện tại (trước khi sửa)

Bảng Báo cáo lời lỗ cổ phiếu có 10 cột:
`Mã CP · Trạng thái · SL mua / bán · Giá vốn TB · Giá hiện tại · Tổng chênh lệch (MUA) · Giá bán / MT · Phí & Thuế · Lời / Lỗ ròng · Hiệu suất`

Chưa có cột tổng chênh lệch cho phần đã bán; `tinhMa` chỉ cộng chung `fees`, chưa tách phí lệnh Bán.

`templates/baocaoloilocophieu.html` (trước):

```html
              <col style="width:108px">
              <col style="width:100px">
              <col style="width:128px">
              <col style="width:88px">
```

```html
                <th class="ta-r">Giá bán / MT</th>
                <th class="ta-r">Phí &amp; Thuế</th>
```

```html
                <td colspan="5">Tổng chênh lệch các mã đang lọc</td>
                <td class="ta-r mono" id="report-total-spread">0 ₫</td>
                <td colspan="4"></td>
```

`static/pnl-report.js` (trước):

```javascript
    var buyQty = 0, sellQty = 0, buyCost = 0, fees = 0;
```

```javascript
      } else if (r.action === 'Bán') {
        txBan++;
        sellQty += qty;
        sellVal += qty * price;
```

```javascript
  function chenhLechTicker(p, giaHien, qty) {
    if (!qty) return 0;
    return (giaHien - p.avgBuyPrice) * qty - (p.fees || 0);
  }
```

`static/pnl-report.css` (trước):

```css
.pnl-table {
  min-width: 1130px;
  table-layout: fixed;
}
```

## 2. Nội dung sau khi sửa

Bảng có 11 cột, cột mới **Tổng chênh lệch (BÁN)** nằm ngay sau **Giá bán / MT**:
`Mã CP · Trạng thái · SL mua / bán · Giá vốn TB · Giá hiện tại · Tổng chênh lệch (MUA) · Giá bán / MT · Tổng chênh lệch (BÁN) · Phí & Thuế · Lời / Lỗ ròng · Hiệu suất`

Công thức cột mới: `(avgSellPrice - avgBuyPrice) * sellQty - sellFees`, trong đó `sellFees` là tổng phí các lệnh `Bán`; chỉ hiển thị khi `sellQty > 0 && avgSellPrice > 0`, ngược lại hiển thị `—`; bên dưới hiển thị chênh lệch mỗi CP `chenhBan / sellQty` dạng `… ₫/CP`; `tfoot` cộng tổng cột này cho các mã đang lọc (`#report-total-spread-sell`).

`templates/baocaoloilocophieu.html` (sau):

```html
              <col style="width:108px">
              <col style="width:142px">
              <col style="width:100px">
              <col style="width:128px">
              <col style="width:88px">
```

```html
                <th class="ta-r">Giá bán / MT</th>
                <th class="ta-r">Tổng chênh lệch (BÁN)</th>
                <th class="ta-r">Phí &amp; Thuế</th>
```

```html
                <td colspan="5">Tổng chênh lệch các mã đang lọc</td>
                <td class="ta-r mono" id="report-total-spread">0 ₫</td>
                <td></td>
                <td class="ta-r mono" id="report-total-spread-sell">0 ₫</td>
                <td colspan="3"></td>
```

Cache-bust: `pnl-report.css?v=202612242056` và `pnl-report.js?v=202612242056`.

`static/pnl-report.js` (sau):

```javascript
    var buyQty = 0, sellQty = 0, buyCost = 0, fees = 0, sellFees = 0;
```

```javascript
      } else if (r.action === 'Bán') {
        txBan++;
        sellQty += qty;
        sellVal += qty * price;
        sellFees += phi;
```

```javascript
      buyCost: buyCost,
      fees: fees,
      sellFees: sellFees,
      realized: realized,
```

```javascript
  function chenhLechBanTicker(p) {
    if (!(p.sellQty > 0) || !(p.avgSellPrice > 0)) return 0;
    return (p.avgSellPrice - p.avgBuyPrice) * p.sellQty - (p.sellFees || 0);
  }
```

```javascript
    var coBan = p.sellQty > 0 && p.avgSellPrice > 0;
    var chenhBan = coBan ? chenhLechBanTicker(p) : 0;
    var moiCpBan = coBan ? chenhBan / p.sellQty : 0;
```

```javascript
    html += '<td class="ta-r cell-num ' + (coBan ? (chenhBan > 0 ? 'pos' : chenhBan < 0 ? 'neg' : 'muted') : 'muted') + '">' +
      (coBan
        ? dauTien(chenhBan) + '<span class="sub">' + dauTien(moiCpBan) + '/CP</span>'
        : '—') + '</td>';
```

Dòng chi tiết mở rộng và dòng trống đổi `colspan` từ 10 thành 11; `renderTable` tính thêm `tongChenhBan` và cập nhật `#report-total-spread-sell` (cả trường hợp danh sách rỗng).

`static/pnl-report.css` (sau):

```css
.pnl-table {
  min-width: 1272px;
  table-layout: fixed;
}
```

`docs/2.baocaoloilocophieu.md` (sau): đổi thành bảng 11 cột, thêm mục 8 mô tả công thức `Tổng chênh lệch (BÁN)`, đánh lại số thứ tự các cột sau.

## 3. Thay đổi chi tiết

| Hạng mục | Trước | Sau |
|---|---|---|
| Số cột bảng | 10 | 11 |
| Cột sau `Giá bán / MT` | `Phí & Thuế` | `Tổng chênh lệch (BÁN)` |
| Phí lệnh Bán | Gộp chung `fees` | Tách riêng `sellFees` để tính cột BÁN |
| Dòng `tfoot` | Nhãn 5 + MUA + trống 4 | Nhãn 5 + MUA + trống 1 + BÁN + trống 3 |
| `colspan` dòng chi tiết / rỗng | 10 | 11 |
| Bề rộng tối thiểu bảng | 1130px | 1272px (cộng thêm cột 142px) |

## 4. Kiểm chứng

- `node --check static/pnl-report.js` không báo lỗi cú pháp.
- `thead` có 11 cột; `tfoot` có tổng `colspan` = 5 + 1 + 1 + 1 + 3 = 11.
- Với dữ liệu hiện tại, VAB là mã duy nhất có lệnh Bán (1.000 CP @ 9.000 ₫, phí 22.500 ₫, giá vốn TB 10.400 ₫): cột BÁN hiển thị `−1.422.500` và dòng phụ `−1.423 ₫/CP`; các mã chưa bán hiển thị `—`.

## 5. Ghi chú / việc còn lại

- Cần tải lại trang trên trình duyệt (Ctrl+F5) để kiểm tra trực quan (bảng rộng hơn nên có thể cuộn ngang trên màn hình hẹp).
