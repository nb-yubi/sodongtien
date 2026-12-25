# Phục hồi dòng chênh lệch mỗi cổ phiếu dưới cột Tổng chênh lệch

- **Thời gian:** 2026-12-24 19:58
- **Loại:** Điều chỉnh UI
- **Tệp liên quan:** `static/pnl-report.js`, `templates/baocaoloilocophieu.html`, `docs/2.baocaoloilocophieu.md`
- **Trạng thái:** Hoàn tất

## Yêu cầu (nguyên văn)

> sao giá chênh lệch 1 cổ phiếu sao biến mất rồi, bạn phục hồi lại cho tôi

## 1. Nội dung hiện tại (trước khi sửa)

Do yêu cầu trước ("xóa dữ liệu đã gạch"), toàn bộ dòng phụ dưới cột `Tổng chênh lệch` đã bị bỏ, nên giá chênh lệch mỗi cổ phiếu (`… ₫/CP`) không còn hiển thị — cột chỉ còn số tiền tổng.

`static/pnl-report.js` (trước):

```javascript
    var qtySpread = p.status === 'open' ? p.holdingQty : p.sellQty;
    var chenh = chenhLechTicker(p, giaHien, qtySpread);
```

```javascript
    html += '<td class="ta-r cell-num ' + (chenh > 0 ? 'pos' : chenh < 0 ? 'neg' : 'muted') + '">' +
      (qtySpread ? dauTien(chenh) : '—') + '</td>';
```

`docs/2.baocaoloilocophieu.md` (trước): mục 6 ghi "chỉ hiển thị số tiền, không có dòng `%` / chênh lệch mỗi CP bên dưới".

## 2. Nội dung sau khi sửa

Phục hồi dòng phụ `… ₫/CP` dưới số tiền Tổng chênh lệch (không phục hồi phần `%`, vì phần trăm chênh lệch đã có dưới cột `Giá hiện tại`).

`static/pnl-report.js` (sau):

```javascript
    var qtySpread = p.status === 'open' ? p.holdingQty : p.sellQty;
    var chenh = chenhLechTicker(p, giaHien, qtySpread);
    var moiCp = qtySpread > 0 ? chenh / qtySpread : 0;
```

```javascript
    html += '<td class="ta-r cell-num ' + (chenh > 0 ? 'pos' : chenh < 0 ? 'neg' : 'muted') + '">' +
      (qtySpread ? dauTien(chenh) : '—') +
      '<span class="sub">' + (qtySpread ? dauTien(moiCp) + '/CP' : 'không còn vị thế') + '</span></td>';
```

`templates/baocaoloilocophieu.html` (sau): cache-bust `pnl-report.js?v=202612241958`.

`docs/2.baocaoloilocophieu.md` (sau): mục 6 mô tả lại dòng phụ `moiCp = chenh / qtyForSpread` dạng `… ₫/CP` (hoặc `không còn vị thế`), vẫn không có dòng `%`.

## 3. Thay đổi chi tiết

| Hạng mục | Trước | Sau |
|---|---|---|
| Cột `Tổng chênh lệch` | Chỉ số tiền | Số tiền + dòng phụ `… ₫/CP` |
| Không còn khối lượng | Chỉ `—` | `—` + `không còn vị thế` |
| Dòng `%` dưới Tổng chênh lệch | Đã bỏ | Vẫn bỏ (chỉ hiển thị dưới `Giá hiện tại`) |
| Cột `Giá bán / MT` | Giá bán TB khi đã có lệnh Bán | Giữ nguyên |

## 4. Kiểm chứng

- `node --check static/pnl-report.js` không báo lỗi cú pháp.
- `moiCp = chenh / qtySpread`, cùng đơn vị đồng/CP với `dauTien`.

## 5. Ghi chú / việc còn lại

- Cần tải lại trang trên trình duyệt (Ctrl+F5) để kiểm tra trực quan.
- Nếu muốn phục hồi cả phần `%` dưới Tổng chênh lệch, báo để bổ sung.
