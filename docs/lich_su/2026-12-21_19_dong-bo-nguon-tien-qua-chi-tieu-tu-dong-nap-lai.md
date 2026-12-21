# Nguồn tiền → Chi tiêu: tự nạp lại iframe Chi tiêu khi Nguồn tiền thay đổi và khi mở lại menu Chi tiêu

- **Thời gian:** 2026-12-21 20:45
- **Loại:** Sửa lỗi
- **Tệp liên quan:** `static/ledger.js`, `static/expense.js`, `templates/quanlychitieu.html`, `templates/sodautu.html`, `docs/3.quanlychitieu.md`
- **Trạng thái:** Hoàn tất

## Yêu cầu (nguyên văn)

> tôi chưa thấy đồng bộ qua menu chi tiêu

(Ảnh: menu **Nguồn tiền** có dòng `Rút ra` mục đích `Chi tiêu`, số tiền `-1.000.000 ₫`, ghi chú `Đã đồng bộ chi tiêu`.)

## 1. Nội dung hiện tại (trước khi sửa)

Dữ liệu đã được backend đồng bộ đúng (`cash.py::dong_bo_chi_tieu` tạo bản ghi `expense_transactions`: `Nạp tiền` / `Rút tiền cho Chi tiêu` / `+1.000.000 ₫` / `linked_cash_flow_id`). Tuy nhiên iframe **Chi tiêu** trong `templates/sodautu.html` chỉ được gán `src` ở lần mở đầu tiên và không được nạp lại khi:

- Người dùng thêm/sửa/xóa giao dịch ở Nguồn tiền (`cashflow.js` gửi `source-money-changed` → `ledger.js` chỉ gọi `baoNguonTienNapLai()`, không báo cho iframe Chi tiêu).
- Người dùng quay lại menu Chi tiêu sau khi iframe đã tải trước đó (`moChiTieu()` không gọi làm mới, khác với `moNguonTien()` có `baoNguonTienNapLai()`).

`static/ledger.js`:

```js
  function baoNguonTienNapLai() {
    var frame = $('#nguon-tien-frame');
    if (!frame || !frame.getAttribute('src')) return;
    try {
      if (frame.contentWindow) frame.contentWindow.postMessage({ type: 'refresh-source-money' }, '*');
    } catch (e) { /* bỏ qua */ }
  }
```

```js
      renderTatCa();
      baoNguonTienNapLai();
      if (state.cat === 'Cổ phiếu') return napGiaPhienTruoc();
```

```js
  function moChiTieu() {
    var khung = $('#chitieu-view');
    var main = $('#ledger-main');
    var frame = $('#chitieu-frame');
    var khungNguonTien = $('#nguon-tien-view');
    if (!khung || !main || !frame) return;
    if (dangMoFormThem()) { nhacLuuTruocKhiDoi(); return; }

    if (!frame.getAttribute('src')) frame.setAttribute('src', frame.dataset.src);
    main.hidden = true;
```

`static/expense.js`:

```js
  document.addEventListener('DOMContentLoaded', function () {
    ganSuKien();
    nap();
  });
```

`templates/quanlychitieu.html` / `templates/sodautu.html`:

```html
?v=202612212038
...
?embed=1&v=202612212038
...
<script src="{{ url_for('static', filename='ledger.js') }}?v=202612211030"></script>
```

## 2. Nội dung sau khi sửa

`static/ledger.js`:

```js
  function baoNguonTienNapLai() {
    var frame = $('#nguon-tien-frame');
    if (!frame || !frame.getAttribute('src')) return;
    try {
      if (frame.contentWindow) frame.contentWindow.postMessage({ type: 'refresh-source-money' }, '*');
    } catch (e) { /* bỏ qua */ }
  }

  function baoChiTieuNapLai() {
    var frame = $('#chitieu-frame');
    if (!frame || !frame.getAttribute('src')) return;
    try {
      if (frame.contentWindow) frame.contentWindow.postMessage({ type: 'refresh-expense' }, '*');
    } catch (e) { /* bỏ qua */ }
  }
```

```js
      renderTatCa();
      baoNguonTienNapLai();
      baoChiTieuNapLai();
      if (state.cat === 'Cổ phiếu') return napGiaPhienTruoc();
```

```js
    if (!frame.getAttribute('src')) frame.setAttribute('src', frame.dataset.src);
    else baoChiTieuNapLai();
    main.hidden = true;
```

`static/expense.js`:

```js
  document.addEventListener('DOMContentLoaded', function () {
    ganSuKien();
    nap();
    window.addEventListener('message', function (event) {
      if (!event.data || event.data.type !== 'refresh-expense') return;
      nap();
    });
  });
```

`templates/quanlychitieu.html` / `templates/sodautu.html`:

```html
?v=202612212045
...
?embed=1&v=202612212045
...
<script src="{{ url_for('static', filename='ledger.js') }}?v=202612212045"></script>
```

`docs/3.quanlychitieu.md` — bổ sung mô tả cơ chế tự nạp lại iframe Chi tiêu qua `postMessage` `refresh-expense`.

## 3. Thay đổi chi tiết

| Hạng mục | Trước | Sau |
|---|---|---|
| Thêm/sửa/xóa ở Nguồn tiền | Chỉ iframe Nguồn tiền tự nạp lại; iframe Chi tiêu giữ dữ liệu cũ | `ledger.js` gọi thêm `baoChiTieuNapLai()` → iframe Chi tiêu nhận `refresh-expense` và gọi `nap()` |
| Mở lại menu Chi tiêu | Nếu iframe đã có `src` thì không làm gì | Gọi `baoChiTieuNapLai()` để nạp lại dữ liệu mới nhất |
| `expense.js` | Không lắng nghe `message` | Lắng nghe `refresh-expense` → gọi `nap()` |
| Cache-busting | `?v=202612212038`, `ledger.js?v=202612211030` | `?v=202612212045`, `ledger.js?v=202612212045` |

## 4. Kiểm chứng

- Kiểm tra dữ liệu DB: `expense_transactions` đã có bản ghi `record_type=income`, `category=Nạp tiền`, `title=Rút tiền cho Chi tiêu`, `amount=1000000`, `linked_cash_flow_id=e358b9a5-fbda-4322-b2ed-6a46b94d2800`; `doc_rut_dau_tu()` trả về 1 khoản `Chi tiêu` và `tong_ngan_sach_chi_tieu = 1.000.000`.
- `node --check static/ledger.js` — không lỗi.
- `node --check static/expense.js` — không lỗi.
- `.\WPy64-3.13.12.0\python\python.exe -m unittest discover -s tests` — 26/26 test đạt.

## 5. Ghi chú / việc còn lại

- Cần khởi động lại `app.py` và tải lại trang (Ctrl+F5) để iframe tải `expense.js?v=202612212045` (bản có lắng nghe `refresh-expense`) và `ledger.js?v=202612212045`.
