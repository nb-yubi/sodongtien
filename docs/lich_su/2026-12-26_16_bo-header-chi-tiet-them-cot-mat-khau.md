# Bỏ khối thông tin đầu thẻ chi tiết; thay nút Đặt lại mật khẩu bằng cột Mật khẩu mới trong hàng sửa

- **Thời gian:** 2026-12-26 20:59
- **Loại:** Điều chỉnh UI
- **Tệp liên quan:** `templates/phanquyen.html`, `static/phanquyen.css`, `static/phanquyen.js`
- **Trạng thái:** Hoàn tất

## Yêu cầu (nguyên văn)

> bỏ tầng này và phần đặt lại mật khẩu bạn điều chỉnh thêm cột mật khẩu

Kèm ảnh chụp thanh đầu thẻ chi tiết tài khoản đang bị gạch X đỏ toàn bộ: avatar `BN`, tên `bn`, `@123`, `Last login: —`, nút `Ngừng dùng`, nút `Đặt lại mật khẩu`. Phần ma trận quyền và các phần khác không bị gạch.

## 1. Nội dung hiện tại (trước khi sửa)

### `templates/phanquyen.html`

Đầu `#pq-detail-body` có `<header class="pq-detail__head">` chứa avatar, họ tên, `@username`, `Last login`, nút `Ngừng dùng` (`#pq-btn-status`) và `Đặt lại mật khẩu` (`#pq-btn-reset`); cuối tệp có modal `#pq-reset-modal` và `#pq-toast-wrap`:

```html
      <div id="pq-detail-body" hidden>
        <header class="pq-detail__head">
          <span class="pq-avatar" id="pq-detail-avatar" aria-hidden="true">—</span>
          <div class="pq-detail__who">
            <div class="pq-detail__name-row">
              <h2 id="pq-detail-name">—</h2>
              <span class="pq-detail__username" id="pq-detail-username">—</span>
            </div>
            <p class="pq-detail__meta">Last login: <span class="mono" id="pq-detail-lastlogin">—</span></p>
          </div>
          <div class="pq-detail__actions">
            <button class="btn btn--ghost btn--sm" id="pq-btn-status" type="button">Ngừng dùng</button>
            <button class="btn btn--ghost btn--sm" id="pq-btn-reset" type="button">Đặt lại mật khẩu</button>
          </div>
        </header>

        <div class="pq-detail__roles">
```

```html
  </main>
</div>

<!-- Hộp thoại đặt lại mật khẩu -->
<div class="pq-modal" id="pq-reset-modal" hidden>
  <div class="pq-modal__card pq-modal__card--sm" role="dialog" aria-modal="true" aria-labelledby="pq-reset-title">
    <div class="pq-modal__head">
      <h2 id="pq-reset-title">Đặt lại mật khẩu</h2>
      <button class="icon-btn" type="button" data-pq-close aria-label="Đóng">×</button>
    </div>
    <form class="pq-form" id="pq-reset-form" autocomplete="off" novalidate>
      <p class="pq-muted">Tài khoản: <b class="mono" id="pq-reset-user"></b></p>
      <div class="field">
        <label for="pq-reset-password">Mật khẩu mới</label>
        <input id="pq-reset-password" type="password" minlength="6" placeholder="Tối thiểu 6 ký tự" required>
        <span class="pq-hint">Người dùng sẽ phải đổi mật khẩu ở lần đăng nhập tới.</span>
      </div>
      <div class="pq-form__error" id="pq-reset-error" role="alert" hidden></div>
      <div class="pq-form__actions">
        <button class="btn btn--primary" type="submit">Đặt lại mật khẩu</button>
        <button class="btn btn--ghost" type="button" data-pq-close>Hủy bỏ</button>
      </div>
    </form>
  </div>
</div>

<div class="pq-toast-wrap" id="pq-toast-wrap" aria-live="polite"></div>
```

### `static/phanquyen.css`

