# Điều chỉnh Phân quyền: lọc mặc định `Tất cả nhóm quyền`, thêm nút `Hủy bỏ`, thêm tài khoản bằng ngăn kéo popup

- **Thời gian:** 2026-12-27 19:45
- **Loại:** Điều chỉnh UI
- **Tệp liên quan:** `templates/phanquyen.html`, `static/phanquyen.css`, `static/phanquyen.js`
- **Trạng thái:** Hoàn tất

## Yêu cầu (nguyên văn)

> điều chỉnh như hình  và chức năng thêm tài khoản điều chỉnh như phần chỉnh sửa hiển thị popup để tạo tài khoản mới

Ảnh chụp màn hình Phân quyền có 3 chú thích:

1. `mặc định Tất cả nhóm quyền`: ô `Nhóm quyền` trên thanh lọc đang hiển thị theo tài khoản đang chọn (`Tùy chỉnh`), nhãn `Nhóm quyền:` bị gạch chéo đỏ; cần mặc định là `Tất cả nhóm quyền` và lọc bảng theo nhóm quyền.
2. `thêm nút` → `Hủy bỏ`: thêm nút `Hủy bỏ` cạnh nút `Lưu phân quyền` ở hàng đầu ma trận quyền.
3. `+ Thêm tài khoản`: đổi từ panel nội tuyến sang popup (ngăn kéo bên phải) giống chức năng Sửa tài khoản để tạo tài khoản mới.

## 1. Nội dung hiện tại (trước khi sửa)

### HTML — `templates/phanquyen.html`

Panel thêm tài khoản nội tuyến nằm trong trang:

```html
    <!-- Biểu mẫu thêm tài khoản (cùng thiết kế với biểu mẫu Thêm giao dịch của menu Cổ phiếu) -->
    <section class="panel pq-user-panel" id="pq-user-panel" hidden>
      <div class="panel__head">
        <h2 class="panel__title" id="pq-user-modal-title">Thêm tài khoản</h2>
        <button class="icon-btn" type="button" id="pq-user-panel-close" aria-label="Đóng biểu mẫu">×</button>
      </div>
      <div class="panel__body">
        <form id="pq-user-form" autocomplete="off" novalidate>
          <input type="hidden" id="pq-user-id">
          <div id="pq-user-form-fields"></div>
          <div class="form-actions">
            <button class="btn btn--primary" type="submit" id="pq-user-submit">Tạo tài khoản</button>
            <button class="btn btn--ghost" type="button" data-pq-close-user>Hủy bỏ</button>
            <span class="form-hint" id="pq-user-hint">Tài khoản 3–64 ký tự: chữ, số, dấu chấm, gạch dưới, gạch nối.</span>
          </div>
        </form>
      </div>
    </section>
```

Ô Nhóm quyền trên thanh lọc có nhãn, ẩn mặc định và được JS điền theo tài khoản đang chọn:

```html
          <label class="pq-inline-field" id="pq-role-field" for="pq-role-select" hidden>
            <span>Nhóm quyền:</span>
            <select id="pq-role-select">
              <option value="admin">Quản trị viên (Full)</option>
              <option value="editor">Biên tập</option>
              <option value="viewer">Chỉ xem</option>
              <option value="custom">Tùy chỉnh</option>
            </select>
          </label>
```

Hàng đầu ma trận chỉ có nút `Lưu phân quyền`:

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

Ngăn kéo chỉ dùng cho sửa:

```html
<div class="drawer" id="pq-edit-drawer" hidden>
  <div class="drawer__overlay" data-pq-edit-close></div>
  <div class="drawer__card" role="dialog" aria-modal="true" aria-labelledby="pq-edit-title">
    <div class="drawer__head">
      <h2 class="drawer__title" id="pq-edit-title">Sửa tài khoản</h2>
      <button class="icon-btn" type="button" data-pq-edit-close aria-label="Đóng biểu mẫu">×</button>
    </div>
    <form id="pq-edit-form" class="drawer__body" autocomplete="off" novalidate>
      <input type="hidden" id="pq-edit-id">
      <div id="pq-edit-fields"></div>
      <div class="drawer__foot">
        <button class="btn btn--primary" type="submit" id="pq-edit-save">Lưu thay đổi</button>
        <button class="btn btn--ghost" type="button" data-pq-edit-close>Hủy bỏ</button>
        <span class="form-hint" id="pq-edit-hint" data-hint-sua></span>
      </div>
    </form>
  </div>
</div>
```

### CSS — `static/phanquyen.css`

```css
.pq-detail__roles > .btn { margin-left: auto; }
```

### JS — `static/phanquyen.js`

