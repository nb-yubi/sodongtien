# Sửa lỗi bấm Đăng xuất vẫn ở lại giao diện cũ

- **Thời gian:** 2026-12-26 11:35
- **Loại:** Sửa lỗi logic + cache
- **Tệp liên quan:** `app.py`
- **Trạng thái:** Hoàn tất

## Yêu cầu (nguyên văn)

> nhấn đăng xuất không hiển thị ra UI đăng nhập, vẫn ở lại UI cũ, bạn kiểm tra lại giúp tôi nha

## Nguyên nhân

- `POST /logout` chỉ xóa phiên khi `csrf_token` gửi lên hợp lệ. Nếu token không khớp (ví dụ trang đang mở được render trước khi máy chủ nạp lại mã có `csrf_token` mới, hoặc token cũ trong trình duyệt), phiên **không bị xóa**; sau đó chuyển hướng tới `GET /login`, nhưng `/login` thấy còn phiên đăng nhập nên chuyển thẳng về menu chính → người dùng vẫn thấy giao diện cũ.
- Trang `/login` chưa có header chống cache nên trình duyệt có thể hiển thị bản cũ.

## 1. Trước khi sửa (`app.py`)

```python
@app.route("/logout", methods=["POST"])
def logout():
    if auth.csrf_hop_le(session, request.form.get("csrf_token", "")):
        session.clear()
    return redirect(url_for("login"))
```

```python
@app.after_request
def _khong_cache_giao_dien(response):
    if (
        request.path.startswith("/sodautu")
        or request.path.startswith("/phan-quyen")
        or request.path.startswith("/static/")
    ):
        response.headers["Cache-Control"] = "no-store, no-cache, must-revalidate, max-age=0"
        ...
```

## 2. Sau khi sửa

```python
@app.route("/logout", methods=["POST"])
def logout():
    # Luôn xóa phiên khi bấm Đăng xuất để không quay lại giao diện cũ.
    session.clear()
    return redirect(url_for("login"))
```

```python
@app.after_request
def _khong_cache_giao_dien(response):
    if (
        request.path.startswith("/sodautu")
        or request.path.startswith("/phan-quyen")
        or request.path.startswith("/static/")
        or request.path in ("/login", "/logout", "/doi-mat-khau", "/doi-mat-khau-cong-khai")
    ):
        response.headers["Cache-Control"] = "no-store, no-cache, must-revalidate, max-age=0"
        ...
```

## 3. Kiểm tra

- Flask test client:
  - `POST /logout` không cần token / token cũ: `302 → /login`, phiên bị xóa; sau đó `GET /sodautu/` và `GET /` đều `302 → /login`; `GET /login` trả về trang đăng nhập.
  - `POST /logout` có token hợp lệ: `302 → /login`; `GET /login` hiển thị trang đăng nhập.
  - `/login`, `/logout`, `/doi-mat-khau` có header `Cache-Control: no-store`.
