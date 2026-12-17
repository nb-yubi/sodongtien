# Thêm cột Trạng thái, lọc/tìm theo trạng thái và bỏ "Mã số TK" ở bảng Tiết kiệm

- **Thời gian:** 2026-12-17 19:33
- **Loại:** Điều chỉnh UI
- **Tệp liên quan:** `templates/sodautu.html`, `static/ledger.js`
- **Trạng thái:** Hoàn tất

## Yêu cầu (nguyên văn)

> 1. Cho chức năng tra tìm theo trạng thái
> 2. UI hiển thị thêm cột Trạng thái
> 3.Bỏ thông tin Mã số tài khoản ( dòng chữ tôi ngạch bỏ)

(Ảnh người dùng gửi kèm: bảng Tiết kiệm, chữ "Trạng thái" ghi trên vùng bộ lọc và vùng
tiêu đề bảng, gạch đỏ đoạn `· Mã số TK LD2620363737` / `· Mã số TK LD2620301362` trong
dòng mô tả của cột `Tài sản & chi tiết`.)

Phạm vi: chỉ **Kênh đầu tư → Tiết kiệm**.

## 1. Nội dung hiện tại (trước khi sửa)

`templates/sodautu.html` — thanh bộ lọc chỉ có lọc theo hành động; bảng không có cột Trạng thái:

```html
            <select id="action-filter" aria-label="Lọc theo hành động">
              <option value="">Mọi hành động</option>
            </select>
```

```html
              <col style="width:92px">
              <col id="ledger-category-col" style="width:120px">
              <col>
              <col id="ledger-current-price-col" style="width:110px">
```

```html
                <th>Tài sản &amp; chi tiết</th>
                <th class="ta-r" id="ledger-current-price-header">Giá hiện tại</th>
```

`static/ledger.js` — chưa có `state.status`; tìm kiếm chưa gồm trạng thái:

```javascript
    cat: '',
    search: '',
    action: '',
    sort: 'date-desc',
```

```javascript
      if (state.cat && r.category !== state.cat) return false;
      if (state.action && r.action !== state.action) return false;
      if (tu && String(r.tx_date || '') < tu) return false;
      if (den && String(r.tx_date || '') > den) return false;
      if (!q) return true;
      var kho = [
        r.asset, r.category, r.action, r.detail_summary, r.note,
        r.institution_name, r.cash_source, r.cash_purpose, ngayHien(r.tx_date)
      ].join(' ').toLowerCase();
```

`static/ledger.js` — dòng mô tả cột `Tài sản & chi tiết` tự nối thêm "Mã số TK …":

```javascript
    if (r.category === 'Tiết kiệm' && so(r.actual_interest) > 0 && moTa.indexOf('lãi thực lãnh') < 0) {
      moTa = (moTa ? moTa + ' · ' : '') + 'lãi thực lãnh ' + tien(so(r.actual_interest));
    }
    if (r.category === 'Tiết kiệm') {
      moTa = (moTa ? moTa + ' · ' : '') + 'Mã số TK ' + (r.asset || '—');
    }
    html += '<td class="cell-asset"><b>' + esc(r.asset) + ' · ' + esc(r.action) + '</b>' +
```

`static/ledger.js` — bảng Tiết kiệm chỉ có 6 cột (footer "Tổng" colspan 2, dòng rỗng/chi
tiết/sửa colspan 6):

```javascript
    var footerLabel = document.querySelector('#ledger-table tfoot td');
    if (footerLabel) {
      footerLabel.colSpan = laTietKiem ? 2 : 5;
      footerLabel.textContent = 'Tổng';
    }
```

```javascript
      : '<tr><td colspan="' + (state.cat === 'Tiết kiệm' ? '6' : (state.cat ? '9' : '8')) + '" class="empty"><b>Chưa có giao dịch nào</b>Bấm “Thêm giao dịch” hoặc đổi bộ lọc.</td></tr>';
```

```javascript
    if (state.cat === 'Tiết kiệm' && state.expandedId === r.id) {
      html += '<tr class="edit-row detail-row"><td colspan="6">' + chiTietHTML(r) + '</td></tr>';
    }

    if (state.cat && state.editingId === r.id) {
      var colspanSua = state.cat === 'Tiết kiệm' ? 6 : 9;
```

## 2. Nội dung sau khi sửa

`templates/sodautu.html` — thêm bộ lọc trạng thái vào thanh bộ lọc (ẩn mặc định, chỉ hiện ở
kênh Tiết kiệm):

```html
            <select id="status-filter" aria-label="Lọc theo trạng thái" style="display:none">
              <option value="">Mọi trạng thái</option>
              <option value="Chưa tất toán">Chưa tất toán</option>
              <option value="Đã tất toán">Đã tất toán</option>
            </select>
```

`templates/sodautu.html` — thêm cột Trạng thái ngay sau cột `Tài sản & chi tiết`:

