# Xóa menu `Dòng tiền` và `Tất cả tài sản`

- **Thời gian:** 2026-12-26 08:51
- **Loại:** Điều chỉnh UI
- **Tệp liên quan:** `templates/sodautu.html`, `templates/quanlychitieu.html`, `templates/baocaoloilocophieu.html`, `templates/bc_banggia.html`, `templates/quanlydongtien.html`, `static/ledger.js`, `specs/spec-menu-chi-tieu.md`
- **Trạng thái:** Hoàn tất

## Yêu cầu (nguyên văn)

> bạn xóa menu dòng tiền và tất cả tài sản giúp tôi

## 1. Nội dung hiện tại (trước khi sửa)

`templates/sodautu.html` — menu `Tất cả tài sản` và `Dòng tiền`:

```html
    <nav class="rail__group" id="rail-categories">
      <button class="rail__item is-active" type="button" data-cat="">
        <span>Tất cả tài sản</span><span class="rail__count" data-count="all">0</span>
      </button>

      <div class="rail__nav" data-rail-nav>
        ...
          <button class="rail__item" type="button" data-cat="Cổ phiếu">
```

```html
          <a class="rail__item" href="{{ url_for('bc_banggia.trang_chu') }}"><span>Bảng giá</span></a>
          <a class="rail__item" href="{{ url_for('cash.trang_chu') }}" data-report-view="cash"><span>Dòng tiền</span></a>
```

```html
          <h1 id="ledger-page-title">SỔ TIẾT KIỆM</h1>
```

`static/ledger.js`:

```javascript
  var state = {
    ...
    cat: '',
```

Menu `Dòng tiền` còn xuất hiện ở:

- `templates/quanlychitieu.html`: `<a class="rail__item" href="{{ url_for('cash.trang_chu') }}" data-report-view="cash"><span>Dòng tiền</span></a>`
- `templates/baocaoloilocophieu.html`: `<a class="rail__item" href="{{ url_for('cash.trang_chu') }}" data-report-view="cash"><span>Dòng tiền</span></a>` và `<a class="rail__link" href="{{ url_for('cash.trang_chu') }}">Quản lý dòng tiền <span aria-hidden="true">→</span></a>`
- `templates/bc_banggia.html`: `<a class="rail__item" href="{{ url_for('cash.trang_chu') }}" data-report-view="cash"><span>Dòng tiền</span></a>` và `<a class="rail__link" href="{{ url_for('cash.trang_chu') }}">Quản lý dòng tiền <span aria-hidden="true">→</span></a>`
- `templates/quanlydongtien.html`: `<a class="rail__item is-active" href="{{ url_for('cash.trang_chu') }}" aria-current="page" data-report-view="cash"><span>Dòng tiền</span></a>`

## 2. Nội dung sau khi sửa

`templates/sodautu.html` — xóa menu `Tất cả tài sản`, mặc định chọn `Cổ phiếu`:

```html
    <nav class="rail__group" id="rail-categories">
      <div class="rail__nav" data-rail-nav>
        ...
          <button class="rail__item is-active" type="button" data-cat="Cổ phiếu">
```

```html
          <a class="rail__item" href="{{ url_for('bc_banggia.trang_chu') }}"><span>Bảng giá</span></a>
```

```html
          <h1 id="ledger-page-title">CỔ PHIẾU</h1>
```

```html
<script src="{{ url_for('static', filename='ledger.js') }}?v=202612260900"></script>
```

`static/ledger.js`:

```javascript
  var state = {
    ...
    cat: 'Cổ phiếu',
```

- `quanlychitieu.html`, `baocaoloilocophieu.html`, `bc_banggia.html`, `quanlydongtien.html`: đã bỏ mục `Dòng tiền` khỏi nhóm `Báo cáo`; bỏ liên kết `Quản lý dòng tiền →` ở nhóm `Màn hình` của `baocaoloilocophieu.html` và `bc_banggia.html`.
- `specs/spec-menu-chi-tieu.md`: nhóm `Báo cáo` còn `Cổ phiếu`, `Bảng giá`.

## 3. Thay đổi chi tiết

| Hạng mục | Trước | Sau |
|---|---|---|
| Menu `Tất cả tài sản` ở Sổ đầu tư | Có, là mục mặc định | Đã xóa |
| Kênh mặc định khi mở Sổ đầu tư | `Tất cả tài sản` (`cat = ''`) | `Cổ phiếu` (`cat = 'Cổ phiếu'`) |
| Tiêu đề mặc định Sổ đầu tư | `SỔ TIẾT KIỆM` | `CỔ PHIẾU` |
| Menu con `Dòng tiền` (nhóm Báo cáo) | Có ở Sổ đầu tư, Chi tiêu, Báo cáo lời lỗ CP, Bảng giá, trang Dòng tiền | Đã xóa ở tất cả các trang |
| Liên kết `Quản lý dòng tiền →` | Có ở Báo cáo lời lỗ CP, Bảng giá | Đã xóa |
| Trang/route `/sodautu/dong-tien` | Có | Vẫn giữ (dùng cho menu `Nguồn tiền`/iframe), chỉ bỏ menu `Dòng tiền` |

## 4. Kiểm chứng

- Render thử các trang bằng Flask test client (đã đặt phiên): `/sodautu/`, `/sodautu/chi-tieu/`, `/sodautu/bang-gia/`, `/sodautu/dong-tien/` đều trả 200, không còn chuỗi `Tất cả tài sản`, `data-report-view="cash"`, `Quản lý dòng tiền`.
- `node --check static/ledger.js` → hợp lệ.

## 5. Ghi chú / việc còn lại

- Trang Quản lý dòng tiền vẫn truy cập được qua URL trực tiếp và vẫn là nội dung nhúng của menu `Nguồn tiền`.
- Nếu muốn mặc định mở Sổ đầu tư ở kênh `Tiết kiệm` thay vì `Cổ phiếu`, chỉ cần đổi `cat` trong `static/ledger.js`, tiêu đề `<h1>` và class `is-active` trong `templates/sodautu.html`.
