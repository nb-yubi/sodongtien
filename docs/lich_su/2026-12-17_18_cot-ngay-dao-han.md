# Thêm cột "Ngày đáo hạn" trước cột "Ngày tất toán" (kênh Tiết kiệm)

- **Thời gian:** 2026-12-17 20:18
- **Loại:** Điều chỉnh UI
- **Tệp liên quan:** `templates/sodautu.html`, `static/ledger.js`, `static/ledger.css`
- **Trạng thái:** Hoàn tất

## Yêu cầu (nguyên văn)

> trước Ngày tất toán thêm Ngày đáo hạn

Phạm vi: bảng ở kênh **Tiết kiệm**. Cột `Ngày đáo hạn` đặt ngay trước `Ngày tất toán`
(trước đó `Ngày đáo hạn` chỉ có trong biểu mẫu). Giá trị lấy đúng như biểu mẫu:
ưu tiên `due_date` đã chọn tay, nếu chưa có thì tự tính `Ngày gửi + Kỳ hạn (tháng)` ở
giao dịch `Gửi mới`; không tính được thì hiển thị `—`.

## 1. Nội dung hiện tại (trước khi sửa)

`templates/sodautu.html` — bảng Tiết kiệm 8 cột, chưa có cột Ngày đáo hạn:

```html
              <col>
              <col id="ledger-settlement-date-col" style="width:108px; display:none">
              <col id="ledger-status-col" style="width:112px; display:none">
```

```html
                <th>Tài sản &amp; chi tiết</th>
                <th id="ledger-settlement-date-header" style="display:none">Ngày tất toán</th>
                <th id="ledger-status-header" style="display:none">Trạng thái</th>
```

```html
              <col id="ledger-amount-col" style="width:112px">
...
              <col id="ledger-estimated-interest-col" style="width:108px; display:none">
              <col id="ledger-actual-interest-col" style="width:116px; display:none">
              <col id="ledger-actions-col" style="width:108px">
...
                <th class="ta-c" id="ledger-actions-header" style="width:108px">Thao tác</th>
```

`static/ledger.js` — ô Tiết kiệm chỉ có Ngày tất toán rồi Trạng thái:

```javascript
    if (state.cat === 'Tiết kiệm') {
      var ngayTT = ngayTatToan(r);
      html += '<td class="cell-date cell-settlement-date">' +
        (ngayTT ? esc(ngayTT) : '<span class="muted">—</span>') + '</td>';
      var tt = trangThaiTatToan(r);
```

```javascript
    if (state.cat === 'Tiết kiệm' && state.expandedId === r.id) {
      html += '<tr class="edit-row detail-row"><td colspan="8">' + chiTietHTML(r) + '</td></tr>';
    }

    if (state.cat && state.editingId === r.id) {
      var colspanSua = state.cat === 'Tiết kiệm' ? 8 : 9;
```

```javascript
    if (footerLabel) {
      footerLabel.colSpan = laTietKiem ? 4 : 5;
      footerLabel.textContent = 'Tổng';
    }
```

```javascript
      : '<tr><td colspan="' + (state.cat === 'Tiết kiệm' ? '8' : (state.cat ? '9' : '8')) + '" class="empty"><b>Chưa có giao dịch nào</b>Bấm “Thêm giao dịch” hoặc đổi bộ lọc.</td></tr>';
```

`static/ledger.js` — `capNhatCotTietKiem()` chưa bật/tắt cột Ngày đáo hạn; hàng đợi
`buSungCotTrangThaiNeuThieu()` chưa chèn cột này khi template cũ; chuỗi tìm kiếm chưa gồm
`ngayDaoHan(r)`.

`static/ledger.css` — bề rộng cột và padding căn cho 8 cột:

