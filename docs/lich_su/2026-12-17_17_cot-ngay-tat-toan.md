# Thêm cột "Ngày tất toán" trước cột Trạng thái (kênh Tiết kiệm)

- **Thời gian:** 2026-12-17 20:11
- **Loại:** Điều chỉnh UI
- **Tệp liên quan:** `templates/sodautu.html`, `static/ledger.js`, `static/ledger.css`, `sodautu.py`, `db/them_cot_settlement_date.sql`
- **Trạng thái:** Hoàn tất

## Yêu cầu (nguyên văn)

> trước cột trạng thái thêm cột ngày tất toán

Phạm vi: kênh **Kênh đầu tư → Tiết kiệm**. Cột `Ngày tất toán` đặt ngay trước `Trạng thái`
ở cả bảng lẫn biểu mẫu; người dùng chọn ngày bằng lịch (flatpickr) và lưu vào DB (cột
`settlement_date`); để trống hiển thị `—`.

## 1. Nội dung hiện tại (trước khi sửa)

`templates/sodautu.html` — bảng Tiết kiệm 7 cột, chưa có cột Ngày tất toán:

```html
              <col>
              <col id="ledger-status-col" style="width:128px; display:none">
              <col id="ledger-current-price-col" style="width:110px">
```

```html
                <th>Tài sản &amp; chi tiết</th>
                <th id="ledger-status-header" style="display:none">Trạng thái</th>
```

```html
              <col id="ledger-amount-col" style="width:132px">
...
              <col id="ledger-estimated-interest-col" style="width:128px; display:none">
              <col id="ledger-actual-interest-col" style="width:156px; display:none">
              <col id="ledger-actions-col" style="width:116px">
```

`static/ledger.js` — chưa có hàm `ngayTatToan`, biểu mẫu chỉ có `Trạng thái` sau
`Hình thức tái tục`:

```javascript
    html += truong('Hình thức tái tục', 'renewal_type', { ... });
    html += truong('Trạng thái', 'settlement_status', {
      nhom: 'tk', kieu: 'select',
```

```javascript
    d.tx_date = ngayISO(d.tx_date) || homNayISO();
    if ('due_date' in d) d.due_date = ngayISO(d.due_date) || null;
    if ('settlement_status' in d) {
```

```javascript
    if (state.cat === 'Tiết kiệm') {
      var tt = trangThaiTatToan(r);
      html += '<td class="cell-status">' + (tt
        ? '<span class="pill ' + (tt === 'Đã tất toán' ? 'pill--ok' : 'pill--warn') + '">' + esc(tt) + '</span>'
        : '<span class="muted">—</span>') + '</td>';
    }
```

```javascript
    if (state.cat === 'Tiết kiệm' && state.expandedId === r.id) {
      html += '<tr class="edit-row detail-row"><td colspan="7">' + chiTietHTML(r) + '</td></tr>';
    }

    if (state.cat && state.editingId === r.id) {
      var colspanSua = state.cat === 'Tiết kiệm' ? 7 : 9;
```

```javascript
    if (footerLabel) {
      footerLabel.colSpan = laTietKiem ? 3 : 5;
      footerLabel.textContent = 'Tổng';
    }
```

```javascript
      : '<tr><td colspan="' + (state.cat === 'Tiết kiệm' ? '7' : (state.cat ? '9' : '8')) + '" class="empty"><b>Chưa có giao dịch nào</b>Bấm “Thêm giao dịch” hoặc đổi bộ lọc.</td></tr>';
```

`static/ledger.css` — bảng Tiết kiệm 7 cột dùng `min-width: 860px`:

```css
/* Bảng Tiết kiệm có 7 cột nên cần ít bề ngang hơn: vừa khung ở màn 1280px, không phải cuộn ngang. */
table.ledger.la-tiet-kiem { min-width: 860px; }
```