```css
.pq-detail__head {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 12px;
  padding: 16px 18px;
}

.pq-avatar {
  display: grid;
  place-items: center;
  width: 40px;
  height: 40px;
  flex: 0 0 auto;
  border-radius: var(--r-sm);
  background: var(--surface-container);
  color: var(--primary);
  font-family: var(--font-display);
  font-size: 14px;
  font-weight: 700;
  letter-spacing: 0.4px;
}

.pq-detail__who {
  min-width: 0;
  flex: 1 1 180px;
}

.pq-detail__name-row {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  gap: 8px;
}

.pq-detail__name-row h2 {
  margin: 0;
  font-family: var(--font-display);
  font-size: 18px;
  font-weight: 600;
  line-height: 24px;
  letter-spacing: -0.2px;
  color: var(--on-surface);
}

.pq-detail__username {
  font-size: 12px;
  font-weight: 600;
  color: var(--primary);
}

.pq-detail__meta {
  margin: 2px 0 0;
  font-size: 11px;
  color: var(--on-surface-variant);
}

.pq-detail__actions {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-left: auto;
}

.pq-detail__roles {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  padding: 12px 18px;
  border-top: 1px solid var(--outline-variant);
  border-bottom: 1px solid var(--outline-variant);
}
```

Cùng các khối `.pq-modal`, `.pq-modal__card`, `.pq-form`, `.pq-form__error`, `.pq-form__actions`, `.pq-hint`, `.pq-check-row` (chỉ dùng cho modal đặt lại mật khẩu) và trong responsive `≤720px` có `.pq-detail__actions { margin-left: 0; }`.

### `static/phanquyen.js`

Chế độ sửa chưa có cột mật khẩu:

```javascript
    } else if (laSua) {
      html += truongInput(prefix, 'note', 'Ghi chú', r.note || '', {
        maxlength: 255, placeholder: 'Ghi chú nội bộ (không bắt buộc)'
      });
      html += truongDoiMatKhau(prefix, !!r.must_change_password, false, 'field--span5');
    } else {
```

`veChiTiet()` đổ dữ liệu vào header và bật/tắt nút thao tác:

```javascript
    var laToi = (u.username === ME) || (d.me && String(d.me.id) === String(u.id));
    var trangThai = u.status || 'active';

    $('#pq-detail-avatar').textContent = chuDauHoTen(u);
    $('#pq-detail-name').textContent = u.full_name || u.username || '—';
    $('#pq-detail-username').textContent = '@' + (u.username || '');
    $('#pq-detail-lastlogin').textContent = dinhDangThoiGian(u.last_login_at);

    /* Nút thao tác trên đầu thẻ */
    var nutTrangThai = $('#pq-btn-status');
    var coNut = coSua && !laToi;
    nutTrangThai.hidden = !coNut;
    nutTrangThai.textContent = trangThai === 'active' ? 'Ngừng dùng' : 'Kích hoạt';
    nutTrangThai.classList.toggle('btn--danger', trangThai === 'active');
    nutTrangThai.disabled = !coSua;

    var btnMatKhau = $('#pq-btn-reset');
    btnMatKhau.hidden = !coSua;
```

Có các hàm `moDatLaiMatKhau()`, `guiDatLaiMatKhau()`, `doiTrangThai()` và listener `#pq-btn-status`, `#pq-btn-reset`, `#pq-reset-form`, đóng modal `[data-pq-close]`.

## 2. Nội dung sau khi sửa

### `templates/phanquyen.html`

Bỏ hẳn `<header class="pq-detail__head">`; `#pq-detail-body` bắt đầu ngay bằng thanh nhóm quyền (ma trận quyền và nút `Lưu phân quyền` giữ nguyên). Bỏ hộp thoại `#pq-reset-modal`, giữ `#pq-toast-wrap`:

```html
      <div id="pq-detail-body" hidden>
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
  </main>
</div>

<div class="pq-toast-wrap" id="pq-toast-wrap" aria-live="polite"></div>

<script>
  window.PQ_GOC = "{{ url_for('phanquyen.trang_chu') }}";
  window.PQ_QUYEN = {{ (quyen.get('user-permissions') or {}) | tojson }};
</script>
<script src="{{ url_for('static', filename='phanquyen.js') }}?v=202612262105"></script>
```

CSS/JS đổi cache từ `?v=202612262043` lên `?v=202612262105`.

### `static/phanquyen.css`

