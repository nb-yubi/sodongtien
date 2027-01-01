# Đổi kiểm tra đăng nhập từ bảng `login` sang bảng `users`

- **Thời gian:** 2026-12-26 08:38
- **Loại:** Sửa lỗi / Dữ liệu
- **Tệp liên quan:** `auth.py`, `templates/login.html`, `templates/index.html`, `.env.example`, `db/bao_mat_dang_nhap.sql`, `docs/quanhe__menu_table_file.md`
- **Trạng thái:** Hoàn tất

## Yêu cầu (nguyên văn)

> bây giờ bạn sẽ đổi phần kiểm tra đăng nhập từ table login sang table users giúp tôi

## 1. Nội dung hiện tại (trước khi sửa)

`auth.py` đọc bảng `login`, cột `account` / `pass`:

```python
BANG_TAIKHOAN = os.getenv("AUTH_TABLE", "login")
COT_TAIKHOAN = os.getenv("AUTH_USER_COLUMN", "account")
COT_MATMA = os.getenv("AUTH_PASS_COLUMN", "pass")
```

```python
_GOI_Y_TAIKHOAN = (
    "account", "username", "user_name", "user", "account_name",
    "taikhoan", "ten_dang_nhap", "email", "login",
)
_GOI_Y_MATMA = ("pass", "password", "matma", "passwd", "password_hash", "hash")
```

`templates/login.html`:

```html
<p>Dùng tài khoản trong bảng <span class="mono">login</span> để tiếp tục.</p>
...
value="{{ taikhoan }}" placeholder="vd: pb.ngocbich"
```

`templates/index.html`:

```html
<p class="workspace__lead">Đây là màn hình tạm sau khi đăng nhập thành công bằng bảng login.</p>
```

## 2. Nội dung sau khi sửa

`auth.py` đọc bảng `users`, cột `username` / `password_hash`, kiểm tra thêm `status = 'active'` và cập nhật `last_login_at` khi đăng nhập thành công:

```python
BANG_TAIKHOAN = os.getenv("AUTH_TABLE", "users")
COT_TAIKHOAN = os.getenv("AUTH_USER_COLUMN", "username")
COT_MATMA = os.getenv("AUTH_PASS_COLUMN", "password_hash")
COT_TRANG_THAI = os.getenv("AUTH_STATUS_COLUMN", "status")
COT_DANG_NHAP_CUOI = os.getenv("AUTH_LAST_LOGIN_COLUMN", "last_login_at")
TRANG_THAI_HOAT_DONG = "active"
```

```python
_GOI_Y_TAIKHOAN = (
    "username", "account", "user_name", "user", "account_name",
    "taikhoan", "ten_dang_nhap", "email", "login",
)
_GOI_Y_MATMA = ("password_hash", "pass", "password", "matma", "passwd", "hash")
_GOI_Y_TRANG_THAI = ("status", "trang_thai")
```

```python
cot_taikhoan, cot_matma, cot_trang_thai = _do_cot()
if cot_trang_thai:
    trang_thai = str(row.get(cot_trang_thai) or "").strip().lower()
    if trang_thai and trang_thai != TRANG_THAI_HOAT_DONG:
        return None
```

```python
def _cap_nhat_dang_nhap_cuoi(taikhoan: str) -> None:
    """Ghi thời điểm đăng nhập gần nhất; lỗi quyền ghi không chặn đăng nhập."""
    cot_taikhoan = _do_cot()[0]
    try:
        supabase.table(BANG_TAIKHOAN).update(
            {COT_DANG_NHAP_CUOI: datetime.now(timezone.utc).isoformat()}
        ).eq(cot_taikhoan, taikhoan).execute()
    except Exception as e:
        print("[AUTH-LAST-LOGIN-ERROR]", repr(e))
```

`templates/login.html`:

```html
<p>Dùng tài khoản trong bảng <span class="mono">users</span> để tiếp tục.</p>
...
value="{{ taikhoan }}" placeholder="Nhập tên tài khoản"
```

`templates/index.html`:

```html
<p class="workspace__lead">Đây là màn hình tạm sau khi đăng nhập thành công bằng bảng users.</p>
```

## 3. Thay đổi chi tiết

| Hạng mục | Trước | Sau |
|---|---|---|
| Bảng đăng nhập | `login` | `users` |
| Cột tài khoản | `account` | `username` |
| Cột mật mã | `pass` | `password_hash` |
| Trạng thái | Không kiểm tra | Chỉ cho đăng nhập khi `status = 'active'` |
| Lần đăng nhập cuối | Không ghi | Cập nhật `last_login_at` (lỗi ghi không chặn đăng nhập) |
| Chữ trên form đăng nhập / trang chủ | `login` | `users` |
| `.env.example` | `AUTH_TABLE=login`, `AUTH_USER_COLUMN=account`, `AUTH_PASS_COLUMN=pass` | `users`, `username`, `password_hash`, thêm `AUTH_STATUS_COLUMN`, `AUTH_LAST_LOGIN_COLUMN` |
| `db/bao_mat_dang_nhap.sql` | Hàm `dang_nhap()` đọc `public.login` | Đọc `public.users`, chỉ `status = 'active'` |
| `docs/quanhe__menu_table_file.md` | Tham chiếu bảng `login` | Tham chiếu bảng `users` |

## 4. Kiểm chứng

- Cột tự dò được: `('username', 'password_hash', 'status')`.
- Sai mật khẩu / tài khoản không tồn tại → `None`.
- Tài khoản `NB` đúng mật khẩu (đã chặn ghi DB khi thử) → trả về `NB`.
- Tài khoản `status = 'inactive'` (giả lập) → `None`.
- `GET /login` → 200, hiển thị bảng `users`; `GET /sodautu/` chưa đăng nhập → 302 `/login`.
- `py_compile auth.py app.py` không lỗi.

## 5. Ghi chú / việc còn lại

- Bảng `users` hiện có 1 tài khoản: `username = 'NB'`, `status = 'active'`, `password_hash` đang là mật mã thô; lần đăng nhập thành công đầu tiên app sẽ tự băm scrypt và cập nhật `last_login_at`.
- Tài khoản `pb.ngocbich` của bảng `login` cũ không còn dùng để đăng nhập (bảng `login` chưa bị xóa).
- Nếu bật `AUTH_RPC`, cần chạy lại `db/bao_mat_dang_nhap.sql` (đã cập nhật sang `users`) trên Supabase.