```html
              <col style="width:92px">
              <col id="ledger-category-col" style="width:120px">
              <col>
              <col id="ledger-status-col" style="width:128px; display:none">
              <col id="ledger-current-price-col" style="width:110px">
```

```html
                <th>Tài sản &amp; chi tiết</th>
                <th id="ledger-status-header" style="display:none">Trạng thái</th>
                <th class="ta-r" id="ledger-current-price-header">Giá hiện tại</th>
```

`static/ledger.js` — thêm `state.status`:

```javascript
    cat: '',
    search: '',
    action: '',
    status: '',
    sort: 'date-desc',
```

`static/ledger.js` — `locVaSapXep()` lọc theo trạng thái và thêm trạng thái vào chuỗi tìm kiếm
của ô search:

```javascript
      if (state.cat && r.category !== state.cat) return false;
      if (state.action && r.action !== state.action) return false;
      if (state.cat === 'Tiết kiệm' && state.status && trangThaiTatToan(r) !== state.status) return false;
      if (tu && String(r.tx_date || '') < tu) return false;
      if (den && String(r.tx_date || '') > den) return false;
      if (!q) return true;
      var kho = [
        r.asset, r.category, r.action, r.detail_summary, r.note,
        r.institution_name, r.cash_source, r.cash_purpose, ngayHien(r.tx_date),
        trangThaiTatToan(r)
      ].join(' ').toLowerCase();
```

`static/ledger.js` — bỏ đoạn nối "Mã số TK …" trong dòng mô tả và thêm ô cột Trạng thái
(pill màu) sau ô `cell-asset`:

```javascript
    if (r.category === 'Tiết kiệm' && so(r.actual_interest) > 0 && moTa.indexOf('lãi thực lãnh') < 0) {
      moTa = (moTa ? moTa + ' · ' : '') + 'lãi thực lãnh ' + tien(so(r.actual_interest));
    }
    html += '<td class="cell-asset"><b>' + esc(r.asset) + ' · ' + esc(r.action) + '</b>' +
      (moTa ? '<div class="chi-tiet">' + esc(moTa) + '</div>' : '') +
      (r.note ? '<div class="ghi-chu">' + esc(r.note) + '</div>' : '') + '</td>';

    if (state.cat === 'Tiết kiệm') {
      var tt = trangThaiTatToan(r);
      html += '<td class="cell-status">' + (tt
        ? '<span class="pill ' + (tt === 'Đã tất toán' ? 'pill--ok' : 'pill--warn') + '">' + esc(tt) + '</span>'
        : '<span class="muted">—</span>') + '</td>';
    }
```

`static/ledger.js` — `capNhatCotTietKiem()` bật/tắt cột + bộ lọc Trạng thái theo kênh (đổi
sang kênh khác thì tự ẩn và reset bộ lọc):

```javascript
      ['ledger-status-col', laTietKiem],
      ['ledger-status-header', laTietKiem],
```

```javascript
    var boLocTrangThai = $('#status-filter');
    if (boLocTrangThai) {
      boLocTrangThai.style.display = laTietKiem ? '' : 'none';
      if (!laTietKiem) {
        state.status = '';
        boLocTrangThai.value = '';
      }
    }
```

`static/ledger.js` — cập nhật colspan cho bảng Tiết kiệm 7 cột và gắn sự kiện bộ lọc:

```javascript
    var footerLabel = document.querySelector('#ledger-table tfoot td');
    if (footerLabel) {
      footerLabel.colSpan = laTietKiem ? 3 : 5;
      footerLabel.textContent = 'Tổng';
    }
```

```javascript
      : '<tr><td colspan="' + (state.cat === 'Tiết kiệm' ? '7' : (state.cat ? '9' : '8')) + '" class="empty"><b>Chưa có giao dịch nào</b>Bấm “Thêm giao dịch” hoặc đổi bộ lọc.</td></tr>';
```

```javascript
    if (state.cat === 'Tiết kiệm' && state.expandedId === r.id) {
      html += '<tr class="edit-row detail-row"><td colspan="7">' + chiTietHTML(r) + '</td></tr>';
    }

    if (state.cat && state.editingId === r.id) {
      var colspanSua = state.cat === 'Tiết kiệm' ? 7 : 9;
```

```javascript
    var boLocTrangThai = $('#status-filter');
    if (boLocTrangThai) boLocTrangThai.addEventListener('change', function (e) {
      state.status = e.target.value;
      renderBang();
    });
```

## 3. Thay đổi chi tiết