```css
table.ledger.la-tiet-kiem thead th,
table.ledger.la-tiet-kiem tbody td { padding-left: 8px; padding-right: 8px; }
table.ledger.la-tiet-kiem col:first-child { width: 84px !important; }
table.ledger.la-tiet-kiem #ledger-settlement-date-col { width: 98px !important; }
table.ledger.la-tiet-kiem #ledger-status-col { width: 104px !important; }
table.ledger.la-tiet-kiem #ledger-amount-col { width: 100px !important; }
table.ledger.la-tiet-kiem #ledger-estimated-interest-col { width: 100px !important; }
table.ledger.la-tiet-kiem #ledger-actual-interest-col { width: 108px !important; }
table.ledger.la-tiet-kiem #ledger-actions-col { width: 100px !important; }
```

## 2. Nội dung sau khi sửa

`templates/sodautu.html` — thêm cột Ngày đáo hạn trước Ngày tất toán:

```html
              <col>
              <col id="ledger-due-date-col" style="width:98px; display:none">
              <col id="ledger-settlement-date-col" style="width:98px; display:none">
              <col id="ledger-status-col" style="width:104px; display:none">
```

```html
                <th>Tài sản &amp; chi tiết</th>
                <th id="ledger-due-date-header" style="display:none">Ngày đáo hạn</th>
                <th id="ledger-settlement-date-header" style="display:none">Ngày tất toán</th>
                <th id="ledger-status-header" style="display:none">Trạng thái</th>
```

```html
              <col id="ledger-amount-col" style="width:100px">
...
              <col id="ledger-estimated-interest-col" style="width:100px; display:none">
              <col id="ledger-actual-interest-col" style="width:108px; display:none">
              <col id="ledger-actions-col" style="width:100px">
...
                <th class="ta-c" id="ledger-actions-header" style="width:100px">Thao tác</th>
```

`static/ledger.js` — ô `Ngày đáo hạn` trên bảng ngay trước ô `Ngày tất toán`:

```javascript
    if (state.cat === 'Tiết kiệm') {
      var ngayDH = ngayDaoHan(r);
      html += '<td class="cell-date cell-due-date">' +
        (ngayDH ? esc(ngayDH) : '<span class="muted">—</span>') + '</td>';
      var ngayTT = ngayTatToan(r);
      html += '<td class="cell-date cell-settlement-date">' +
        (ngayTT ? esc(ngayTT) : '<span class="muted">—</span>') + '</td>';
      var tt = trangThaiTatToan(r);
```

`static/ledger.js` — thêm ngày đáo hạn vào chuỗi tìm kiếm:

```javascript
        r.institution_name, r.cash_source, r.cash_purpose, ngayHien(r.tx_date),
        trangThaiTatToan(r), ngayTatToan(r), ngayDaoHan(r)
      ].join(' ').toLowerCase();
```

`static/ledger.js` — `buSungCotTrangThaiNeuThieu()` tự chèn `<col>`/`<th>` Ngày đáo hạn trước
Ngày tất toán nếu template đang là bản cũ; `capNhatCotTietKiem()` bật/tắt theo kênh:

```javascript
    if (!$('#ledger-due-date-col')) {
      var colThanhDen = document.querySelector('#ledger-table colgroup');
      if (colThanhDen) {
        var colDen = document.createElement('col');
        colDen.id = 'ledger-due-date-col';
        colDen.style.width = '98px';
        colDen.style.display = 'none';
        var mocColDen = document.getElementById('ledger-settlement-date-col') || document.getElementById('ledger-status-col');
        if (mocColDen) colThanhDen.insertBefore(colDen, mocColDen);
        else if (colThanhDen.children.length >= 4) colThanhDen.insertBefore(colDen, colThanhDen.children[3]);
      }
    }
    if (!$('#ledger-due-date-header')) {
      var hangDauDen = document.querySelector('#ledger-table thead tr');
      if (hangDauDen) {
        var thDen = document.createElement('th');
        thDen.id = 'ledger-due-date-header';
        thDen.textContent = 'Ngày đáo hạn';
        thDen.style.display = 'none';
        var mocThDen = document.getElementById('ledger-settlement-date-header') || document.getElementById('ledger-status-header');
        if (mocThDen) hangDauDen.insertBefore(thDen, mocThDen);
        else if (hangDauDen.children.length >= 4) hangDauDen.insertBefore(thDen, hangDauDen.children[3]);
      }
    }
```

