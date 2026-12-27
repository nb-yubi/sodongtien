# Điều chỉnh vị trí Nhóm quyền, Sao chép quyền và nút Lưu phân quyền

- **Thời gian:** 2026-12-26 22:02
- **Loại:** Điều chỉnh UI
- **Tệp liên quan:** `templates/phanquyen.html`, `static/phanquyen.css`, `static/phanquyen.js`
- **Trạng thái:** Hoàn tất

## Yêu cầu (nguyên văn)

> điều chỉnh vị trí như hình

Ảnh chụp màn hình Phân quyền có 3 chú thích:

1. Mũi tên từ `Nhóm quyền: [Tùy chỉnh]` (đầu tầng ma trận) lên thanh công cụ bảng tài khoản, ngay giữa `Tất cả trạng thái` và `+ Thêm tài khoản`.
2. Mũi tên từ ô `[Sao chép quyền từ...] [Áp dụng]` (đang ở bên phải hàng đầu ma trận) sang bên trái hàng đó.
3. Mũi tên từ nút `Lưu phân quyền` (đang ở chân ma trận bên phải) lên vị trí bên phải hàng đầu ma trận.

## 1. Nội dung trước khi sửa

### HTML — `templates/phanquyen.html`

Thanh công cụ bảng tài khoản (chưa có Nhóm quyền):

```html
        <div class="pq-toolbar__filters">
          <select id="pq-status-filter" aria-label="Lọc trạng thái">
            <option value="">Tất cả trạng thái</option>
            <option value="active">Đang hoạt động</option>
            <option value="inactive">Ngừng dùng</option>
          </select>
          <button class="btn btn--primary btn--sm" id="pq-open-create" type="button" hidden>+ Thêm tài khoản</button>
          <button class="btn btn--ghost btn--sm" id="pq-export-btn" type="button" hidden>Xuất CSV</button>
          <button class="btn btn--ghost btn--sm" id="pq-reload-btn" type="button">Tải lại</button>
        </div>
```

Hàng đầu ma trận: Nhóm quyền bên trái, Sao chép quyền + Áp dụng bên phải, nút Lưu phân quyền nằm ở chân ma trận:

```html
        <div class="pq-detail__roles">
          <label class="pq-inline-field" for="pq-role-select">
            <span>Nhóm quyền:</span>
            <select id="pq-role-select">
              <option value="admin">Quản trị viên (Full)</option>
              <option value="editor">Biên tập</option>
              <option value="viewer">Chỉ xem</option>
              <option value="custom">Tùy chỉnh</option>
            </select>
          </label>
          <div class="pq-detail__roles-right">
            <select id="pq-copy-select" aria-label="Sao chép quyền từ tài khoản khác">
              <option value="">Sao chép quyền từ...</option>
            </select>
            <button class="btn btn--ghost btn--sm" id="pq-apply-btn" type="button">Áp dụng</button>
          </div>
        </div>
```

```html
        <footer class="pq-detail__foot">
          <span class="pq-detail__status" id="pq-matrix-status">Sẵn sàng cấu hình phân quyền</span>
          <button class="btn btn--primary btn--sm" id="pq-matrix-save" type="button">Lưu phân quyền</button>
        </footer>
```

### CSS — `static/phanquyen.css`

```css
.pq-toolbar__filters {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: flex-end;
  gap: 8px;
  margin-left: auto;
}
```

```css
.pq-detail__roles-right {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  margin-left: auto;
}
```

```css
  .pq-topnav { display: none; }
  .pq-detail__roles-right { margin-left: 0; }
  .pq-toolbar__filters { width: 100%; justify-content: flex-start; margin-left: 0; }
```

### JS — `static/phanquyen.js`

```js
  function veChiTiet() {
    var body = $('#pq-detail-body');
    var empty = $('#pq-detail-empty');
    var uid = state.nguoiDangChon;
    var u = uid ? timNguoiDung(uid) : null;
    if (!u) {
      body.hidden = true;
      empty.hidden = false;
      return;
    }
    empty.hidden = true;
    body.hidden = false;
```

## 2. Nội dung sau khi sửa

### HTML — `templates/phanquyen.html`

Chuyển Nhóm quyền lên thanh công cụ bảng tài khoản, giữa `Tất cả trạng thái` và `+ Thêm tài khoản`; ẩn mặc định và được JS bật khi chọn tài khoản:

