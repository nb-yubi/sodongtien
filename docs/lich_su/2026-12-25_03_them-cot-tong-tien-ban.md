# Thêm cột TỔNG TIỀN BÁN sau cột Giá bán / MT

- **Thời gian:** 2026-12-25 08:58
- **Loại:** Điều chỉnh UI
- **Tệp liên quan:** `templates/baocaoloilocophieu.html`, `static/pnl-report.js`, `static/pnl-report.css`, `docs/2.baocaoloilocophieu.md`
- **Trạng thái:** Hoàn tất

## Yêu cầu (nguyên văn)

> thêm cột tổng tiền bán sau cột giá bán/mt

## 1. Nội dung hiện tại (trước khi sửa)

Bảng có 12 cột: `Mã CP · Trạng thái · SL mua / bán · Giá vốn TB · Giá hiện tại · TỔNG TIỀN MUA · TỔNG C.LỆCH (MUA) · Giá bán / MT · TỔNG C.LỆCH (BÁN) · Phí & Thuế · Lời / Lỗ ròng · Hiệu suất`.

`templates/baocaoloilocophieu.html` (trước):

```html
            <colgroup>
              <col style="width:8%">
              <col style="width:8.2%">
              <col style="width:10.2%">
              <col style="width:7.6%">
              <col style="width:8%">
              <col style="width:8.6%">
              <col style="width:8.6%">
              <col style="width:8.4%">
              <col style="width:8.8%">
              <col style="width:7.2%">
              <col style="width:9.6%">
              <col style="width:6.8%">
            </colgroup>
            <thead>
              <tr>
                <th>Mã CP</th>
                <th>Trạng thái</th>
                <th class="ta-r">SL mua / bán</th>
                <th class="ta-r">Giá vốn TB</th>
                <th class="ta-r">Giá hiện tại</th>
                <th class="ta-r">TỔNG TIỀN MUA</th>
                <th class="ta-r">TỔNG C.LỆCH<br>(MUA)</th>
                <th class="ta-r">Giá bán / MT</th>
                <th class="ta-r">TỔNG C.LỆCH<br>(BÁN)</th>
```

```html
              <tr class="total-row">
                <td colspan="6">Tổng chênh lệch các mã đang lọc</td>
                <td class="ta-r mono" id="report-total-spread">0 ₫</td>
                <td></td>
                <td class="ta-r mono" id="report-total-spread-sell">0 ₫</td>
                <td colspan="3"></td>
              </tr>
```

`static/pnl-report.js` (trước):

```javascript
    var buyQty = 0, sellQty = 0, buyCost = 0, fees = 0, sellFees = 0;
```

```javascript
        sellQty += qty;
        sellVal += qty * price;
        sellFees += phi;
```

```javascript
      holdingCost: holdingCost,
      buyCost: buyCost,
      fees: fees,
```

```javascript
    html += '<td class="ta-r cell-num">' + (p.refOrSellPrice ? soGon(p.refOrSellPrice) : '—') +
      '<span class="sub">' + (p.avgSellPrice > 0 ? 'Giá bán TB' : 'Giá mục tiêu') + '</span></td>';

    html += '<td class="ta-r cell-num ' + (coBan
```

```javascript
      html += '<tr class="detail-row"><td colspan="12">' + chiTietHTML(p) + '</td></tr>';
```

`static/pnl-report.css` (trước): `.pnl-table` `min-width: 1000px`.

## 2. Nội dung sau khi sửa

Thêm cột thứ 9 **TỔNG TIỀN BÁN** ngay sau cột `Giá bán / MT`, giá trị lấy từ `p.sellCost` (tổng `total_amount` các lệnh `Bán`, tức tiền thu về sau phí/thuế bán), định dạng `soGon`, hiển thị `—` khi bằng 0. Bảng còn 13 cột; `tfoot` thêm một ô trống cho cột mới; dòng chi tiết mở rộng `colspan="13"`; bề rộng 13 cột dùng `%` tổng 100%, `min-width` nâng lên `1080px`.

`templates/baocaoloilocophieu.html` (sau):

