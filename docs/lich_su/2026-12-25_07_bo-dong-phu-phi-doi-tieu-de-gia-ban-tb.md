# Bỏ dòng phụ phí, đưa nhãn phí lên tiêu đề cột; đổi Giá bán / MT thành Giá bán TB

- **Thời gian:** 2026-12-25 09:30
- **Loại:** Điều chỉnh UI
- **Tệp liên quan:** `templates/baocaoloilocophieu.html`, `static/pnl-report.js`, `docs/2.baocaoloilocophieu.md`
- **Trạng thái:** Hoàn tất

## Yêu cầu (nguyên văn)

> ĐIỀU CHỈNH NHA HÌNH, Giá bán / MT SỬA THÀNH GIÁ BÁN TB
> (Ảnh chụp dòng TCB: ô trắng ghi `Phí` đặt ở tiêu đề cột `GIÁ VỐN TB`, ô trắng ghi `Phí+THUẾ` đặt ở tiêu đề cột `GIÁ BÁN / MT`; gạch đỏ xóa các dòng phụ `Phí 6.552 ₫`, `Giá bán TB`, `Phí + Thuế 22.500 ₫` trong ô dữ liệu)

## 1. Nội dung hiện tại (trước khi sửa)

`templates/baocaoloilocophieu.html` (trước):

```html
                <th class="ta-r">Giá vốn TB</th>
```

```html
                <th class="ta-r">Giá bán / MT</th>
```

`static/pnl-report.js` (trước):

```javascript
    html += '<td class="ta-r cell-num">' + (p.avgBuyPrice ? soGon(p.avgBuyPrice) : '—') +
      '<span class="sub">Phí ' + (p.buyFees ? soGon(p.buyFees) : '0') + ' ₫</span></td>';
```

```javascript
    html += '<td class="ta-r cell-num">' + (p.refOrSellPrice ? soGon(p.refOrSellPrice) : '—') +
      '<span class="sub">' + (p.avgSellPrice > 0 ? 'Giá bán TB' : 'Giá mục tiêu') + '</span>' +
      (p.sellFees > 0 ? '<span class="sub">Phí + Thuế ' + soGon(p.sellFees) + ' ₫</span>' : '') + '</td>';
```

## 2. Nội dung sau khi sửa

Tiêu đề 2 cột có thêm dòng phụ trong ngoặc giống kiểu `TỔNG C.LỆCH (MUA)`; ô dữ liệu chỉ còn giá trị, không còn các dòng phụ.

`templates/baocaoloilocophieu.html` (sau):

```html
                <th class="ta-r">Giá vốn TB<br>(Phí)</th>
```

```html
                <th class="ta-r">Giá bán TB<br>(Phí + Thuế)</th>
```

`static/pnl-report.js` (sau):

```javascript
    html += '<td class="ta-r cell-num">' + (p.avgBuyPrice ? soGon(p.avgBuyPrice) : '—') + '</td>';
```

```javascript
    html += '<td class="ta-r cell-num">' + (p.refOrSellPrice ? soGon(p.refOrSellPrice) : '—') + '</td>';
```

`templates/baocaoloilocophieu.html` (sau): cache-bust `pnl-report.js?v=202612250930`.

`docs/2.baocaoloilocophieu.md` (sau): mục 4 ghi tiêu đề `Giá vốn TB (Phí)`; mục 8 đổi tên thành `Giá bán TB`, tiêu đề `Giá bán TB (Phí + Thuế)`.

## 3. Thay đổi chi tiết

| Hạng mục | Trước | Sau |
|---|---|---|
| Tiêu đề cột 4 | `Giá vốn TB` | `Giá vốn TB` + dòng `(Phí)` |
| Tiêu đề cột 8 | `Giá bán / MT` | `Giá bán TB` + dòng `(Phí + Thuế)` |
| Dòng phụ dưới Giá vốn TB | `Phí 6.552 ₫` | Bỏ |
| Dòng phụ dưới Giá bán / MT | `Giá bán TB` / `Giá mục tiêu`, `Phí + Thuế 22.500 ₫` | Bỏ |
| Cột `PHÍ & THUẾ` | 29.052 ₫ | Giữ nguyên |

## 4. Kiểm chứng

- `node --check static/pnl-report.js` không báo lỗi cú pháp.
- Số cột bảng giữ nguyên 13.

## 5. Ghi chú / việc còn lại

- Cần tải lại trang trên trình duyệt (Ctrl+F5) để kiểm tra trực quan.
