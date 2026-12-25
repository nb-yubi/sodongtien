# Trừ phí giao dịch vào Tổng chênh lệch của Báo cáo lời lỗ cổ phiếu

- **Thời gian:** 2026-12-24 14:49
- **Loại:** Sửa lỗi tính toán
- **Tệp liên quan:** `static/pnl-report.js`, `templates/baocaoloilocophieu.html`, `docs/2.baocaoloilocophieu.md`
- **Trạng thái:** Hoàn tất

## Yêu cầu (nguyên văn)

> bạn tính bao gồm phí giúp tôi

## 1. Nội dung hiện tại (trước khi sửa)

Cột `Tổng chênh lệch` của Báo cáo lời lỗ cổ phiếu chưa trừ phí giao dịch, nên khác với Sổ Đầu Tư (đã trừ phí):

`static/pnl-report.js` (trước):

```javascript
  function dongHTML(p) {
    var cur = curPrice(p);
    var giaHien = cur !== null ? cur : p.avgBuyPrice;
    var qtySpread = p.status === 'open' ? p.holdingQty : p.sellQty;
    var chenh = (giaHien - p.avgBuyPrice) * qtySpread;
    var moiCp = giaHien - p.avgBuyPrice;
    var pct = p.avgBuyPrice > 0 ? (moiCp / p.avgBuyPrice) * 100 : 0;
```

```javascript
    var tongChenh = 0;
    ds.forEach(function (p) {
      var cur = curPrice(p);
      var giaHien = cur !== null ? cur : p.avgBuyPrice;
      var qty = p.status === 'open' ? p.holdingQty : p.sellQty;
      tongChenh += (giaHien - p.avgBuyPrice) * qty;
    });
```

## 2. Nội dung sau khi sửa

Cột `Tổng chênh lệch` (cả từng mã, dòng `%` / chênh lệch mỗi CP và dòng tổng `tfoot`) đã trừ tổng `Phí & Thuế` (`p.fees`) của mã:

`static/pnl-report.js` (sau):

```javascript
  function chenhLechTicker(p, giaHien, qty) {
    if (!qty) return 0;
    return (giaHien - p.avgBuyPrice) * qty - (p.fees || 0);
  }

  function dongHTML(p) {
    var cur = curPrice(p);
    var giaHien = cur !== null ? cur : p.avgBuyPrice;
    var qtySpread = p.status === 'open' ? p.holdingQty : p.sellQty;
    var chenh = chenhLechTicker(p, giaHien, qtySpread);
    var moiCp = qtySpread > 0 ? chenh / qtySpread : 0;
    var pct = p.avgBuyPrice > 0 ? (moiCp / p.avgBuyPrice) * 100 : 0;
```

```javascript
    var tongChenh = 0;
    ds.forEach(function (p) {
      var cur = curPrice(p);
      var giaHien = cur !== null ? cur : p.avgBuyPrice;
      var qty = p.status === 'open' ? p.holdingQty : p.sellQty;
      tongChenh += chenhLechTicker(p, giaHien, qty);
    });
```

`templates/baocaoloilocophieu.html` (sau): cache-bust `pnl-report.js?v=202612241449`.

`docs/2.baocaoloilocophieu.md` (sau): mục 7 ghi công thức `(comparePrice - avgBuyPrice) * qtyForSpread - fees`.

## 3. Kết quả khớp với Sổ Đầu Tư

- VAB: `(9.130 − 10.400) × 1.669 − 26.036 = −2.145.666` (trước: `−2.119.630`).
- Tổng 6 mã: `−8.183.770 − 514.561 = −8.698.331`, khớp dòng `Tổng` của Sổ Đầu Tư.
- `514.561` là tổng phí của 6 lệnh.

## 4. Kiểm chứng

- `node --check static/pnl-report.js` không báo lỗi cú pháp.
- Công thức từng mã và dòng tổng đều gọi chung `chenhLechTicker()`.

## 5. Ghi chú / việc còn lại

- Cần tải lại trang trên trình duyệt để kiểm tra trực quan.
