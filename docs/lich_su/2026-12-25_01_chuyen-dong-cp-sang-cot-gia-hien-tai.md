# Chuyển dòng chênh lệch mỗi CP (`/CP`) từ cột TỔNG C.LỆCH (MUA) sang cột Giá hiện tại

- **Thời gian:** 2026-12-25 08:42
- **Loại:** Điều chỉnh UI
- **Tệp liên quan:** `static/pnl-report.js`, `templates/baocaoloilocophieu.html`, `docs/2.baocaoloilocophieu.md`
- **Trạng thái:** Hoàn tất

## Yêu cầu (nguyên văn)

> (Ảnh chụp bảng Báo cáo lời lỗ CP: vẽ khung quanh dòng `+2.631/Cp` dưới cột `TỔNG C.LỆCH (MUA)` và mũi tên chỉ sang trái về cột `Giá hiện tại`) điều chỉnh vị trí như hình, không hiểu thì xác nhận lại với tôi

Xác nhận lại với người dùng:
- Mũi tên ở bảng: **Chỉ chuyển dòng phụ `/CP`** sang dưới cột `Giá hiện tại` (giữ nguyên cột `TỔNG C.LỆCH (MUA)` tại chỗ).
- Khung đỏ ở menu trái (`BÁO CÁO > Cổ phiếu`): người dùng trả lời **không xử lý phần này**.

## 1. Nội dung hiện tại (trước khi sửa)

`static/pnl-report.js` (trước, trong `dongHTML`):

```javascript
    html += '<td class="ta-r cell-num"><span class="price-cell" data-gia="' + esc(p.ticker) + '" title="Bấm để nhập giá thủ công">' +
      (giaHien ? soGon(giaHien) : '—') + '</span>' +
      (lechPct !== null
        ? '<span class="sub ' + (lechPct > 0 ? 'pos' : lechPct < 0 ? 'neg' : '') + '">' + phanTram(lechPct) + '</span>'
        : '') + '</td>';

    html += '<td class="ta-r cell-num ' + (chenh > 0 ? 'pos' : chenh < 0 ? 'neg' : 'muted') + '">' +
      (qtySpread ? dauTien(chenh) : '—') +
      '<span class="sub">' + (qtySpread ? dauTien(moiCp) + '/CP' : 'không còn vị thế') + '</span></td>';
```

`docs/2.baocaoloilocophieu.md` (trước): mục 5 chỉ mô tả dòng `%`, mục 6 mô tả dòng chênh lệch mỗi CP `… ₫/CP` (hoặc `không còn vị thế`) nằm dưới cột `TỔNG C.LỆCH (MUA)`.

`templates/baocaoloilocophieu.html` (trước): `pnl-report.js?v=202612242136`.

## 2. Nội dung sau khi sửa

Dòng phụ `… ₫/CP` (chênh lệch mỗi CP của cột `TỔNG C.LỆCH (MUA)`) chuyển sang hiển thị dưới cột `Giá hiện tại` (sau dòng `%`), màu xanh/đỏ theo dấu; chỉ hiện khi còn khối lượng. Cột `TỔNG C.LỆCH (MUA)` chỉ còn số tiền (và `không còn vị thế` khi không còn khối lượng).

`static/pnl-report.js` (sau, trong `dongHTML`):

```javascript
    html += '<td class="ta-r cell-num"><span class="price-cell" data-gia="' + esc(p.ticker) + '" title="Bấm để nhập giá thủ công">' +
      (giaHien ? soGon(giaHien) : '—') + '</span>' +
      (lechPct !== null
        ? '<span class="sub ' + (lechPct > 0 ? 'pos' : lechPct < 0 ? 'neg' : '') + '">' + phanTram(lechPct) + '</span>'
        : '') +
      (qtySpread
        ? '<span class="sub ' + (chenh > 0 ? 'pos' : chenh < 0 ? 'neg' : '') + '">' + dauTien(moiCp) + '/CP</span>'
        : '') + '</td>';

    html += '<td class="ta-r cell-num ' + (chenh > 0 ? 'pos' : chenh < 0 ? 'neg' : 'muted') + '">' +
      (qtySpread ? dauTien(chenh) : '—') +
      (qtySpread ? '' : '<span class="sub">không còn vị thế</span>') + '</td>';
```

`templates/baocaoloilocophieu.html` (sau): cache-bust `pnl-report.js?v=202612250842`.

`docs/2.baocaoloilocophieu.md` (sau): cập nhật mô tả mục 5 (thêm dòng `… ₫/CP`) và mục 6 (bỏ dòng `… ₫/CP`, giữ `không còn vị thế`).

## 3. Thay đổi chi tiết

| Hạng mục | Trước | Sau |
|---|---|---|
| Dòng `… ₫/CP` | Dưới số tiền cột `TỔNG C.LỆCH (MUA)` | Dưới giá và `%` cột `Giá hiện tại` |
| Màu dòng `/CP` | Màu theo ô tổng chênh lệch | Màu theo dấu (`pos`/`neg`) như dòng `%` |
| Cột `TỔNG C.LỆCH (MUA)` | Số tiền + dòng `/CP` | Chỉ số tiền (hoặc `—` + `không còn vị thế`) |
| Menu trái `BÁO CÁO > Cổ phiếu` | — | Không đổi (theo xác nhận của người dùng) |

## 4. Kiểm chứng

- `node --check static/pnl-report.js` không báo lỗi cú pháp.
- Số ô mỗi dòng dữ liệu và số cột bảng giữ nguyên 11 cột; không đổi thứ tự cột.

## 5. Ghi chú / việc còn lại

- Cần tải lại trang trên trình duyệt (Ctrl+F5) để kiểm tra trực quan.
