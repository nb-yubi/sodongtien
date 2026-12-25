# Bỏ chữ Phí và Phí + Thuế cạnh dòng phụ số tiền

- **Thời gian:** 2026-12-25 09:55
- **Loại:** Điều chỉnh UI
- **Tệp liên quan:** `static/pnl-report.js`, `templates/baocaoloilocophieu.html`, `docs/2.baocaoloilocophieu.md`
- **Trạng thái:** Hoàn tất

## Yêu cầu (nguyên văn)

> BẠN BỎ CHỮ PHÍ VÀ PHÍ + THUẾ KẾ BÊN DỮ LIỆU NHA

## 1. Nội dung hiện tại (trước khi sửa)

`static/pnl-report.js` (trước):

```javascript
    html += '<td class="ta-r cell-num">' + (p.avgBuyPrice ? soGon(p.avgBuyPrice) : '—') +
      '<span class="sub">Phí ' + (p.buyFees ? soGon(p.buyFees) : '0') + ' ₫</span></td>';
```

```javascript
    html += '<td class="ta-r cell-num">' + (p.refOrSellPrice ? soGon(p.refOrSellPrice) : '—') +
      (p.sellFees > 0 ? '<span class="sub">Phí + Thuế ' + soGon(p.sellFees) + ' ₫</span>' : '') + '</td>';
```

## 2. Nội dung sau khi sửa

Dòng phụ trong ô dữ liệu chỉ còn số tiền; nhãn `(Phí)` / `(Phí + Thuế)` vẫn ở tiêu đề cột.

`static/pnl-report.js` (sau):

```javascript
    html += '<td class="ta-r cell-num">' + (p.avgBuyPrice ? soGon(p.avgBuyPrice) : '—') +
      '<span class="sub">' + (p.buyFees ? soGon(p.buyFees) : '0') + ' ₫</span></td>';
```

```javascript
    html += '<td class="ta-r cell-num">' + (p.refOrSellPrice ? soGon(p.refOrSellPrice) : '—') +
      (p.sellFees > 0 ? '<span class="sub">' + soGon(p.sellFees) + ' ₫</span>' : '') + '</td>';
```

`templates/baocaoloilocophieu.html` (sau): cache-bust `pnl-report.js?v=202612250955`.

`docs/2.baocaoloilocophieu.md` (sau): mục 4 và mục 8 mô tả dòng phụ chỉ hiện số tiền `… ₫`.

## 3. Thay đổi chi tiết

| Hạng mục | Trước | Sau |
|---|---|---|
| Dưới `Giá vốn TB` | `Phí 6.552 ₫` | `6.552 ₫` |
| Dưới `Giá bán TB` | `Phí + Thuế 22.500 ₫` | `22.500 ₫` |
| Tiêu đề cột | `Giá vốn TB (Phí)`, `Giá bán TB (Phí + Thuế)` | Giữ nguyên |

## 4. Kiểm chứng

- `node --check static/pnl-report.js` không báo lỗi cú pháp.

## 5. Ghi chú / việc còn lại

- Cần tải lại trang trên trình duyệt (Ctrl+F5) để kiểm tra trực quan.