`sodautu.py` — chưa dò/lưu cột `settlement_date`; `chuan_bi_ghi` chỉ xử lý
`due_date` và `settlement_status`; `meta` chỉ trả `co_due_date`, `co_settlement_status`.
DB chưa có cột `settlement_date`.

## 2. Nội dung sau khi sửa

`db/them_cot_settlement_date.sql` (tệp mới):

```sql
-- Cột ngày tất toán sổ tiết kiệm (người dùng chọn tay bằng lịch).
-- Chạy một lần trong Supabase -> SQL Editor, sau đó khởi động lại ứng dụng.

alter table public.investment_transactions
    add column if not exists settlement_date date;

comment on column public.investment_transactions.settlement_date is
    'Ngày tất toán sổ tiết kiệm do người dùng chọn tay (NULL = chưa nhập)';

notify pgrst, 'reload schema';
```

`templates/sodautu.html` — thêm cột Ngày tất toán trước Trạng thái, thu gọn bề rộng các
cột cố định để bảng 8 cột vẫn vừa khung:

```html
              <col>
              <col id="ledger-settlement-date-col" style="width:108px; display:none">
              <col id="ledger-status-col" style="width:112px; display:none">
              <col id="ledger-current-price-col" style="width:110px">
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
```

```html
                <th class="ta-c" id="ledger-actions-header" style="width:108px">Thao tác</th>
```

`static/ledger.js` — thêm hàm đọc ngày tất toán đã lưu:

```javascript
  /* Ngày tất toán sổ Tiết kiệm: ngày người dùng chọn tay (cột settlement_date);
     để trống thì hiển thị gạch ngang. */
  function ngayTatToan(r) {
    if (!r) return '';
    var daLuu = ngayISO(r.settlement_date);
    return daLuu ? ngayHien(daLuu) : '';
  }
```

`static/ledger.js` — thêm trường `Ngày tất toán` (lịch vạn niên) ngay trước `Trạng thái`:

```javascript
    html += truong('Ngày tất toán', 'settlement_date', {
      nhom: 'tk', giaTri: ngayTatToan(r), goiY: 'Chọn ngày', mono: true,
      tuSua: !!ngayISO(r.settlement_date),
      goiYDuoi: (state.meta && state.meta.co_settlement_date === false)
        ? 'Cần chạy db/them_cot_settlement_date.sql để lưu ngày tất toán' : ''
    });
    html += truong('Trạng thái', 'settlement_status', {
      nhom: 'tk', kieu: 'select',
```

`static/ledger.js` — `docForm()` gửi ISO hoặc `null` khi để trống:

```javascript
    if ('due_date' in d) d.due_date = ngayISO(d.due_date) || null;
    if ('settlement_date' in d) d.settlement_date = ngayISO(d.settlement_date) || null;
    if ('settlement_status' in d) {
```

`static/ledger.js` — gắn flatpickr và đánh dấu chọn tay khi nhập/xóa ngày:

```javascript
      } else if (el.dataset.f === 'settlement_date') {
        if (el.value.trim() && ngayISO(el.value)) el.dataset.tuSua = '1';
        else delete el.dataset.tuSua;
      } else if (el.dataset.f === 'settlement_status') {
```

```javascript
    $$('input[data-f="settlement_date"]', scope).forEach(function (inp) {
      flatpickr(inp, {
        dateFormat: 'Y/m/d', allowInput: true, disableMobile: true,
        onChange: function () {
          if (inp.value.trim()) inp.dataset.tuSua = '1';
          else delete inp.dataset.tuSua;
        }
      });
    });
```

`static/ledger.js` — ô `Ngày tất toán` trên bảng (trước pill `Trạng thái`) và thêm vào chuỗi tìm kiếm:

```javascript
    if (state.cat === 'Tiết kiệm') {
      var ngayTT = ngayTatToan(r);
      html += '<td class="cell-date cell-settlement-date">' +
        (ngayTT ? esc(ngayTT) : '<span class="muted">—</span>') + '</td>';
      var tt = trangThaiTatToan(r);
      html += '<td class="cell-status">' + (tt
        ? '<span class="pill ' + (tt === 'Đã tất toán' ? 'pill--ok' : 'pill--warn') + '">' + esc(tt) + '</span>'
        : '<span class="muted">—</span>') + '</td>';
    }
```

