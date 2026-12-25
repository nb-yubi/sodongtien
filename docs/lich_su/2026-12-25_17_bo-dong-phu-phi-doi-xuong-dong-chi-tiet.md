# Bỏ dòng phụ phí dưới Giá vốn TB / Giá bán TB (đã có phí ở dòng chi tiết)

- **Thời gian:** 2026-12-25 11:00
- **Loại:** Điều chỉnh UI
- **Tệp liên quan:** `static/pnl-report.js`, `templates/baocaoloilocophieu.html`, `docs/2.baocaoloilocophieu.md`
- **Trạng thái:** Hoàn tất

## Yêu cầu (nguyên văn)

> di chuyển thông tin để bên dưới và thông tin bên trên thì bỏ luôn
> (Ảnh: mũi tên từ `21,84 ₫/CP` dưới Giá vốn TB và `75 ₫/CP` dưới Giá bán TB chỉ xuống 2 dòng chi tiết đã có `phí 6.552 ₫` và `phí 22.500 ₫`)

## 1. Nội dung hiện tại (trước khi sửa)

`static/pnl-report.js` (trước):

```javascript
    html += '<td class="ta-r cell-num">' + (p.avgBuyPrice ? soGon(p.avgBuyPrice) : '—') +
      '<span class="sub">' + (p.buyQty > 0 ? soPhan(p.buyFees / p.buyQty) + ' ₫/CP' : '0 ₫/CP') + '</span></td>';
```

```javascript
    html += '<td class="ta-r cell-num">' + (p.refOrSellPrice ? soGon(p.refOrSellPrice) : '—') +
      (p.sellFees > 0 ? '<span class="sub">' + (p.sellQty > 0 ? soPhan(p.sellFees / p.sellQty) + ' ₫/CP' : soPhan(p.sellFees) + ' ₫') + '</span>' : '') + '</td>';
```

## 2. Nội dung sau khi sửa

Bỏ 2 dòng phụ phí trên (ô dữ liệu chỉ còn giá trị). Thông tin phí từng lệnh đã có sẵn ở dòng chi tiết mở rộng (`chiTietHTML`: `Ngày · Hành động · SL CP · giá … · phí … ₫ · Thành tiền`).

`static/pnl-report.js` (sau):

```javascript
    html += '<td class="ta-r cell-num">' + (p.avgBuyPrice ? soGon(p.avgBuyPrice) : '—') + '</td>';
```

```javascript
    html += '<td class="ta-r cell-num">' + (p.refOrSellPrice ? soGon(p.refOrSellPrice) : '—') + '</td>';
```

`templates/baocaoloilocophieu.html` (sau): cache-bust `pnl-report.js?v=202612251100`.

`docs/2.baocaoloilocophieu.md` (sau): mục 4 và mục 8 ghi phí hiển thị ở dòng chi tiết mở rộng, không còn dòng phụ phí dưới ô.

## 3. Thay đổi chi tiết

| Hạng mục | Trước | Sau |
|---|---|---|
| Dưới `Giá vốn TB` | `21,84 ₫/CP` | Bỏ (phí từng lệnh đã ở dòng chi tiết `phí 6.552 ₫`) |
| Dưới `Giá bán TB` | `75 ₫/CP` | Bỏ (phí từng lệnh đã ở dòng chi tiết `phí 22.500 ₫`) |
| Tiêu đề cột | `Giá vốn TB (Phí)`, `Giá bán TB (Phí + Thuế)` | Giữ nguyên |
| Cột `PHÍ & THUẾ` | 29.052 ₫ | Giữ nguyên |

## 4. Kiểm chứng

- `node --check static/pnl-report.js` không báo lỗi cú pháp.

## 5. Ghi chú / việc còn lại

- Cần tải lại trang trên trình duyệt (Ctrl+F5) để kiểm tra trực quan.
