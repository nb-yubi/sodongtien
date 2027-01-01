# Đổi mật khẩu ở trang đăng nhập, bỏ trang menu trung gian, đổi tên thanh điều hướng

- **Thời gian:** 2026-12-26 10:55
- **Loại:** Điều chỉnh UI + logic
- **Tệp liên quan:** `templates/login.html`, `static/app.css`, `app.py`, `phanquyen.py`, `templates/sodautu.html`, `templates/phanquyen.html`, `templates/khong_co_quyen.html`, xóa `templates/index.html`
- **Trạng thái:** Hoàn tất

## Yêu cầu (nguyên văn)

> thêm chức năng đổi mật khẩu ở đây [ảnh vùng dưới nút Đăng nhập]
> xóa UI này [ảnh trang danh sách menu], vô thẳng menu chính luôn
> xóa 2 dòng này, sửa lại là Quản Lý Dòng Tiền [ảnh thanh điều hướng trái]

## 1. Đổi mật khẩu ngay tại trang đăng nhập

### Trước khi sửa (`templates/login.html`)

```html
      <button class="btn btn--primary btn--block" type="submit">Đăng nhập</button>
    </form>

    <p class="form__note">Phiên đăng nhập được giữ 12 giờ trên thiết bị này.</p>
```

### Sau khi sửa

Thêm nút **Đổi mật khẩu** ngay dưới nút Đăng nhập, bấm vào sẽ mở khối form đổi mật khẩu (tài khoản, mật khẩu hiện tại, mật khẩu mới, nhập lại); form gửi tới route công khai `/doi-mat-khau-cong-khai`:

```html
      <button class="btn btn--primary btn--block" type="submit">Đăng nhập</button>
    </form>

    <div class="auth-alt">
      <button class="btn btn--ghost btn--block" type="button" id="mo-doi-mat-khau"
              aria-expanded="{{ 'true' if doi_mat_khau_mo else 'false' }}"
              aria-controls="form-doi-mat-khau">Đổi mật khẩu</button>

      <form class="form" id="form-doi-mat-khau" method="post"
            action="{{ url_for('doi_mat_khau_cong_khai') }}" novalidate
            {% if not doi_mat_khau_mo %}hidden{% endif %}>
        <input type="hidden" name="csrf_token" value="{{ csrf_token }}">
        {% if doi_mat_khau_error %}
          <div class="alert alert--error" role="alert">{{ doi_mat_khau_error }}</div>
        {% endif %}

        <div class="field">
          <label for="dmk-taikhoan">Tài khoản</label>
          <input id="dmk-taikhoan" name="taikhoan" type="text"
                 value="{{ doi_mat_khau_taikhoan or '' }}"
                 placeholder="Nhập tên tài khoản"
                 autocomplete="username" autocapitalize="none" spellcheck="false" required>
        </div>

        <div class="field">
          <label for="dmk-cu">Mật khẩu hiện tại</label>
          <input id="dmk-cu" name="mat_khau_cu" type="password"
                 placeholder="••••••••" autocomplete="current-password" required>
        </div>

        <div class="field">
          <label for="dmk-moi">Mật khẩu mới</label>
          <input id="dmk-moi" name="mat_khau_moi" type="password"
                 placeholder="Tối thiểu 6 ký tự" autocomplete="new-password" required minlength="6">
        </div>

        <div class="field">
          <label for="dmk-nhap-lai">Nhập lại mật khẩu mới</label>
          <input id="dmk-nhap-lai" name="nhap_lai" type="password"
                 placeholder="Nhập lại mật khẩu mới" autocomplete="new-password" required minlength="6">
        </div>

        <button class="btn btn--primary btn--block" type="submit">Lưu mật khẩu mới</button>
      </form>
    </div>

    <p class="form__note">Phiên đăng nhập được giữ 12 giờ trên thiết bị này.</p>
```

Thêm thông báo thành công (khi quay lại `/login?dmk=ok`):

```html
    {% if doi_mat_khau_thanh_cong %}
      <div class="alert alert--ok" role="status">Đã đổi mật khẩu. Hãy đăng nhập bằng mật khẩu mới.</div>
    {% endif %}
```

Bổ sung CSS (`static/app.css`):

```css
.alert--ok {
  background: var(--success-container);
  color: var(--on-success-container);
  border-color: rgba(0, 108, 66, 0.16);
}

/* Khối đổi mật khẩu ngay trên trang đăng nhập */
.auth-alt {
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.auth-alt .form {
  padding-top: 2px;
}

.auth-alt .form[hidden] { display: none; }
```

- `templates/login.html`: tăng phiên bản cache `app.css` lên `?v=202612260110`.
- `app.py`: thêm route `POST /doi-mat-khau-cong-khai` (kiểm tra CSRF, giới hạn số lần nhập sai theo IP, đổi mật khẩu rồi chuyển về `/login?dmk=ok`).
- `phanquyen.py`: tách hàm `doi_mat_khau_tai_khoan(ten, cu, moi, nhap_lai)` dùng chung; `doi_mat_khau_ca_nhan` gọi lại hàm này.

## 2. Bỏ trang danh sách menu trung gian (`templates/index.html`)

### Trước khi sửa

- Sau khi đăng nhập, `app.py` chuyển tới `/index` và render `templates/index.html` (thẻ "Xin chào..." + lưới thẻ menu).
- `templates/phanquyen.html`, `templates/khong_co_quyen.html` liên kết `url_for('index')`.

### Sau khi sửa

- **Xóa `templates/index.html`**.
- Thêm `_trang_chinh()` trong `app.py`: trả về URL menu đầu tiên tài khoản được xem (theo `phanquyen.menu_duoc_thay()`), mặc định `/sodautu/`.
- `/` , sau khi đăng nhập thành công, sau khi đổi mật khẩu xong đều chuyển thẳng về `_trang_chinh()`.
- `/index` chỉ còn là redirect về `/` (tương thích liên kết cũ).
- Đổi `url_for('index')` thành `url_for('root')` ở `templates/phanquyen.html` và `templates/khong_co_quyen.html`.

## 3. Sửa đầu thanh điều hướng trái (`templates/sodautu.html`)

### Trước khi sửa

```html
      <span class="rail__mark" aria-hidden="true">SĐ</span>
      <div>
        <div class="rail__name">Sổ Đầu Tư</div>
        <div class="rail__sub">Quản lý danh mục</div>
      </div>
```

### Sau khi sửa

```html
      <span class="rail__mark" aria-hidden="true">SĐ</span>
      <div>
        <div class="rail__name">Quản Lý Dòng Tiền</div>
      </div>
```

## 4. Kiểm tra

- `py_compile app.py phanquyen.py`: đạt.
- Flask test client:
  - Khi chưa đăng nhập: `/`, `/index` → `/login`; `/login` hiển thị nút và form đổi mật khẩu.
  - Với `pb.ngocbich`: `/` → `/sodautu/`; `/index` → `/`; trang `/sodautu/` có `Quản Lý Dòng Tiền`, không còn `Quản lý danh mục`.
  - Tài khoản tạm (đã xóa sau kiểm thử): nhập sai mật khẩu cũ bị báo lỗi; hai lần mật khẩu mới không khớp bị báo lỗi; đổi thành công → `/login?dmk=ok`; đăng nhập bằng mật khẩu mới → `/sodautu/`.