- `nguoiDungSauLoc()` chỉ lọc theo trạng thái và từ khóa, không lọc theo nhóm quyền.
- `veChiTiet()` điền `#pq-role-select` theo `u.role_preset` của tài khoản đang chọn và `apDung()` dùng select này để đổi `role_preset` / áp mẫu quyền.
- `moTaoMoi()` mở panel nội tuyến `#pq-user-panel`; `moSuaNguoiDung()` mở ngăn kéo `#pq-edit-drawer`.
- Không có nút `Hủy bỏ` để khôi phục ma trận về trạng thái đã lưu.

## 2. Nội dung sau khi sửa

### HTML — `templates/phanquyen.html`

Bỏ panel nội tuyến `#pq-user-panel`; ô Nhóm quyền thành bộ lọc độc lập, bỏ nhãn, mặc định `Tất cả nhóm quyền`:

```html
          <select id="pq-role-filter" aria-label="Lọc nhóm quyền">
            <option value="">Tất cả nhóm quyền</option>
            <option value="admin">Quản trị viên (Full)</option>
            <option value="editor">Biên tập</option>
            <option value="viewer">Chỉ xem</option>
            <option value="custom">Tùy chỉnh</option>
          </select>
```

Thêm nút `Hủy bỏ` trước `Lưu phân quyền`, gom 2 nút vào cụm bên phải:

```html
          <div class="pq-detail__roles-actions">
            <button class="btn btn--ghost btn--sm" id="pq-matrix-cancel" type="button">Hủy bỏ</button>
            <button class="btn btn--primary btn--sm" id="pq-matrix-save" type="button">Lưu phân quyền</button>
          </div>
```

Một ngăn kéo dùng chung cho cả thêm và sửa tài khoản:

```html
<!-- Ngăn kéo thêm/sửa tài khoản (dùng chung, giống ngăn kéo Sửa giao dịch của menu Chi tiêu) -->
<div class="drawer" id="pq-user-drawer" hidden>
  <div class="drawer__overlay" data-pq-user-close></div>
  <div class="drawer__card" role="dialog" aria-modal="true" aria-labelledby="pq-user-drawer-title">
    <div class="drawer__head">
      <h2 class="drawer__title" id="pq-user-drawer-title">Sửa tài khoản</h2>
      <button class="icon-btn" type="button" data-pq-user-close aria-label="Đóng biểu mẫu">×</button>
    </div>
    <form id="pq-user-form" class="drawer__body" autocomplete="off" novalidate>
      <input type="hidden" id="pq-user-id">
      <div id="pq-user-fields"></div>
      <div class="drawer__foot">
        <button class="btn btn--primary" type="submit" id="pq-user-save">Lưu thay đổi</button>
        <button class="btn btn--ghost" type="button" data-pq-user-close>Hủy bỏ</button>
        <span class="form-hint" id="pq-user-hint"></span>
      </div>
    </form>
  </div>
</div>
```

Tăng cache CSS/JS:

```html
<link rel="stylesheet" href="{{ url_for('static', filename='phanquyen.css') }}?v=202612271945">
...
<script src="{{ url_for('static', filename='phanquyen.js') }}?v=202612271945"></script>
```

### CSS — `static/phanquyen.css`

```css
.pq-detail__roles-actions {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  margin-left: auto;
}
```

### JS — `static/phanquyen.js`

- Thêm `locNhomQuyen: ''` vào `state`; lọc trong `nguoiDungSauLoc()`:

```js
      if (state.locTrangThai && (u.status || 'active') !== state.locTrangThai) return false;
      if (state.locNhomQuyen && (u.role_preset || 'custom') !== state.locNhomQuyen) return false;
```

- Gắn sự kiện cho `#pq-role-filter` (có chặn khi đang thêm/sửa chưa lưu) và không còn điền select theo tài khoản đang chọn trong `veChiTiet()`.
- `apDung()` chỉ sao chép quyền từ tài khoản khác vào ma trận hiện tại.
- `huyBoMaTran()` khôi phục toàn bộ checkbox theo `state.data.permissions[uid]`, bỏ cờ `is-dirty`, xóa lựa chọn sao chép, đặt lại trạng thái và báo toast:

```js
  function huyBoMaTran() {
    var uid = state.nguoiDangChon;
    var u = timNguoiDung(uid);
    if (!u || !coQuyenThaoTac('can_edit') || (u.role_preset || '') === 'admin') return;
    var q = ((state.data || {}).permissions || {})[String(uid)] || {};
    $$('#pq-matrix-body input[type="checkbox"]').forEach(function (cb) {
      if (cb.disabled) return;
      var menu = cb.getAttribute('data-menu');
      var cot = cb.getAttribute('data-quyen');
      cb.checked = !!((q[menu] || {})[cot]);
    });
    $$('#pq-matrix-body tr.is-dirty').forEach(function (tr) { tr.classList.remove('is-dirty'); });
    var copySel = $('#pq-copy-select');
    if (copySel) copySel.value = '';
    state.dirty = false;
    datTrangThaiMaTran('Đã hủy thay đổi chưa lưu. Sẵn sàng cấu hình phân quyền', '');
    toast('Đã hủy thay đổi phân quyền.', 'ok');
  }
```