```html
            <colgroup>
              <col style="width:7.2%">
              <col style="width:7.4%">
              <col style="width:9.2%">
              <col style="width:7%">
              <col style="width:7.4%">
              <col style="width:8%">
              <col style="width:8%">
              <col style="width:7.4%">
              <col style="width:8.2%">
              <col style="width:8.2%">
              <col style="width:6.8%">
              <col style="width:8.6%">
              <col style="width:6.6%">
            </colgroup>
            <thead>
              <tr>
                <th>Mã CP</th>
                <th>Trạng thái</th>
                <th class="ta-r">SL mua / bán</th>
                <th class="ta-r">Giá vốn TB</th>
                <th class="ta-r">Giá hiện tại</th>
                <th class="ta-r">TỔNG TIỀN MUA</th>
                <th class="ta-r">TỔNG C.LỆCH<br>(MUA)</th>
                <th class="ta-r">Giá bán / MT</th>
                <th class="ta-r">TỔNG TIỀN BÁN</th>
                <th class="ta-r">TỔNG C.LỆCH<br>(BÁN)</th>
```

```html
              <tr class="total-row">
                <td colspan="6">Tổng chênh lệch các mã đang lọc</td>
                <td class="ta-r mono" id="report-total-spread">0 ₫</td>
                <td></td>
                <td></td>
                <td class="ta-r mono" id="report-total-spread-sell">0 ₫</td>
                <td colspan="3"></td>
              </tr>
```

`static/pnl-report.js` (sau):

```javascript
    var buyQty = 0, sellQty = 0, buyCost = 0, sellCost = 0, fees = 0, sellFees = 0;
```

```javascript
        sellQty += qty;
        sellVal += qty * price;
        sellCost += so(r.total_amount);
        sellFees += phi;
```

```javascript
      holdingCost: holdingCost,
      buyCost: buyCost,
      sellCost: sellCost,
      fees: fees,
```

```javascript
    html += '<td class="ta-r cell-num">' + (p.refOrSellPrice ? soGon(p.refOrSellPrice) : '—') +
      '<span class="sub">' + (p.avgSellPrice > 0 ? 'Giá bán TB' : 'Giá mục tiêu') + '</span></td>';

    html += '<td class="ta-r cell-num">' + (p.sellCost ? soGon(p.sellCost) : '—') + '</td>';

    html += '<td class="ta-r cell-num ' + (coBan
```

```javascript
      html += '<tr class="detail-row"><td colspan="13">' + chiTietHTML(p) + '</td></tr>';
```

`static/pnl-report.css` (sau): `.pnl-table` `min-width: 1080px`.

`templates/baocaoloilocophieu.html` (sau): cache-bust `pnl-report.css?v=202612250900`, `pnl-report.js?v=202612250900`.

`docs/2.baocaoloilocophieu.md` (sau): cập nhật bảng 13 cột (thêm mục 9 `TỔNG TIỀN BÁN`), bề rộng cột và `min-width: 1080px`.

## 3. Thay đổi chi tiết

| Hạng mục | Trước | Sau |
|---|---|---|
| Số cột bảng | 12 | 13 |
| Cột sau `Giá bán / MT` | `TỔNG C.LỆCH (BÁN)` | `TỔNG TIỀN BÁN` (rồi mới tới `TỔNG C.LỆCH (BÁN)`) |
| Giá trị cột mới | — | `sellCost` = tổng `total_amount` các lệnh `Bán` |
| `tfoot` | 6 + 1 + 1 + 1 + 3 | 6 + 1 + 1 + 1 + 1 + 3 (thêm 1 ô trống) |
| Dòng chi tiết mở rộng | `colspan="12"` | `colspan="13"` |
| `min-width` bảng | `1000px` | `1080px` |

## 4. Kiểm chứng

- `node --check static/pnl-report.js` không báo lỗi cú pháp.
- Tổng số cột `thead` = 13, mỗi dòng dữ liệu dựng 13 ô, `tfoot` = 6 + 1 + 1 + 1 + 1 + 3 = 13.

## 5. Ghi chú / việc còn lại

- Cần tải lại trang trên trình duyệt (Ctrl+F5) để kiểm tra trực quan.
- Nếu muốn `tfoot` cộng tổng `TỔNG TIỀN MUA` / `TỔNG TIỀN BÁN` thì báo thêm.