```javascript
      ['ledger-due-date-col', laTietKiem],
      ['ledger-due-date-header', laTietKiem],
      ['ledger-settlement-date-col', laTietKiem],
      ['ledger-settlement-date-header', laTietKiem],
      ['ledger-status-col', laTietKiem],
      ['ledger-status-header', laTietKiem],
```

`static/ledger.js` — bảng Tiết kiệm 9 cột: colspan chi tiết/sửa về 9, footer `Tổng` colspan 5:

```javascript
    if (state.cat === 'Tiết kiệm' && state.expandedId === r.id) {
      html += '<tr class="edit-row detail-row"><td colspan="9">' + chiTietHTML(r) + '</td></tr>';
    }

    if (state.cat && state.editingId === r.id) {
      var colspanSua = 9;
```

```javascript
    if (footerLabel) {
      footerLabel.colSpan = 5;
      footerLabel.textContent = 'Tổng';
    }
```

```javascript
      : '<tr><td colspan="' + (state.cat ? '9' : '8') + '" class="empty"><b>Chưa có giao dịch nào</b>Bấm “Thêm giao dịch” hoặc đổi bộ lọc.</td></tr>';
```

`static/ledger.css` — thêm bề rộng cho cột Ngày đáo hạn, giữ bảng 9 cột không tràn ngang:

```css
/* Căn lại bề rộng các cột của bảng Tiết kiệm (9 cột) để cột "Tài sản & chi tiết"
   vẫn đủ rộng mà bảng không phải cuộn ngang; áp dụng cả khi template cũ được JS bù cột. */
table.ledger.la-tiet-kiem thead th,
table.ledger.la-tiet-kiem tbody td { padding-left: 8px; padding-right: 8px; }
table.ledger.la-tiet-kiem col:first-child { width: 84px !important; }
table.ledger.la-tiet-kiem #ledger-due-date-col { width: 98px !important; }
table.ledger.la-tiet-kiem #ledger-settlement-date-col { width: 98px !important; }
table.ledger.la-tiet-kiem #ledger-status-col { width: 104px !important; }
table.ledger.la-tiet-kiem #ledger-amount-col { width: 100px !important; }
table.ledger.la-tiet-kiem #ledger-estimated-interest-col { width: 100px !important; }
table.ledger.la-tiet-kiem #ledger-actual-interest-col { width: 108px !important; }
table.ledger.la-tiet-kiem #ledger-actions-col { width: 100px !important; }
```

## 3. Thay đổi chi tiết

| Hạng mục | Trước | Sau |
|---|---|---|
| Cột trên bảng Tiết kiệm | 8 cột: `Ngày · Tài sản & chi tiết · Ngày tất toán · Trạng thái · Tổng tiền · Lãi dự tính · Lãi thực lãnh · Thao tác` | 9 cột: thêm `Ngày đáo hạn` ngay trước `Ngày tất toán` |
| Giá trị Ngày đáo hạn | Chỉ xem trong Chi tiết | `due_date` chọn tay nếu có; chưa có thì tự tính `tx_date + term_months` ở `Gửi mới`; còn lại `—` |
| Biểu mẫu | Đã có `Ngày đáo hạn` | Giữ nguyên thứ tự `Ngày đáo hạn` → `Hình thức tái tục` → `Ngày tất toán` → `Trạng thái` |
| Tìm kiếm | Không gồm ngày đáo hạn | Gõ `YYYY/MM/DD` của ngày đáo hạn cũng lọc được |
| Chân bảng / mở rộng | Footer `Tổng` colspan 4; chi tiết/sửa/rỗng colspan 8 | Colspan 5 / 9 |
| Bề rộng cột | 8 cột, padding ngang 8px | Thêm Ngày đáo hạn 98px, thu gọn Ngày tất toán/Trạng thái/Tổng tiền/Lãi dự tính/Lãi thực lãnh/Thao tác; cột Tài sản 159px (template cũ) / rộng hơn sau khi nạp template mới |
| Kênh khác | 9 cột | Không đổi; ẩn cả 3 cột `Ngày đáo hạn`, `Ngày tất toán`, `Trạng thái` |
| Backend / DB | — | Không sửa; dùng lại cột `due_date` và hàm `ngayDaoHan()` có sẵn |

