# Thêm tiêu đề + chuyển đổi nền đầu trang Phân quyền và bỏ nút Xuất CSV, Tải lại

- **Thời gian:** 2026-12-27 20:24
- **Loại:** Điều chỉnh UI
- **Tệp liên quan:** `templates/phanquyen.html`, `static/phanquyen.css`, `static/phanquyen.js`
- **Trạng thái:** Hoàn tất

## Yêu cầu (nguyên văn)

> điều chỉnh như hình [Image 1]

Diễn giải theo ảnh màn hình Phân Quyền Hệ Thống (đang mở nhúng trong Sổ Đầu Tư, nền tối):

1. **`thêm tên menu`** — đầu vùng nội dung đang trống, cần thêm tiêu đề `PHÂN QUYỀN HỆ THỐNG` phía trên 4 thẻ thống kê.
2. **`thêm chuyển đổi nền`** — cần nút chọn giao diện Sáng/Tối ở góc phải đầu trang (trong ảnh thanh topbar bị ẩn khi nhúng iframe nên không có chuyển đổi nền).
3. **Gạch đỏ `X` trên `Xuất CSV` và `Tải lại`, kèm chú thích `xóa`** — bỏ hai nút này khỏi thanh công cụ; giữ nguyên nút `+ Thêm tài khoản` và các icon sửa tài khoản trong cột `THAO TÁC`.

## 1. Nội dung trước khi sửa

### HTML — `templates/phanquyen.html`

Chưa có khối tiêu đề đầu trang; nút chuyển đổi nền nằm trong topbar (bị ẩn khi nhúng):

```html
    <div class="topbar__spacer"></div>
    <label class="theme-pick" title="Chọn màu giao diện">
      <svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79Z"/></svg>
      <select class="theme-select" aria-label="Màu giao diện">
        <option value="sang">Sáng</option>
        <option value="toi">Tối</option>
      </select>
    </label>
    <div class="user-chip">
```

```html
  <main class="workspace pq-page">
    <!-- Tầng thống kê riêng của màn hình Phân quyền -->
    <section class="pq-stats" aria-label="Thống kê phân quyền">
```

Thanh công cụ có thêm 2 nút:

```html
          <button class="btn btn--primary btn--sm" id="pq-open-create" type="button" hidden>+ Thêm tài khoản</button>
          <button class="btn btn--ghost btn--sm" id="pq-export-btn" type="button" hidden>Xuất CSV</button>
          <button class="btn btn--ghost btn--sm" id="pq-reload-btn" type="button">Tải lại</button>
        </div>
```

Cache:

```html
<link rel="stylesheet" href="{{ url_for('static', filename='phanquyen.css') }}?v=202612271945">
...
<script src="{{ url_for('static', filename='phanquyen.js') }}?v=202612271945"></script>
```

### JS — `static/phanquyen.js`

```js
    var nutTao = $('#pq-open-create');
    if (nutTao) nutTao.hidden = !coQuyenThaoTac('can_create');
    var nutXuat = $('#pq-export-btn');
    if (nutXuat) nutXuat.hidden = !coQuyenThaoTac('can_export');
  }
```

```js
    $('#pq-reload-btn').addEventListener('click', function () {
      if (chanViChuaLuu()) return;
      taiDuLieu(true);
    });
    $('#pq-open-create').addEventListener('click', moTaoMoi);
    $('#pq-export-btn').addEventListener('click', function () {
      if (!coQuyenThaoTac('can_export') || chanViChuaLuu()) return;
      window.location.href = GOC + 'api/export';
    });
```

### CSS — `static/phanquyen.css`

```css
.pq-head h1 {
  margin-top: 8px;
}
```

```css
@media (max-width: 720px) {
  .pq-stats { grid-template-columns: 1fr; }
```

## 2. Nội dung sau khi sửa

### HTML — `templates/phanquyen.html`

Bỏ nút chuyển đổi nền khỏi topbar (tránh trùng trên trang đứng riêng), thêm khối đầu trang có tiêu đề menu và nút chuyển đổi nền dùng chung `theme-select`:

```html
    <div class="topbar__spacer"></div>
    <div class="user-chip">
```

```html
  <main class="workspace pq-page">
    <div class="page-head pq-head">
      <div>
        <h1>PHÂN QUYỀN HỆ THỐNG</h1>
      </div>
      <div class="page-head__actions">
        <label class="theme-pick" title="Chọn màu giao diện">
          <svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79Z"/></svg>
          <select class="theme-select" aria-label="Màu giao diện">
            <option value="sang">Sáng</option>
            <option value="toi">Tối</option>
          </select>
        </label>
      </div>
    </div>

    <!-- Tầng thống kê riêng của màn hình Phân quyền -->
    <section class="pq-stats" aria-label="Thống kê phân quyền">
```

