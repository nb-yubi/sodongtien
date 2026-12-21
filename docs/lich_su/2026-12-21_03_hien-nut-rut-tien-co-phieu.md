# Hiển thị nút Rút tiền ở menu Cổ phiếu

- **Thời gian:** 2026-12-21 08:15
- **Loại:** Điều chỉnh UI
- **Tệp liên quan:** `templates/sodautu.html`, `static/ledger.js`
- **Trạng thái:** Hoàn tất

## Yêu cầu (nguyên văn)

> chức năng rút tiền tôi chưa thấy

## 1. Nội dung trước khi sửa

Hành động `Rút tiền` đã có trong backend và trong danh sách hành động của form, nhưng ở màn hình Cổ phiếu không có nút hay mục nào hiện trực tiếp; người dùng phải bấm `+ Thêm giao dịch` rồi mới thấy `Rút tiền` trong ô chọn Hành động.

`templates/sodautu.html`:

```html
<div class="page-head__actions">
  <label class="theme-pick" title="Chọn màu giao diện">
    <svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><use href="#i-theme"></use></svg>
    <select class="theme-select" aria-label="Màu giao diện">
      <option value="sang">Sáng</option>
      <option value="toi">Tối</option>
    </select>
  </label>
  <button class="btn btn--primary" id="toggle-add-btn" type="button" hidden>+ Thêm giao dịch</button>
</div>
```

`static/ledger.js`:

```javascript
/* Chỉ cho phép thêm giao dịch khi đã chọn một kênh cụ thể. */
function capNhatNutThem() {
  var nut = $('#toggle-add-btn');
  if (!nut) return;
  var choPhep = !!state.cat;
  nut.hidden = !choPhep;
  if (!choPhep && !$('#inline-add-panel').hidden) dongFormThem();
}
```

```javascript
$('#toggle-add-btn').addEventListener('click', function () {
  if ($('#inline-add-panel').hidden) moFormThem();
  else dongFormThem();
});
```

## 2. Nội dung sau khi sửa

Thêm nút `Rút tiền` ở đầu trang `page-head__actions`, chỉ hiện khi đang ở menu Cổ phiếu; bấm vào mở form thêm giao dịch với sẵn `Loại đầu tư = Cổ phiếu`, `Hành động = Rút tiền` (chỉ còn Ngày, Hành động, Số tiền rút, Ghi chú).

`templates/sodautu.html`:

```html
<div class="page-head__actions">
  <label class="theme-pick" title="Chọn màu giao diện">
    <svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><use href="#i-theme"></use></svg>
    <select class="theme-select" aria-label="Màu giao diện">
      <option value="sang">Sáng</option>
      <option value="toi">Tối</option>
    </select>
  </label>
  <button class="btn btn--ghost" id="withdraw-stock-btn" type="button" hidden>Rút tiền</button>
  <button class="btn btn--primary" id="toggle-add-btn" type="button" hidden>+ Thêm giao dịch</button>
</div>
```

`static/ledger.js`:

```javascript
/* Chỉ cho phép thêm giao dịch khi đã chọn một kênh cụ thể. */
function capNhatNutThem() {
  var nut = $('#toggle-add-btn');
  if (!nut) return;
  var choPhep = !!state.cat;
  nut.hidden = !choPhep;
  if (!choPhep && !$('#inline-add-panel').hidden) dongFormThem();
  var nutRut = $('#withdraw-stock-btn');
  if (nutRut) nutRut.hidden = state.cat !== 'Cổ phiếu';
}
```

```javascript
$('#toggle-add-btn').addEventListener('click', function () {
  if ($('#inline-add-panel').hidden) moFormThem();
  else dongFormThem();
});
var nutRutCoPhieu = $('#withdraw-stock-btn');
if (nutRutCoPhieu) {
  nutRutCoPhieu.addEventListener('click', function () {
    moFormThem({ category: 'Cổ phiếu', action: 'Rút tiền' });
  });
}
```

Phiên bản nạp script tăng từ `?v=202612210810` lên `?v=202612210815`.

## 3. Thay đổi chi tiết

| Hạng mục | Trước | Sau |
|---|---|---|
| Nút ở đầu trang menu Cổ phiếu | Chỉ có `+ Thêm giao dịch` | Có thêm nút `Rút tiền` (ghost) |
| Hiển thị nút `Rút tiền` | Không có | Chỉ hiện khi `state.cat === 'Cổ phiếu'` |
| Bấm `Rút tiền` | — | Mở form thêm với sẵn Cổ phiếu + Rút tiền |
| Menu khác | — | Nút `Rút tiền` ẩn |

## 4. Kiểm chứng

- `node --check static/ledger.js` — không lỗi cú pháp.
- `.\\WPy64-3.13.12.0\\python\\python.exe -m unittest discover -s tests` — 20/20 test đạt.
- Cần khởi động lại `app.py` để nạp thay đổi backend trước đó và tải lại trang để thấy nút mới.
