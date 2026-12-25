# Xóa dòng phụ dưới cột Tổng chênh lệch và hiển thị giá bán bình quân

- **Thời gian:** 2026-12-24 19:52
- **Loại:** Điều chỉnh UI
- **Tệp liên quan:** `static/pnl-report.js`, `templates/baocaoloilocophieu.html`, `docs/2.baocaoloilocophieu.md`
- **Trạng thái:** Hoàn tất

## Yêu cầu (nguyên văn)

> xóa dữ liệu đã gạch và hiển thị giá bán

(ảnh chụp bảng Báo cáo lời lỗ cổ phiếu: dòng phụ `% · …/CP` dưới cột `Tổng chênh lệch` bị gạch; mã VAB đã bán 1.000 CP nhưng cột `Giá bán / MT` vẫn để trống `—` với nhãn `Giá mục tiêu`)

## 1. Nội dung hiện tại (trước khi sửa)

- Cột **Tổng chênh lệch** hiển thị số tiền kèm dòng phụ bên dưới: `%` chênh lệch và số tiền chênh lệch mỗi CP (`% · … /CP`), hoặc `không còn vị thế`.
- Cột **Giá bán / MT** chỉ lấy giá bán bình quân khi vị thế đã chốt hoàn toàn (`closed`); mã còn nắm giữ một phần (open) như VAB dùng `lastTarget` từ lệnh Mua — không có nên hiển thị `—` và nhãn `Giá mục tiêu`.

Ví dụ dữ liệu VAB: Mua 1.669 CP giá 10.400 ₫ (14/12), Bán 1.000 CP giá 9.000 ₫ (24/12) → vị thế còn giữ 669 CP (open), `lastTarget = 0`.

`static/pnl-report.js` (trước):

```javascript
    var closed = sellQty > 0 && buyQty <= sellQty;
    var avgBuyPrice = buyQty > 0 ? Math.round(buyVal / buyQty) : sellRef;
    var refOrSellPrice = closed
      ? (sellQty > 0 ? Math.round(sellVal / sellQty) : sellRef)
      : lastTarget;
```

```javascript
    var qtySpread = p.status === 'open' ? p.holdingQty : p.sellQty;
    var chenh = chenhLechTicker(p, giaHien, qtySpread);
    var moiCp = qtySpread > 0 ? chenh / qtySpread : 0;
    var pct = p.avgBuyPrice > 0 ? (moiCp / p.avgBuyPrice) * 100 : 0;
```

```javascript
    html += '<td class="ta-r cell-num ' + (chenh > 0 ? 'pos' : chenh < 0 ? 'neg' : 'muted') + '">' +
      (qtySpread ? dauTien(chenh) : '—') +
      '<span class="sub">' + (qtySpread
        ? phanTram(pct) + ' · ' + dauTien(moiCp) + '/CP'
        : 'không còn vị thế') + '</span></td>';

    html += '<td class="ta-r cell-num">' + (p.refOrSellPrice ? soGon(p.refOrSellPrice) : '—') +
      '<span class="sub">' + (p.status === 'closed' ? 'Giá bán TB' : 'Giá mục tiêu') + '</span></td>';
```

## 2. Nội dung sau khi sửa

- Cột **Tổng chênh lệch** chỉ còn số tiền (bỏ dòng phụ `% · …/CP` / `không còn vị thế`); màu xanh/đỏ theo dấu chênh lệch giữ nguyên.
- Cột **Giá bán / MT** hiển thị giá bán bình quân gia quyền ngay khi mã đã có lệnh `Bán` (kể cả khi vị thế còn nắm giữ một phần), kèm nhãn `Giá bán TB`; chỉ khi chưa có lệnh Bán mới dùng giá bán mục tiêu (`Giá mục tiêu`).
- Với VAB: hiển thị `9.000` và nhãn `Giá bán TB`.

`static/pnl-report.js` (sau):

```javascript
    var closed = sellQty > 0 && buyQty <= sellQty;
    var avgBuyPrice = buyQty > 0 ? Math.round(buyVal / buyQty) : sellRef;
    var avgSellPrice = sellQty > 0 ? Math.round(sellVal / sellQty) : 0;
    var refOrSellPrice = avgSellPrice > 0 ? avgSellPrice : (closed ? sellRef : lastTarget);
```

```javascript
      avgBuyPrice: avgBuyPrice,
      avgSellPrice: avgSellPrice,
      refOrSellPrice: refOrSellPrice,
```

```javascript
    var qtySpread = p.status === 'open' ? p.holdingQty : p.sellQty;
    var chenh = chenhLechTicker(p, giaHien, qtySpread);
```

```javascript
    html += '<td class="ta-r cell-num ' + (chenh > 0 ? 'pos' : chenh < 0 ? 'neg' : 'muted') + '">' +
      (qtySpread ? dauTien(chenh) : '—') + '</td>';

    html += '<td class="ta-r cell-num">' + (p.refOrSellPrice ? soGon(p.refOrSellPrice) : '—') +
      '<span class="sub">' + (p.avgSellPrice > 0 ? 'Giá bán TB' : 'Giá mục tiêu') + '</span></td>';
```

`templates/baocaoloilocophieu.html` (sau): cache-bust `pnl-report.js?v=202612241952`.

`docs/2.baocaoloilocophieu.md` (sau): cập nhật mục `Giá bán / MT` (dùng giá bán bình quân khi `sellQty > 0`, kể cả vị thế đang mở một phần) và mục 6 `Tổng chênh lệch` (chỉ hiển thị số tiền, không còn dòng `%` / `/CP`).

## 3. Thay đổi chi tiết

| Hạng mục | Trước | Sau |
|---|---|---|
| Cột `Tổng chênh lệch` | Số tiền + dòng phụ `% · …/CP` (hoặc `không còn vị thế`) | Chỉ số tiền |
| Cột `Giá bán / MT` khi đã bán một phần | `—` · nhãn `Giá mục tiêu` | Giá bán TB · nhãn `Giá bán TB` |
| Cột `Giá bán / MT` khi chưa bán | Giá mục tiêu (`Giá mục tiêu`) | Không đổi |
| Cột `Giá bán / MT` khi đã chốt | Giá bán TB (`Giá bán TB`) | Không đổi |
| Hàm tính `refOrSellPrice` | Chỉ `closed` mới lấy giá bán bình quân | `avgSellPrice > 0` là lấy ngay |

## 4. Kiểm chứng

- `node --check static/pnl-report.js` không báo lỗi cú pháp.
- Không đổi số cột (vẫn 10 cột, `tfoot` giữ `colspan` 5 + 1 + 4).
- Kiểm tra dữ liệu: VAB có lệnh Bán 1.000 CP @ 9.000 ₫ → `avgSellPrice = 9000`, hiển thị cột Giá bán / MT = `9.000`, nhãn `Giá bán TB`.

## 5. Ghi chú / việc còn lại

- Cần tải lại trang trên trình duyệt (Ctrl+F5) để kiểm tra trực quan.