Bỏ hai nút `Xuất CSV` và `Tải lại`:

```html
          <button class="btn btn--primary btn--sm" id="pq-open-create" type="button" hidden>+ Thêm tài khoản</button>
        </div>
```

Cache:

```html
<link rel="stylesheet" href="{{ url_for('static', filename='phanquyen.css') }}?v=202612272023">
...
<script src="{{ url_for('static', filename='phanquyen.js') }}?v=202612272023"></script>
```

### JS — `static/phanquyen.js`

Bỏ đoạn ẩn/hiện nút xuất:

```js
    var nutTao = $('#pq-open-create');
    if (nutTao) nutTao.hidden = !coQuyenThaoTac('can_create');
  }
```

Bỏ sự kiện của hai nút đã xóa:

```js
    $('#pq-open-create').addEventListener('click', moTaoMoi);

    $('#pq-user-list').addEventListener('click', function (e) {
```

### CSS — `static/phanquyen.css`

```css
.pq-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
}

.pq-head h1 {
  margin: 0;
}

.pq-head .theme-pick .icon {
  width: 15px;
  height: 15px;
  flex: 0 0 auto;
  fill: none;
  stroke: currentColor;
  stroke-width: 1.75;
  stroke-linecap: round;
  stroke-linejoin: round;
}

.pq-head .workspace__lead {
```

```css
@media (max-width: 720px) {
  .pq-head { flex-direction: column; align-items: stretch; gap: 12px; }
  .pq-stats { grid-template-columns: 1fr; }
```

- Bổ sung kích thước cho `.pq-head .theme-pick .icon` vì trang Phân quyền không nạp `ledger.css` (nơi định nghĩa `.icon`); tránh SVG phóng to che tiêu đề trên mobile.

## 3. Thay đổi chi tiết

| Hạng mục | Trước | Sau |
|---|---|---|
| Tiêu đề đầu trang | Không có | `PHÂN QUYỀN HỆ THỐNG` |
| Chuyển đổi nền khi nhúng iframe | Không có (topbar bị ẩn) | Nút `Sáng/Tối` ở góc phải đầu trang, dùng `theme-select` |
| Trang đứng riêng `/phan-quyen/` | 1 nút chuyển đổi nền trên topbar | 1 nút chuyển đổi nền ở đầu trang, không trùng |
| Thanh công cụ | `+ Thêm tài khoản`, `Xuất CSV`, `Tải lại` | Chỉ còn `+ Thêm tài khoản` |
| Icon sửa tài khoản cột `THAO TÁC` | Có | Giữ nguyên, vẫn mở ngăn kéo sửa |
| Cache | `phanquyen.css/js?v=202612271945` | `phanquyen.css/js?v=202612272023` |

- Không đổi dữ liệu, API, route `/phan-quyen/api/export` hay quyền; chỉ bỏ nút giao diện và thêm tiêu đề/chuyển đổi nền.

## 4. Kiểm chứng

- Trình duyệt headless (Chromium), tài khoản `pb.ngocbich`:
  - `/sodautu/` → bấm menu `Phân Quyền Hệ Thống` (iframe `/phan-quyen/?embed=1`):
    - Có tiêu đề `PHÂN QUYỀN HỆ THỐNG`; 1 nút chuyển đổi nền trong đầu trang; topbar vẫn ẩn.
    - Đổi `Sáng` → `Tối`: iframe có `data-theme="dark"` và trang cha cũng chuyển nền tối; đổi lại `Sáng` hoạt động.
    - Không còn `#pq-export-btn`, `#pq-reload-btn`; thanh công cụ chỉ còn `+ Thêm tài khoản`.
    - Vẫn còn 3 icon sửa tài khoản; bấm icon mở được ngăn kéo sửa tài khoản.
    - Mobile 390px: tiêu đề và nút chuyển đổi nền hiển thị gọn, không tràn ngang.
  - Trang đứng riêng `/phan-quyen/`: có tiêu đề, đúng 1 nút chuyển đổi nền (ở đầu trang), không còn nút `Xuất CSV`/`Tải lại`.
  - Không lỗi console, không request thất bại.
- Ảnh chụp:
  - `docs/lich_su/anh/2026-12-27_07_phan-quyen-dau-trang-toi.png`
  - `docs/lich_su/anh/2026-12-27_07_phan-quyen-mobile.png`
