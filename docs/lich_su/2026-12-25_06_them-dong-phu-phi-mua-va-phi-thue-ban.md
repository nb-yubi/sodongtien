# Thêm dòng phụ phí mua dưới Giá vốn TB và phí + thuế bán dưới Giá bán / MT

- **Thời gian:** 2026-12-25 09:15
- **Loại:** Điều chỉnh UI
- **Tệp liên quan:** `static/pnl-report.js`, `templates/baocaoloilocophieu.html`, `docs/2.baocaoloilocophieu.md`
- **Trạng thái:** Hoàn tất

## Yêu cầu (nguyên văn)

> thêm phí và phí + mua như hình
> (Ảnh chụp dòng TCB: 2 ô trắng ghi `Phí` dưới cột `GIÁ VỐN TB` và `Phí +Thuế` dưới cột `GIÁ BÁN / MT`)

Xác nhận lại với người dùng:
- Hiển thị dạng **nhãn kèm số tiền**: dưới `Giá vốn TB` là `Phí 6.552 ₫`; dưới `Giá bán / MT` là `Phí + Thuế 22.500 ₫`.
- Cột `PHÍ & THUẾ` (29.052 ₫): **giữ nguyên**.

## 1. Nội dung hiện tại (trước khi sửa)

`static/pnl-report.js` (trước):

```javascript
    var buyQty = 0, sellQty = 0, buyCost = 0, sellCost = 0, fees = 0, sellFees = 0;
```

```javascript
        buyVal += qty * price;
        buyCost += so(r.total_amount);
```

```javascript
      buyCost: buyCost,
      sellCost: sellCost,
```

```javascript
    html += '<td class="ta-r cell-num">' + (p.avgBuyPrice ? soGon(p.avgBuyPrice) : '—') + '</td>';
```

```javascript
    html += '<td class="ta-r cell-num">' + (p.refOrSellPrice ? soGon(p.refOrSellPrice) : '—') +
      '<span class="sub">' + (p.avgSellPrice > 0 ? 'Giá bán TB' : 'Giá mục tiêu') + '</span></td>';
```

`templates/baocaoloilocophieu.html` (trước): `pnl-report.js?v=202612250900`.

## 2. Nội dung sau khi sửa

Thêm `buyFees` = tổng `fee_amount` các lệnh `Mua` của mã. Cột `Giá vốn TB` có thêm dòng phụ `Phí … ₫` (theo `buyFees`). Cột `Giá bán / MT` có thêm dòng phụ `Phí + Thuế … ₫` (theo `sellFees`, chỉ hiện khi `sellFees > 0`). Cột `PHÍ & THUẾ` giữ nguyên (`fees` = tổng phí mua + phí/thuế bán).

`static/pnl-report.js` (sau):

```javascript
    var buyQty = 0, sellQty = 0, buyCost = 0, sellCost = 0, fees = 0, buyFees = 0, sellFees = 0;
```

```javascript
        buyVal += qty * price;
        buyCost += so(r.total_amount);
        buyFees += phi;
```

```javascript
      buyCost: buyCost,
      buyFees: buyFees,
      sellCost: sellCost,
```

```javascript
    html += '<td class="ta-r cell-num">' + (p.avgBuyPrice ? soGon(p.avgBuyPrice) : '—') +
      '<span class="sub">Phí ' + (p.buyFees ? soGon(p.buyFees) : '0') + ' ₫</span></td>';
```

```javascript
    html += '<td class="ta-r cell-num">' + (p.refOrSellPrice ? soGon(p.refOrSellPrice) : '—') +
      '<span class="sub">' + (p.avgSellPrice > 0 ? 'Giá bán TB' : 'Giá mục tiêu') + '</span>' +
      (p.sellFees > 0 ? '<span class="sub">Phí + Thuế ' + soGon(p.sellFees) + ' ₫</span>' : '') + '</td>';
```

`templates/baocaoloilocophieu.html` (sau): cache-bust `pnl-report.js?v=202612250915`.

`docs/2.baocaoloilocophieu.md` (sau): mục 4 mô tả thêm dòng `Phí … ₫`; mục 8 mô tả thêm dòng `Phí + Thuế … ₫`.

## 3. Thay đổi chi tiết

| Hạng mục | Trước | Sau |
|---|---|---|
| Dưới `Giá vốn TB` | Không có dòng phụ | `Phí 6.552 ₫` (tổng phí lệnh Mua) |
| Dưới `Giá bán / MT` | Chỉ `Giá bán TB` / `Giá mục tiêu` | Thêm `Phí + Thuế 22.500 ₫` khi có phí/thuế bán |
| Cột `PHÍ & THUẾ` | 29.052 ₫ | Giữ nguyên 29.052 ₫ |
| Số cột bảng | 13 | Giữ nguyên 13 |

## 4. Kiểm chứng

- `node --check static/pnl-report.js` không báo lỗi cú pháp.
- Với TCB: `buyFees = 6.552 ₫`, `sellFees = 22.500 ₫`, `fees = 29.052 ₫`.

## 5. Ghi chú / việc còn lại

- Cần tải lại trang trên trình duyệt (Ctrl+F5) để kiểm tra trực quan.