```html
        <div class="pq-toolbar__filters">
          <select id="pq-status-filter" aria-label="Lọc trạng thái">
            <option value="">Tất cả trạng thái</option>
            <option value="active">Đang hoạt động</option>
            <option value="inactive">Ngừng dùng</option>
          </select>
          <label class="pq-inline-field" id="pq-role-field" for="pq-role-select" hidden>
            <span>Nhóm quyền:</span>
            <select id="pq-role-select">
              <option value="admin">Quản trị viên (Full)</option>
              <option value="editor">Biên tập</option>
              <option value="viewer">Chỉ xem</option>
              <option value="custom">Tùy chỉnh</option>
            </select>
          </label>
          <button class="btn btn--primary btn--sm" id="pq-open-create" type="button" hidden>+ Thêm tài khoản</button>
          <button class="btn btn--ghost btn--sm" id="pq-export-btn" type="button" hidden>Xuất CSV</button>
          <button class="btn btn--ghost btn--sm" id="pq-reload-btn" type="button">Tải lại</button>
        </div>
```

Hàng đầu ma trận chỉ còn Sao chép quyền + Áp dụng bên trái và nút Lưu phân quyền bên phải; chân ma trận chỉ còn dòng trạng thái:

```html
        <div class="pq-detail__roles">
          <div class="pq-detail__roles-right">
            <select id="pq-copy-select" aria-label="Sao chép quyền từ tài khoản khác">
              <option value="">Sao chép quyền từ...</option>
            </select>
            <button class="btn btn--ghost btn--sm" id="pq-apply-btn" type="button">Áp dụng</button>
          </div>
          <button class="btn btn--primary btn--sm" id="pq-matrix-save" type="button">Lưu phân quyền</button>
        </div>
```

```html
        <footer class="pq-detail__foot">
          <span class="pq-detail__status" id="pq-matrix-status">Sẵn sàng cấu hình phân quyền</span>
        </footer>
```

Tăng cache CSS/JS trong template:

```html
<link rel="stylesheet" href="{{ url_for('static', filename='phanquyen.css') }}?v=202612262201">
...
<script src="{{ url_for('static', filename='phanquyen.js') }}?v=202612262201"></script>
```

### CSS — `static/phanquyen.css`

Thêm quy tắc ẩn cho phần tử `hidden` trong thanh lọc (vì `.pq-inline-field` có `display: inline-flex` đè lên mặc định của trình duyệt); bỏ `margin-left: auto` của cụm Sao chép/Áp dụng để cụm này về bên trái; nút Lưu phân quyền đẩy sang phải cùng hàng:

```css
.pq-toolbar__filters {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: flex-end;
  gap: 8px;
  margin-left: auto;
}

.pq-toolbar__filters [hidden] { display: none !important; }
```

```css
.pq-detail__roles-right {
  display: inline-flex;
  align-items: center;
  gap: 8px;
}

.pq-detail__roles > .btn { margin-left: auto; }
```

```css
  .pq-topnav { display: none; }
  .pq-toolbar__filters { width: 100%; justify-content: flex-start; margin-left: 0; }
```

### JS — `static/phanquyen.js`

Bật/ẩn trường Nhóm quyền theo việc tài khoản đã được chọn hay chưa:

```js
  function veChiTiet() {
    var body = $('#pq-detail-body');
    var empty = $('#pq-detail-empty');
    var roleField = $('#pq-role-field');
    var uid = state.nguoiDangChon;
    var u = uid ? timNguoiDung(uid) : null;
    if (!u) {
      body.hidden = true;
      empty.hidden = false;
      if (roleField) roleField.hidden = true;
      return;
    }
    empty.hidden = true;
    body.hidden = false;
    if (roleField) roleField.hidden = false;
```

## 3. Kiểm chứng

- Trình duyệt headless (Chromium, tài khoản `pb.ngocbich`), tải `/phan-quyen/`:
  - Tải đúng `/static/phanquyen.css?v=202612262201` và `/static/phanquyen.js?v=202612262201`.
  - Thanh lọc bảng tài khoản theo thứ tự: `Tất cả trạng thái` → `Nhóm quyền: [Tùy chỉnh]` → `+ Thêm tài khoản` → `Xuất CSV` → `Tải lại`.
  - Hàng đầu ma trận: `Sao chép quyền từ...` + `Áp dụng` nằm bên trái (x ≈ 43–293), `Lưu phân quyền` nằm cùng hàng bên phải (x ≈ 1261–1397); chân ma trận chỉ còn `Sẵn sàng cấu hình phân quyền`.
  - Viewport 390px: không tràn ngang (`scrollWidth` bằng `innerWidth`); Nhóm quyền xuống dòng gọn trong khối lọc, nút Lưu phân quyền xuống dòng và căn phải.
  - Không lỗi console, không request thất bại.
- Ảnh chụp: `C:\Users\HP\AppData\Local\Temp\opencode\pq-pos-01-main.png`, `C:\Users\HP\AppData\Local\Temp\opencode\pq-pos-02-mobile.png`.

## 4. Ghi chú

- Không đổi logic chọn nhóm quyền, sao chép quyền hay lưu ma trận; chỉ chuyển vị trí hiển thị theo 3 chú thích trong ảnh.