```javascript
        r.institution_name, r.cash_source, r.cash_purpose, ngayHien(r.tx_date),
        trangThaiTatToan(r), ngayTatToan(r)
      ].join(' ').toLowerCase();
```

`static/ledger.js` — tự bổ sung cột/tiêu đề Ngày tất toán nếu template đang là bản cũ, bật/tắt
theo kênh, tăng colspan lên 8 cột, footer `Tổng` colspan 4:

```javascript
    if (!$('#ledger-settlement-date-col')) {
      var colThanhNgay = document.querySelector('#ledger-table colgroup');
      if (colThanhNgay) {
        var colNgay = document.createElement('col');
        colNgay.id = 'ledger-settlement-date-col';
        colNgay.style.width = '108px';
        colNgay.style.display = 'none';
        var mocCol = document.getElementById('ledger-status-col');
        if (mocCol) colThanhNgay.insertBefore(colNgay, mocCol);
        else if (colThanhNgay.children.length >= 4) colThanhNgay.insertBefore(colNgay, colThanhNgay.children[3]);
      }
    }
    if (!$('#ledger-settlement-date-header')) {
      var hangDauNgay = document.querySelector('#ledger-table thead tr');
      if (hangDauNgay) {
        var thNgay = document.createElement('th');
        thNgay.id = 'ledger-settlement-date-header';
        thNgay.textContent = 'Ngày tất toán';
        thNgay.style.display = 'none';
        var mocTh = document.getElementById('ledger-status-header');
        if (mocTh) hangDauNgay.insertBefore(thNgay, mocTh);
        else if (hangDauNgay.children.length >= 4) hangDauNgay.insertBefore(thNgay, hangDauNgay.children[3]);
      }
    }
```