## 4. Kiểm chứng

- `node --check static/ledger.js` → OK.
- `GET /sodautu/` (template mới): mỗi id `ledger-due-date-col`, `ledger-due-date-header`,
  `ledger-settlement-date-col`, `ledger-settlement-date-header`, `ledger-status-col`,
  `ledger-status-header` xuất hiện đúng 1 lần; thứ tự `Ngày đáo hạn` → `Ngày tất toán` →
  `Trạng thái`.
- Trình duyệt headless (cookie QA tạm, mock thêm `settlement_date` cho một sổ; chạy trên server
  5000 đang dùng template cũ nên kiểm luôn cơ chế tự bù cột), màn 1280px, kênh Tiết kiệm:

  | Kiểm tra | Kết quả |
  |---|---|
  | Tiêu đề bảng | `Ngày · Tài sản & chi tiết · Ngày đáo hạn · Ngày tất toán · Trạng thái · Tổng tiền · Lãi dự tính · Lãi thực lãnh · Thao tác` (9 cột) |
  | Mỗi dòng | 9 `<td>`, toạ độ khớp tiêu đề: Ngày 265, Tài sản 349, Ngày đáo hạn 508, Ngày tất toán 611, Trạng thái 719, Tổng tiền 823, Lãi dự tính 931, Lãi thực lãnh 1031, Thao tác 1139 |
  | Giá trị Ngày đáo hạn | `LD2620363737` có `due_date = 2027-01-22` → `2027/01/22`; `LD2620301362` chưa có `due_date` → tự tính `2027/01/23` |
  | Giá trị Ngày tất toán | `—` / `2026/12/20` (giả lập) |
  | Tràn ngang | `pageOverflow = 0`; `.table-wrap` client 990 = scroll 990 |
  | Chi tiết | colspan 9; ô `Ngày đáo hạn` disabled hiện `2027/01/22`; `Ngày tất toán` trống disabled |
  | Sửa | colspan 9; trường `Ngày đáo hạn` trước `Hình thức tái tục` trước `Ngày tất toán` |
  | Tìm `2027/01/23` | Còn đúng 1 dòng `LD2620301362` |
  | Sang `Cổ phiếu` | Ẩn cả 3 cột + bộ lọc, đủ 9 cột / 9 ô |
  | Quay lại `Tiết kiệm` | Hiện lại 9 cột, 2 dòng, không tràn ngang |
  | Console lỗi / Request lỗi | 0 / 0 |
  | Dữ liệu thật | Không ghi DB, vẫn 9 dòng |

- Ảnh: [anh/2026-12-17_18_cot-ngay-dao-han.png](anh/2026-12-17_18_cot-ngay-dao-han.png)

## 5. Ghi chú / việc còn lại

- Có sửa `templates/sodautu.html` nên cần **khởi động lại ứng dụng (`run_web.bat`)** để nạp
  template mới (9 cột, bề rộng cột Thao tác 100px), rồi **Ctrl+F5**. Trước đó chỉ **Ctrl+F5**
  bản vá JS vẫn bù được cột Ngày đáo hạn nhưng bề rộng cột Thao tác còn theo template cũ.
- Nếu chưa chạy `db/them_cot_settlement_date.sql` (của yêu cầu trước) thì vẫn cần chạy để lưu
  Ngày tất toán; cột Ngày đáo hạn không cần thêm SQL (đã có `due_date`).
- Giá trị Ngày đáo hạn tự tính thay đổi theo Ngày gửi + Kỳ hạn ở lệnh `Gửi mới` nếu chưa chọn
  tay; khi đã chọn tay trong biểu mẫu thì bảng hiển thị đúng ngày đã lưu.