| Hạng mục | Trước | Sau |
|---|---|---|
| Tra tìm theo trạng thái | Chỉ lọc theo hành động + search không gồm trạng thái | Thêm dropdown `#status-filter` (`Mọi trạng thái` / `Chưa tất toán` / `Đã tất toán`) ở thanh bộ lọc, chỉ hiện ở kênh Tiết kiệm; gõ `đã tất toán` / `chưa tất toán` vào ô tìm kiếm cũng lọc được |
| Cột Trạng thái ở bảng | Không có | Có cột `Trạng thái` ngay sau `Tài sản & chi tiết`, hiển thị pill `Chưa tất toán` (vàng) / `Đã tất toán` (xanh); chỉ hiện ở kênh Tiết kiệm |
| Giá trị cột Trạng thái | — | Dùng đúng `trangThaiTatToan(r)` như form: ưu tiên giá trị chọn tay, chưa chọn thì tự tính |
| Dòng `Mã số TK …` trong ô Tài sản & chi tiết | Có nối thêm `· Mã số TK LD…` | Đã bỏ; tên sổ vẫn nằm ở dòng đậm `LD… · Gửi mới` |
| Cột `Mã số TK` trong form | Có | Giữ nguyên (chỉ bỏ dòng chữ lặp lại trong bảng) |
| Bảng các kênh khác | 9 cột | Không đổi (cột/bộ lọc Trạng thái bị ẩn, đổi kênh thì reset bộ lọc) |
| Dòng rỗng / mở chi tiết / sửa giao dịch ở Tiết kiệm | `colspan="6"` | `colspan="7"`; footer `Tổng` colspan 3 |
| CSS | — | Không sửa; dùng class `.pill`, `.pill--ok`, `.pill--warn` có sẵn |

## 4. Kiểm chứng

- `node --check static/ledger.js` → syntax OK.
- Kiểm thử trình duyệt thật (headless, cookie phiên QA tạm) trên bản chạy thử mã nguồn mới
  ở cổng 5001 (không đụng tiến trình đang chạy ở 5000), trang `/sodautu/` → **Tiết kiệm**:

  | Kiểm tra | Kết quả |
  |---|---|
  | Tiêu đề cột hiển thị | `Ngày`, `Tài sản & chi tiết`, `Trạng thái`, `Tổng tiền`, `Lãi dự tính`, `Lãi thực lãnh`, `Thao tác` (7 cột) |
  | Mỗi dòng dữ liệu | 7 ô `<td>`; pill `Chưa tất toán` / (giả lập) `Đã tất toán` |
  | Bộ lọc Trạng thái | Hiển thị ở kênh Tiết kiệm, 3 lựa chọn: rỗng, `Chưa tất toán`, `Đã tất toán` |
  | Lọc `Đã tất toán` | Còn 1 dòng `LD2620301362 · Gửi mới` (dữ liệu giả lập) |
  | Lọc `Chưa tất toán` | Còn 1 dòng `LD2620363737 · Gửi mới` |
  | Lọc `Mọi trạng thái` | Còn 2 dòng |
  | Gõ `đã tất toán` vào ô tìm kiếm | Còn 1 dòng `LD2620301362 · Gửi mới` |
  | Gõ `chưa tất toán` vào ô tìm kiếm | Còn 1 dòng `LD2620363737 · Gửi mới` |
  | Dòng `Mã số TK …` trong bảng | Đã biến mất (`hasMaSoTK = false`) |
  | Mở chi tiết / mở Sửa | `colspan="7"` |
  | Sang kênh `Cổ phiếu` | Ẩn cột + bộ lọc Trạng thái; vẫn đủ 9 cột, 9 ô mỗi dòng |
  | Quay lại `Tiết kiệm` | Cột + bộ lọc hiện lại, bộ lọc reset về `Mọi trạng thái`, 2 dòng |
  | Console lỗi / Request lỗi | 0 / 0 |
  | Dữ liệu thật | Không ghi DB (vẫn 9 dòng); giá trị `Đã tất toán` khi test là giả lập qua phản hồi GET của trình duyệt test |

- Ảnh: [anh/2026-12-17_14_cot-trang-thai-va-bo-loc.png](anh/2026-12-17_14_cot-trang-thai-va-bo-loc.png)

## 5. Ghi chú / việc còn lại

- Lần này có sửa `templates/sodautu.html` (không chỉ JS), nên **phải khởi động lại ứng dụng**
  (`run_web.bat`) để nạp template mới, sau đó **Ctrl+F5**.
- Ảnh chụp minh họa có dòng `Đã tất toán` là do trình duyệt test giả lập phản hồi
  `settlement_status = 'Đã tất toán'`; dữ liệu thật chỉ hiện `Chưa tất toán` cho đến khi bạn
  chạy `db/them_cot_settlement_status.sql` và chọn tay trạng thái.
- Bộ lọc Trạng thái dùng đúng giá trị hiển thị của cột (kể cả trạng thái chọn tay).
- Bảng có thêm 1 cột nên ở màn hình hẹp sẽ cuộn ngang nhiều hơn trước; CSS giữ nguyên.
