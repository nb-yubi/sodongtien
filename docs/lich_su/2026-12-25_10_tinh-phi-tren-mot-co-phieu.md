# Tính phí mua và phí + thuế bán trên mỗi cổ phiếu

- **Thời gian:** 2026-12-25 10:10
- **Loại:** Điều chỉnh UI
- **Tệp liên quan:** `static/pnl-report.js`, `templates/baocaoloilocophieu.html`, `docs/2.baocaoloilocophieu.md`
- **Trạng thái:** Hoàn tất

## Yêu cầu (nguyên văn)

> CỘT PHÍ VÀ PHÍ+ THUẾ NÀY BẠN TÍNH TRÊN MỘT CỔ PHIẾU NHA

## 1. Nội dung hiện tại (trước khi sửa)

`static/pnl-report.js` (trước):

```javascript
    html += '<td class="ta-r cell-num">' + (p.avgBuyPrice ? soGon(p.avgBuyPrice) : '—') +
      '<span class="sub">' + (p.buyFees ? soGon(p.buyFees) : '0') + ' ₫</span></td>';
```

```javascript
    html += '<td class="ta-r cell-num">' + (p.refOrSellPrice ? soGon(p.refOrSellPrice) : '—') +
      (p.sellFees > 0 ? '<span class="sub">' + soGon(p.sellFees) + ' ₫</span>' : '') + '</td>';
```

## 2. Nội dung sau khi sửa

Thêm helper `soPhan(n)` (tối đa 2 chữ số thập phân). Dòng phụ dưới `Giá vốn TB` = phí mua mỗi CP `buyFees / buyQty`; dưới `Giá bán TB` = phí + thuế bán mỗi CP `sellFees / sellQty`, dạng `… ₫/CP`.

`static/pnl-report.js` (sau):

```javascript
  function soPhan(n) {
    return new Intl.NumberFormat('vi-VN', { maximumFractionDigits: 2 }).format(so(n));
  }
```

```javascript
    html += '<td class="ta-r cell-num">' + (p.avgBuyPrice ? soGon(p.avgBuyPrice) : '—') +
      '<span class="sub">' + (p.buyQty > 0 ? soPhan(p.buyFees / p.buyQty) + ' ₫/CP' : '0 ₫/CP') + '</span></td>';
```

```javascript
    html += '<td class="ta-r cell-num">' + (p.refOrSellPrice ? soGon(p.refOrSellPrice) : '—') +
      (p.sellFees > 0 ? '<span class="sub">' + (p.sellQty > 0 ? soPhan(p.sellFees / p.sellQty) + ' ₫/CP' : soPhan(p.sellFees) + ' ₫') + '</span>' : '') + '</td>';
```

`templates/baocaoloilocophieu.html` (sau): cache-bust `pnl-report.js?v=202612251010`.

`docs/2.baocaoloilocophieu.md` (sau): mục 4 và mục 8 mô tả dòng phụ là phí/thuế trên mỗi cổ phiếu `… ₫/CP`.

## 3. Thay đổi chi tiết

| Hạng mục | Trước | Sau |
|---|---|---|
| Dưới `Giá vốn TB` | `6.552 ₫` | `21,84 ₫/CP` (`6.552 / 300`) |
| Dưới `Giá bán TB` | `22.500 ₫` | `75 ₫/CP` (`22.500 / 300`) |
| Làm tròn | 0 chữ số thập phân | Tối đa 2 chữ số thập phân |

## 4. Kiểm chứng

- `node --check static/pnl-report.js` không báo lỗi cú pháp.
- Với TCB: `buyFees / buyQty = 6.552 / 300 = 21,84 ₫/CP`; `sellFees / sellQty = 22.500 / 300 = 75 ₫/CP`.

## 5. Ghi chú / việc còn lại

- Cần tải lại trang trên trình duyệt (Ctrl+F5) để kiểm tra trực quan.