Bỏ các khối `.pq-detail__head`, `.pq-avatar`, `.pq-detail__who`, `.pq-detail__name-row`, `.pq-detail__username`, `.pq-detail__meta`, `.pq-detail__actions`, toàn bộ CSS modal `.pq-modal*`, `.pq-form*`, `.pq-hint`, `.pq-check-row` và dòng responsive của `.pq-detail__actions`; thanh nhóm quyền không còn đường kẻ trên:

```css
.pq-detail__roles {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  padding: 12px 18px;
  border-bottom: 1px solid var(--outline-variant);
}
```

### `static/phanquyen.js`

1. **Thêm cột mật khẩu vào hàng sửa (hàng 1 đủ 6 cột: Tài khoản, Họ tên, Email, Nhóm quyền, Trạng thái, Mật khẩu mới):**

```javascript
    } else if (laSua) {
      html += truongInput(prefix, 'password', 'Mật khẩu mới', '', {
        type: 'password', placeholder: 'Để trống nếu giữ nguyên'
      });
      html += truongInput(prefix, 'note', 'Ghi chú', r.note || '', {
        maxlength: 255, placeholder: 'Ghi chú nội bộ (không bắt buộc)'
      });
      html += truongDoiMatKhau(prefix, !!r.must_change_password, false, 'field--span5');
    } else {
```

2. **Khi lưu sửa:** kiểm tra mật khẩu mới (nếu nhập) tối thiểu 6 ký tự; `PATCH` thông tin không gửi `password`; nếu có mật khẩu mới thì gọi `POST /api/users/<id>/reset-password` (API có sẵn, backend không đổi); nếu checkbox `Yêu cầu đổi mật khẩu ở lần đăng nhập tới` đang tắt thì `PATCH` lại `{ must_change_password: false }` để tôn trọng lựa chọn:

```javascript
    var matKhauMoi = body.password || '';
    if (matKhauMoi && matKhauMoi.length < 6) {
      baoLoi('Mật khẩu mới phải có ít nhất 6 ký tự.');
      return;
    }
    ...
    var capNhat = {
      full_name: body.full_name,
      email: body.email,
      role_preset: body.role_preset,
      status: body.status,
      note: body.note,
      must_change_password: body.must_change_password
    };
    goiAPI(GOC + 'api/users/' + encodeURIComponent(idSua), {
      method: 'PATCH',
      body: capNhat
    }).then(function () {
      if (!matKhauMoi) return null;
      return goiAPI(GOC + 'api/users/' + encodeURIComponent(idSua) + '/reset-password', {
        method: 'POST',
        body: { new_password: matKhauMoi }
      }).then(function () {
        /* reset-password luôn bật must_change_password; tôn trọng lựa chọn của checkbox. */
        if (capNhat.must_change_password === false) {
          return goiAPI(GOC + 'api/users/' + encodeURIComponent(idSua), {
            method: 'PATCH',
            body: { must_change_password: false }
          });
        }
        return null;
      });
    }).then(function () {
      toast(matKhauMoi ? 'Đã cập nhật tài khoản và mật khẩu mới.' : 'Đã cập nhật tài khoản.', 'ok');
      state.dangSuaId = null;
      return taiDuLieu(true);
    })
```

3. **Bỏ phần không còn dùng:** `var ME`, `chuDauHoTen()`, `hienThiLoi()`, `state.resetUserId`, `moDatLaiMatKhau()`, `guiDatLaiMatKhau()`, `doiTrangThai()`, các listener `#pq-btn-status`, `#pq-btn-reset`, `#pq-reset-form`, `[data-pq-close]`/`.pq-modal` và đóng modal bằng Escape. `veChiTiet()` bỏ cập nhật avatar/tên/username/last-login/nút thao tác; chỉ còn nhóm quyền, sao chép quyền, ma trận và lưu phân quyền.

## 3. Thay đổi chi tiết

