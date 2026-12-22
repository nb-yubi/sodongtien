# Kiểm tra vì giao diện Chi tiêu vẫn hiện nhãn/thứ tự cũ — cache template server

- **Thời gian:** 2026-12-22 11:10
- **Loại:** Sửa lỗi
- **Tệp liên quan:** `app.py`, `templates/quanlychitieu.html`
- **Trạng thái:** Hoàn tất

## Yêu cầu (nguyên văn)

> [Image 1] giao diện vẫn chưa sửa, kiểm tra lại giúp tôi

(Ảnh chụp màn hình Chi tiêu vẫn hiện `CHI TIÊU THÁNG CHỌN`, `NGÂN SÁCH CÒN LẠI`, `ĐÃ NẠP THÁNG CHỌN` theo thứ tự cũ.)

## 1. Nội dung hiện tại (trước khi sửa)

`app.py` — cấu hình Flask không bật tự nạp lại template:

```python
app.config.update(
    SESSION_COOKIE_HTTPONLY=True,
    SESSION_COOKIE_SAMESITE="Lax",
    SESSION_COOKIE_SECURE=False,  # đổi thành True khi chạy HTTPS
)
```

Thời điểm: server (PID 14576) khởi động `10:52:56`; `templates/quanlychitieu.html` sửa xong `11:05:34`. Kiểm tra bằng Python: `DEBUG=False`, `TEMPLATES_AUTO_RELOAD=None`, `app.jinja_env.auto_reload=False`.

## 2. Nội dung sau khi sửa

`app.py` — bật tự nạp lại template khi file HTML thay đổi:

```python
app.config.update(
    SESSION_COOKIE_HTTPONLY=True,
    SESSION_COOKIE_SAMESITE="Lax",
    SESSION_COOKIE_SECURE=False,  # đổi thành True khi chạy HTTPS
    # Template HTML đổi xong là có hiệu lực ngay, không cần khởi động lại server.
    TEMPLATES_AUTO_RELOAD=True,
)
```

Khởi động lại server: dừng PID 14576, chạy lại bằng `WPy64-3.13.12.0\python\python.exe app.py` → PID mới 18136, vẫn lắng nghe `127.0.0.1:5000`.

## 3. Thay đổi chi tiết

| Hạng mục | Trước | Sau |
|---|---|---|
| Template trên đĩa | Đã đúng (git diff xác nhận) | Giữ nguyên, không sửa thêm |
| `TEMPLATES_AUTO_RELOAD` | `None` → Jinja `auto_reload=False` | `True` → nạp template mới ngay |
| Tiến trình server | PID 14576 (chạy từ 10:52:56) | PID 18136 (khởi động lại sau 11:05) |

## 4. Kiểm chứng

- `git diff -- templates/quanlychitieu.html`: 3 nhãn mới và thứ tự Đã nạp → Đã chi tiêu → Còn lại đều có trên đĩa từ trước.
- Flask test client render `/sodautu/chi-tieu/` → trả đúng 3 dòng `kpi__label` mới.
- Gọi trực tiếp server đang chạy `http://127.0.0.1:5000/sodautu/chi-tieu/` (kèm session cookie hợp lệ) → `STATUS 200`, HTML trả về:

```html
<div class="kpi__label">TIỀN MẶT ĐÃ NẠP</div>
<div class="kpi__label">TIỀN MẶT ĐÃ CHI TIÊU</div>
<div class="kpi__label">TIỀN MẶT CÒN LẠI</div>
```

## 5. Ghi chú / việc còn lại

- Nguyên nhân không phải cache trình duyệt: `app.py` đã có header `no-store` cho `/sodautu` và `/static/` từ trước; lần này là **cache template trong bộ nhớ server** do `debug=False`.
- Nếu trình duyệt vẫn hiện bản cũ, tải lại trang (Ctrl+F5) một lần sau khi server đã khởi động lại.
- Các lần chỉnh `templates/*.html` sau đây không cần restart server nhờ cấu hình mới.
