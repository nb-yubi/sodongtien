# Thêm lại dòng phụ Phí và Phí + Thuế trong ô dữ liệu

- **Thời gian:** 2026-12-25 09:45
- **Loại:** Điều chỉnh UI
- **Tệp liên quan:** `static/pnl-report.js`, `templates/baocaoloilocophieu.html`, `docs/2.baocaoloilocophieu.md`
- **Trạng thái:** Hoàn tất

## Yêu cầu (nguyên văn)

> BẠN THÊM DÒNG PHÍ VÀ PHÍ+THUẾ VÔ NHE

## 1. Nội dung hiện tại (trước khi sửa)

`static/pnl-report.js` (trước):

```javascript
    html += '<td class="ta-r cell-num">' + (p.avgBuyPrice ? soGon(p.avgBuyPrice) : '—') + '</td>';
```

```javascript
    html += '<td class="ta-r cell-num">' + (p.refOrSellPrice ? soGon(p.refOrSellPrice) : '—') + '</td>';
```

## 2. Nội dung sau khi sửa

Thêm lại dòng phụ trong ô dữ liệu, giữ nguyên nhãn ở tiêu đề cột (`Giá vốn TB (Phí)`, `Giá bán TB (Phí + Thuế)`):

`static/pnl-report.js` (sau):

```javascript
    html += '<td class="ta-r cell-num">' + (p.avgBuyPrice ? soGon(p.avgBuyPrice) : '—') +
      '<span class="sub">Phí ' + (p.buyFees ? soGon(p.buyFees) : '0') + ' ₫</span></td>';
```

```javascript
    html += '<td class="ta-r cell-num">' + (p.refOrSellPrice ? soGon(p.refOrSellPrice) : '—') +
      (p.sellFees > 0 ? '<span class="sub">Phí + Thuế ' + soGon(p.sellFees) + ' ₫</span>' : '') + '</td>';
```

`templates/baocaoloilocophieu.html` (sau): cache-bust `pnl-report.js?v=202612250945`.

`docs/2.baocaoloilocophieu.md` (sau): mục 4 và mục 8 mô tả lại dòng phụ `Phí … ₫` và `Phí + Thuế … ₫`.

## 3. Thay đổi chi tiết

| Hạng mục | Trước | Sau |
|---|---|---|
| Dưới `Giá vốn TB` | Không có dòng phụ | `Phí 6.552 ₫` |
| Dưới `Giá bán TB` | Không có dòng phụ | `Phí + Thuế 22.500 ₫` (khi có phí bán) |
| Tiêu đề cột | `Giá vốn TB (Phí)`, `Giá bán TB (Phí + Thuế)` | Giữ nguyên |
| Cột `PHÍ & THUẾ` | 29.052 ₫ | Giữ nguyên |

## 4. Kiểm chứng

- `node --check static/pnl-report.js` không báo lỗi cú pháp.
- Với TCB: `buyFees = 6.552 ₫`, `sellFees = 22.500 ₫`.

## 5. Ghi chú / việc còn lại

- Cần tải lại trang trên trình duyệt (Ctrl+F5) để kiểm tra trực quan.
