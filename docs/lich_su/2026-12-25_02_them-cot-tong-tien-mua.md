# Thêm cột TỔNG TIỀN MUA sau cột Giá hiện tại

- **Thời gian:** 2026-12-25 08:44
- **Loại:** Điều chỉnh UI
- **Tệp liên quan:** `templates/baocaoloilocophieu.html`, `static/pnl-report.js`, `static/pnl-report.css`, `docs/2.baocaoloilocophieu.md`
- **Trạng thái:** Hoàn tất

## Yêu cầu (nguyên văn)

> bạn thêm cột TỔNG TIỀN MUA đế sau cột GIÁ HIỆN TẠI

## 1. Nội dung hiện tại (trước khi sửa)

Bảng có 11 cột: `Mã CP · Trạng thái · SL mua / bán · Giá vốn TB · Giá hiện tại · TỔNG C.LỆCH (MUA) · Giá bán / MT · TỔNG C.LỆCH (BÁN) · Phí & Thuế · Lời / Lỗ ròng · Hiệu suất`.

`templates/baocaoloilocophieu.html` (trước):

```html
            <colgroup>
              <col style="width:8.4%">
              <col style="width:8.8%">
              <col style="width:11.2%">
              <col style="width:8.1%">
              <col style="width:8.9%">
              <col style="width:9.6%">
              <col style="width:9.1%">
              <col style="width:9.6%">
              <col style="width:7.7%">
              <col style="width:11.1%">
              <col style="width:7.5%">
            </colgroup>
            <thead>
              <tr>
                <th>Mã CP</th>
                <th>Trạng thái</th>
                <th class="ta-r">SL mua / bán</th>
                <th class="ta-r">Giá vốn TB</th>
                <th class="ta-r">Giá hiện tại</th>
                <th class="ta-r">TỔNG C.LỆCH<br>(MUA)</th>
```

```html
              <tr class="total-row">
                <td colspan="5">Tổng chênh lệch các mã đang lọc</td>
```

`static/pnl-report.js` (trước, trong `dongHTML`, sau ô Giá hiện tại là ngay ô TỔNG C.LỆCH (MUA)):

```javascript
    html += '<td class="ta-r cell-num ' + (chenh > 0 ? 'pos' : chenh < 0 ? 'neg' : 'muted') + '">' +
      (qtySpread ? dauTien(chenh) : '—') +
```

```javascript
      html += '<tr class="detail-row"><td colspan="11">' + chiTietHTML(p) + '</td></tr>';
```

`static/pnl-report.css` (trước):

```css
table.ledger.pnl-table {
  min-width: 940px;
  table-layout: fixed;
}
```

## 2. Nội dung sau khi sửa

Thêm cột thứ 6 **TỔNG TIỀN MUA** ngay sau cột `Giá hiện tại`, giá trị lấy từ `p.buyCost` (tổng `total_amount` các lệnh `Mua`, gồm phí mua) định dạng `soGon`, hiển thị `—` khi bằng 0. Bảng còn 12 cột; `tfoot` dồn nhãn sang `colspan="6"`; dòng chi tiết mở rộng `colspan="12"`; bề rộng 12 cột dùng `%` tổng 100%, `min-width` nâng lên `1000px`.

`templates/baocaoloilocophieu.html` (sau):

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
```

```html
              <tr class="total-row">
                <td colspan="6">Tổng chênh lệch các mã đang lọc</td>
```

`static/pnl-report.js` (sau, chèn thêm ô sau ô Giá hiện tại):

```javascript
    html += '<td class="ta-r cell-num">' + (p.buyCost ? soGon(p.buyCost) : '—') + '</td>';

    html += '<td class="ta-r cell-num ' + (chenh > 0 ? 'pos' : chenh < 0 ? 'neg' : 'muted') + '">' +
      (qtySpread ? dauTien(chenh) : '—') +
```

```javascript
      html += '<tr class="detail-row"><td colspan="12">' + chiTietHTML(p) + '</td></tr>';
```

`static/pnl-report.css` (sau):

```css
table.ledger.pnl-table {
  min-width: 1000px;
  table-layout: fixed;
}
```

`templates/baocaoloilocophieu.html` (sau): cache-bust `pnl-report.css?v=202612250851`, `pnl-report.js?v=202612250851`.

`docs/2.baocaoloilocophieu.md` (sau): cập nhật bảng 12 cột (thêm mục 6 `TỔNG TIỀN MUA`), bề rộng cột và `min-width: 1000px`.

## 3. Thay đổi chi tiết

| Hạng mục | Trước | Sau |
|---|---|---|
| Số cột bảng | 11 | 12 |
| Cột sau `Giá hiện tại` | `TỔNG C.LỆCH (MUA)` | `TỔNG TIỀN MUA` (rồi mới tới `TỔNG C.LỆCH (MUA)`) |
| Giá trị cột mới | — | `buyCost` = tổng tiền các lệnh `Mua` (gồm phí mua) |
| `tfoot` nhãn tổng | `colspan="5"` | `colspan="6"` |
| Dòng chi tiết mở rộng | `colspan="11"` | `colspan="12"` |
| `min-width` bảng | `940px` | `1000px` |

## 4. Kiểm chứng

- `node --check static/pnl-report.js` không báo lỗi cú pháp.
- Tổng số cột `thead` = 12, mỗi dòng dữ liệu dựng 12 ô, `tfoot` = 6 + 1 + 1 + 1 + 3 = 12.

## 5. Ghi chú / việc còn lại

- Cần tải lại trang trên trình duyệt (Ctrl+F5) để kiểm tra trực quan.
- Nếu muốn `tfoot` cộng tổng `TỔNG TIỀN MUA` thì báo thêm.