```javascript
      ['ledger-settlement-date-col', laTietKiem],
      ['ledger-settlement-date-header', laTietKiem],
      ['ledger-status-col', laTietKiem],
      ['ledger-status-header', laTietKiem],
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

```javascript
    if (state.cat === 'Tiết kiệm' && state.expandedId === r.id) {
      html += '<tr class="edit-row detail-row"><td colspan="8">' + chiTietHTML(r) + '</td></tr>';
    }

    if (state.cat && state.editingId === r.id) {
      var colspanSua = state.cat === 'Tiết kiệm' ? 8 : 9;
```

`static/ledger.css` — giữ bảng 8 cột vừa khung 990px ở màn 1280px, cột `Tài sản & chi tiết`
còn 222px (không bị bóp còn 125px):

```css
/* Bảng Tiết kiệm có 7 cột nên cần ít bề ngang hơn: vừa khung ở màn 1280px, không phải cuộn ngang. */
table.ledger.la-tiet-kiem { min-width: 860px; }

/* Căn lại bề rộng các cột của bảng Tiết kiệm (8 cột) để cột "Tài sản & chi tiết"
   vẫn đủ rộng mà bảng không phải cuộn ngang; áp dụng cả khi template cũ được JS bù cột. */
table.ledger.la-tiet-kiem #ledger-settlement-date-col { width: 108px !important; }
table.ledger.la-tiet-kiem #ledger-status-col { width: 112px !important; }
table.ledger.la-tiet-kiem #ledger-amount-col { width: 112px !important; }
table.ledger.la-tiet-kiem #ledger-estimated-interest-col { width: 108px !important; }
table.ledger.la-tiet-kiem #ledger-actual-interest-col { width: 116px !important; }
table.ledger.la-tiet-kiem #ledger-actions-col { width: 108px !important; }
```

`sodautu.py` — dò cột `settlement_date`, trả trong `meta`, lưu khi giao dịch Tiết kiệm:

```python
_co_settlement_date: bool | None = None

def co_settlement_date() -> bool:
    """Cột settlement_date có tồn tại không (xem db/them_cot_settlement_date.sql)."""
    global _co_settlement_date
    if _co_settlement_date is None:
        try:
            supabase.table(BANG).select("settlement_date").limit(1).execute()
            _co_settlement_date = True
        except Exception:
            _co_settlement_date = False
    return _co_settlement_date
```

```python
    if co_settlement_date():
        row["settlement_date"] = None
```

```python
        raw_ngay_tt = d.get("settlement_date")
        if raw_ngay_tt not in (None, ""):
            if not co_settlement_date():
                raise ValueError("Cần chạy db/them_cot_settlement_date.sql để lưu ngày tất toán.")
            try:
                row["settlement_date"] = dt.date.fromisoformat(
                    str(raw_ngay_tt).strip().replace("/", "-")
                ).isoformat()
            except ValueError as e:
                raise ValueError("Ngày tất toán không đúng định dạng YYYY-MM-DD.") from e
        elif co_settlement_date():
            row["settlement_date"] = None
```

```python
                    "co_settlement_status": co_settlement_status(),
                    "co_settlement_date": co_settlement_date(),
```

## 3. Thay đổi chi tiết

| Hạng mục | Trước | Sau |
|---|---|---|
| Cột trên bảng Tiết kiệm | `Ngày · Tài sản & chi tiết · Trạng thái · Tổng tiền · Lãi dự tính · Lãi thực lãnh · Thao tác` | Thêm `Ngày tất toán` ngay trước `Trạng thái` (8 cột) |
| Giá trị cột | — | Ngày chọn tay định dạng `YYYY/MM/DD`; trống hiển thị `—` |
| Trường trong biểu mẫu | — | `Ngày tất toán` (lịch flatpickr) nằm sau `Hình thức tái tục`, trước `Trạng thái`; mở Chi tiết bị khóa |
| Lưu DB | Chưa có cột | Lưu `settlement_date` (kiểu `date`); để trống gửi `null`; cột chưa có → báo cần chạy `db/them_cot_settlement_date.sql` |
| Tìm kiếm | Không gồm ngày tất toán | Gõ ngày `YYYY/MM/DD` vào ô tìm kiếm cũng lọc được |
| Chân bảng / mở rộng | Footer `Tổng` colspan 3, chi tiết/sửa/rỗng colspan 7 | Colspan 4 / 8 |
| Bề rộng cột | Tổng tiền 132, Lãi dự tính 128, Lãi thực lãnh 156, Thao tác 116 | 112 / 108 / 116 / 108; thêm Ngày tất toán 108, Trạng thái 112; cột Tài sản còn 222px ở màn 1280 |
| Kênh khác | 9 cột | Không đổi; ẩn cột Ngày tất toán + Trạng thái, đổi kênh reset bộ lọc |
| KPI / backend khác | — | Không đổi; không ảnh hưởng 5 thẻ KPI |
| Template cũ đang cache | — | JS tự chèn `<col>` + `<th>` Ngày tất toán trước Trạng thái |

## 4. Kiểm chứng

- `node --check static/ledger.js` → OK; `py_compile sodautu.py` → OK.
- Unit test `chuan_bi_ghi` (monkeypatch cột): `'2026-12-20'` → `'2026-12-20'`;
  `'2026/12/21'` → `'2026-12-21'`; `None`/`''` → `None`; kênh khác → `None`;
  `'20/12/2026'` → lỗi `"Ngày tất toán không đúng định dạng YYYY-MM-DD."`;
  thiếu cột → lỗi câu SQL; thiếu cột và để trống → không gửi khóa `settlement_date`.
- Flask test client (code mới, DB chưa chạy SQL): `GET /sodautu/api/data` →
  `meta.co_settlement_date = False`; `POST /sodautu/api/records` có `settlement_date`
  → HTTP 400 kèm thông báo `Cần chạy db/them_cot_settlement_date.sql để lưu ngày tất toán.`
- `GET /sodautu/` (template mới): mỗi id `ledger-settlement-date-col`,
  `ledger-settlement-date-header`, `ledger-status-col`, `ledger-status-header`, `status-filter`
  xuất hiện đúng 1 lần, thứ tự cột Ngày tất toán trước Trạng thái.
- Trình duyệt headless (cookie QA tạm, chặn ghi DB bằng mock request; chạy trên server 5000
  đang dùng template cũ nên cũng kiểm luôn cơ chế tự bù cột), màn 1280px, kênh Tiết kiệm:

  | Kiểm tra | Kết quả |
  |---|---|
  | Tiêu đề bảng | `Ngày · Tài sản & chi tiết · Ngày tất toán · Trạng thái · Tổng tiền · Lãi dự tính · Lãi thực lãnh · Thao tác` (8 cột) |
  | Mỗi dòng | 8 `<td>`, toạ độ khớp tiêu đề; `Ngày tất toán` ở x=579, `Trạng thái` x=691 |
  | Hiển thị ngày | Dòng có `settlement_date` giả lập `2026-12-20` → `2026/12/20`; dòng trống → `—` |
  | Tràn ngang | `pageOverflow = 0`; `.table-wrap` 990 = scroll 990; cột Tài sản rộng 222px |
  | Form Sửa | Có ô `Ngày tất toán` (input + flatpickr), đứng trước `Trạng thái`; sổ có ngày hiện đúng `2026/12/20`, `data-tu-sua = 1` |
  | Sửa ngày rồi lưu | Payload PATCH gửi `settlement_date: "2026-12-25"` |
  | Xóa trống rồi lưu | Payload PATCH gửi `settlement_date: null` |
  | Thêm mới chọn `2026/12/31` | Payload POST gửi `settlement_date: "2026-12-31"` cùng `settlement_status: "Đã tất toán"` |
  | Chi tiết | Ô `Ngày tất toán` bị `disabled`, hiện `2026/12/20`, colspan 8 |
  | Tìm kiếm `2026/12/20` | Còn đúng 1 dòng `LD2620301362` |
  | Sang `Cổ phiếu` | Ẩn cột Ngày tất toán + Trạng thái + bộ lọc, đủ 9 cột / 9 ô |
  | Quay lại `Tiết kiệm` | Hiện lại đủ 8 cột, bộ lọc reset, không tràn ngang |
  | Console lỗi / Request lỗi | 0 / 0 |
  | Dữ liệu thật | Vẫn 9 dòng, không tạo dòng `QA-…`; 2 sổ Tiết kiệm giữ nguyên `due_date`, `settlement_status`; `co_settlement_date = False` (chưa chạy SQL) |

- Ảnh:
  - [anh/2026-12-17_17_bang-cot-ngay-tat-toan.png](anh/2026-12-17_17_bang-cot-ngay-tat-toan.png)
  - [anh/2026-12-17_17_form-ngay-tat-toan.png](anh/2026-12-17_17_form-ngay-tat-toan.png)

## 5. Ghi chú / việc còn lại

- **Cần chạy `db/them_cot_settlement_date.sql` trong Supabase → SQL Editor**, sau đó khởi động
  lại ứng dụng (`run_web.bat`) để backend nhận cột mới (và nạp template mới), rồi **Ctrl+F5**.
  Trước khi chạy SQL, ô Ngày tất toán vẫn hiện nhưng lưu sẽ báo lỗi câu SQL; bảng hiển thị `—`.
- Cột `Ngày tất toán` chỉ lưu ngày người dùng chọn tay; không tự suy ra từ giao dịch `Rút gốc`
  hay Ngày đáo hạn, và không làm thay đổi 5 thẻ KPI.
- Giá trị mặc định của cột khi chưa nhập là `—`; muốn xóa ngày đã lưu chỉ cần xóa trống ô rồi lưu.