| Hạng mục | Trước | Sau |
|---|---|---|
| Khối đầu thẻ chi tiết | `<header class="pq-detail__head">`: avatar, họ tên, `@username`, `Last login`, `Ngừng dùng`, `Đặt lại mật khẩu` | Bỏ hoàn toàn; thẻ bắt đầu bằng thanh `Nhóm quyền` + sao chép + `Áp dụng` |
| Nút `Ngừng dùng` | Trên header | Bỏ; trạng thái vẫn đổi được qua cột `Trạng thái` trong hàng sửa inline |
| Nút `Đặt lại mật khẩu` + modal | Nút trên header, modal `#pq-reset-modal` riêng | Bỏ nút và modal; không cần đổi backend |
| Cột mật khẩu | Form thêm có `Mật khẩu ban đầu`; form sửa không có | Form sửa có cột thứ 6 hàng 1 `Mật khẩu mới` (type password, placeholder `Để trống nếu giữ nguyên`); lưu sửa gọi `reset-password` khi có nhập |
| Kiểm tra mật khẩu | Modal kiểm tra ≥ 6 ký tự | Hàng sửa kiểm tra ≥ 6 ký tự, báo lỗi tại chỗ và không gọi API |
| Thông báo | `Đã cập nhật tài khoản.` / `Đã đặt lại mật khẩu.` | `Đã cập nhật tài khoản và mật khẩu mới.` khi có mật khẩu; còn lại `Đã cập nhật tài khoản.` |
| Cache-busting | `?v=202612262043` | `?v=202612262105` cho cả CSS và JS |

## 4. Kiểm chứng

- `node --check static/phanquyen.js`: đạt.
- `WPy64-3.13.12.0\python\python.exe -m py_compile phanquyen.py`: đạt; backend không sửa.
- Trình duyệt headless (đăng nhập `pb.ngocbich`, `/phan-quyen/`, viewport 1440/860/640):
  - Nạp `phanquyen.css?v=202612262105`, `phanquyen.js?v=202612262105`; 4 thẻ KPI, bảng 3 tài khoản giữ nguyên.
  - Không còn `.pq-detail__head`, `#pq-detail-avatar`, `#pq-detail-name`, `#pq-detail-username`, `#pq-detail-lastlogin`, `#pq-btn-status`, `#pq-btn-reset`, `#pq-reset-modal`.
  - Thẻ chi tiết bắt đầu bằng `.pq-detail__roles`, ma trận 5 menu và nút `Lưu phân quyền` còn đủ.
  - Hàng sửa inline (1440px) đúng 6 cột: `Tài khoản` (khóa), `Họ tên`, `Email`, `Nhóm quyền`, `Trạng thái`, `Mật khẩu mới` (type password); hàng 2 gồm `Ghi chú` + checkbox; `username` disabled; 7 ô chỉnh được.
  - Form thêm mới vẫn 6 cột, có `Mật khẩu ban đầu`.
  - Mũi tên xổ xuống mở chi tiết chỉ đọc: 8 input/select, 0 ô chỉnh được.
  - Chặn lưu khi mật khẩu mới nhập `123` (dưới 6 ký tự): hint `Mật khẩu mới phải có ít nhất 6 ký tự.`, hàng sửa vẫn mở, không gọi API.
  - Giả lập thành công API (chặn request trong trình duyệt, không ghi dữ liệu thật): nhập `123456` → gọi `PATCH /api/users/pb.ngocbich` (body không có password) → `POST /api/users/pb.ngocbich/reset-password` (`new_password: 123456`) → `PATCH /api/users/pb.ngocbich` (`must_change_password: false`) → toast `Đã cập nhật tài khoản và mật khẩu mới.`; không nhập mật khẩu chỉ gọi một `PATCH`.
  - Responsive: 860px lưới 3 cột, 640px lưới 1 cột; không lỗi console, không request thất bại.
- Ảnh chụp kiểm tra (thư mục tạm): `pq2-01-main.png`, `pq2-02-edit.png`, `pq2-03-mobile.png` tại `C:\Users\HP\AppData\Local\Temp\opencode\`.

## 5. Ghi chú

- Không thay đổi dữ liệu thật: các lần bấm `Lưu thay đổi` đều được giả lập API trong trình duyệt.
- `reset-password` phía backend luôn bật `must_change_password`; frontend gọi thêm `PATCH` để đưa về đúng lựa chọn của checkbox trong hàng sửa.
- Nếu server chưa tự nạp template mới, khởi động lại `app.py` để thấy `?v=202612262105`.
