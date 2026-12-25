# Sửa lỗi BuildError `bc_banggia.trang_chu` khi mở Sổ Đầu Tư

- **Thời gian:** 2026-12-25 13:55
- **Loại:** Kiểm tra / Sửa lỗi vận hành
- **Tệp liên quan:** `app.py`, `bc_banggia.py`, `templates/sodautu.html`
- **Trạng thái:** Hoàn tất (cần khởi động lại tiến trình server)

## Yêu cầu (nguyên văn)

> đã bị lỗi [Image 1] — `werkzeug.routing.exceptions.BuildError: Could not build url for endpoint 'bc_banggia.trang_chu'` tại `templates/sodautu.html` dòng 133 khi `GET /sodautu/`.

## 1. Nội dung hiện tại (trước khi xử lý)

Tiến trình `python.exe app.py` đang chạy từ **08:11:07**, trong khi `bc_banggia.py` được tạo lúc **13:41:40** và `app.py` được sửa để đăng ký blueprint lúc **13:43:15**. Server chạy `debug=False` nên không tự nạp lại mã Python; template tự reload (`TEMPLATES_AUTO_RELOAD=True`) đã thấy link mới `url_for('bc_banggia.trang_chu')` nhưng app cũ chưa có blueprint `bc_banggia` → BuildError 500.

## 2. Nội dung sau khi xử lý

Mã nguồn đã đúng (không cần sửa thêm):

```python
from bc_banggia import bp as bc_banggia_bp
...
app.register_blueprint(bc_banggia_bp, url_prefix="/sodautu/bang-gia")
```

Kiểm tra bằng Flask test client: `GET /sodautu/bang-gia/` và `GET /sodautu/bao-cao-loi-lo` đều trả 200, có link `/sodautu/bang-gia/` và chữ `Bảng giá`.

## 3. Thay đổi chi tiết

| Hạng mục | Trước | Sau |
|---|---|---|
| Mã nguồn | Đã đăng ký blueprint trong `app.py` | Giữ nguyên |
| Tiến trình server | Chạy bản cũ từ 08:11, chưa có blueprint | Cần dừng (Ctrl+C) và chạy lại `WPy64-3.13.12.0\python\python.exe app.py` |

## 4. Kiểm chứng

- `Get-CimInstance Win32_Process` xác nhận tiến trình python PID 16108 khởi tạo 08:11:07, trước thời điểm sửa `app.py` (13:43:15).
- Test client với mã nguồn hiện tại: các trang `/sodautu/bang-gia/`, `/sodautu/bao-cao-loi-lo` trả 200 và render đúng.

## 5. Ghi chú / việc còn lại

- Dừng server trong cửa sổ cmd hiện tại bằng `Ctrl+C`, chạy lại `D:\00.NB\INV\WPy64-3.13.12.0\python\python.exe app.py`, sau đó nhấn `Ctrl+F5` trên trình duyệt.
- Lỗi 404 `/favicon.ico` trong log không liên quan (favicon thật là `/static/favicon.svg`).