- Dùng chung ngăn kéo `#pq-user-drawer` cho hai chế độ `state.cheDoForm = 'add' | 'edit'`:
  - `moTaoMoi()` gọi `moDrawerNguoiDung('add', null)` → tiêu đề `Thêm tài khoản`, nút `Tạo tài khoản`, 8 trường như form sửa nhưng `Tài khoản` nhập được.
  - `moSuaNguoiDung()` gọi `moDrawerNguoiDung('edit', u)` → tiêu đề `Sửa tài khoản`, nút `Lưu thay đổi`, `Tài khoản` khóa.
  - `luuNguoiDung()` gộp xử lý validate + lưu: thêm dùng `POST /api/users`, sửa dùng `PATCH /api/users/<id>` kèm `reset-password` khi có mật khẩu mới.
  - Đóng bằng nút `×`, nút `Hủy bỏ`, bấm nền mờ hoặc `Escape`; `beforeunload` cảnh báo khi ngăn kéo đang mở.
  - Trong form thêm, `Ghi chú` và checkbox dùng `field--full` để vừa lưới 2 cột của ngăn kéo (tránh tạo cột ảo do `span2`/`span4`).

## 3. Thay đổi chi tiết

| Hạng mục | Trước | Sau |
|---|---|---|
| Lọc Nhóm quyền | `Nhóm quyền: [Tùy chỉnh]` ẩn mặc định, điền theo tài khoản đang chọn | Select không nhãn, mặc định `Tất cả nhóm quyền`, lọc bảng theo `role_preset` |
| Nút Hủy bỏ ma trận | Không có | Nút `Hủy bỏ` cạnh `Lưu phân quyền`, khôi phục checkbox về trạng thái đã lưu |
| Thêm tài khoản | Panel nội tuyến `#pq-user-panel` trong trang | Ngăn kéo popup `#pq-user-drawer` gây mờ nền, giống form sửa |
| Sửa tài khoản | Ngăn kéo `#pq-edit-drawer` | Dùng chung `#pq-user-drawer` (chế độ `edit`) |
| Áp dụng quyền | Sao chép từ tài khoản khác hoặc đổi `role_preset` theo select Nhóm quyền trên thanh lọc | Chỉ sao chép quyền từ tài khoản khác vào ma trận |
| Cache CSS/JS | `?v=202612262201` | `?v=202612271945` |

## 4. Kiểm chứng

- Trình duyệt headless (Chromium), tài khoản `pb.ngocbich`, tải `/phan-quyen/`:
  - Tải đúng `/static/phanquyen.css?v=202612271945` và `/static/phanquyen.js?v=202612271945`.
  - Bộ lọc nhóm quyền mặc định `Tất cả nhóm quyền` (value rỗng), đủ 5 lựa chọn; lọc thử: `admin` → 0, `editor` → 1, `viewer` → 1, `custom` → 1; trả về rỗng → 3 tài khoản.
  - Hàng đầu ma trận có `Hủy bỏ` trước `Lưu phân quyền`, cùng hàng, căn phải.
  - Đổi 1 checkbox → báo `Có thay đổi chưa lưu` + 1 dòng `is-dirty`; bấm `Hủy bỏ` → checkbox khôi phục, hết `is-dirty`, trạng thái `Đã hủy thay đổi chưa lưu. Sẵn sàng cấu hình phân quyền`.
  - Bấm `+ Thêm tài khoản` mở ngăn kéo `#pq-user-drawer` có nền mờ, tiêu đề `Thêm tài khoản`, nút `Tạo tài khoản`, 8 trường; gửi rỗng báo `Chưa nhập tài khoản.` và không gọi API tạo; bấm `Hủy bỏ` đóng ngăn kéo.
  - Bấm bút chì sửa mở ngăn kéo tiêu đề `Sửa tài khoản`, nút `Lưu thay đổi`, `Tài khoản` bị khóa; `Escape` đóng ngăn kéo.
  - Viewport 390px: không tràn ngang; `Hủy bỏ` và `Lưu phân quyền` cùng hàng.
  - Không lỗi console, không request thất bại.
- Không tạo/xóa/sửa tài khoản thật trong lúc kiểm thử.
- Ảnh chụp: `docs/lich_su/anh/2026-12-27_01_nhom-quyen-huy-bo.png`, `2026-12-27_01_them-tai-khoan-drawer.png`, `2026-12-27_01_sua-tai-khoan-drawer.png`.

## 5. Ghi chú / việc còn lại

- Select `Nhóm quyền` không còn dùng để đổi `role_preset` trực tiếp; việc đổi nhóm quyền thực hiện trong ngăn kéo sửa tài khoản (trường `Nhóm quyền`).
- CSS `.panel*` và `.pq-inline-field` còn trong `phanquyen.css` nhưng không còn được dùng ở màn hình này.
