# Tắt cache giao diện Sổ đầu tư

- **Thời gian:** 2026-12-14 13:53
- **Loại:** Sửa lỗi
- **Tệp liên quan:** `app.py`
- **Trạng thái:** Hoàn tất

## Yêu cầu (nguyên văn)

> vẫn là menu cũ, bạn test cho tôi xem

## 1. Nội dung hiện tại (trước khi sửa)

Máy chủ test render đã có menu mới, nhưng HTTP chưa gửi rõ header ngăn trình duyệt
giữ hoặc tái sử dụng bản giao diện cũ.

## 2. Nội dung sau khi sửa

Thêm `after_request` cho các route `/sodautu` và tài nguyên `/static`:

```python
@app.after_request
def _khong_cache_giao_dien(response):
    if request.path.startswith("/sodautu") or request.path.startswith("/static/"):
        response.headers["Cache-Control"] = "no-store, no-cache, must-revalidate, max-age=0"
        response.headers["Pragma"] = "no-cache"
        response.headers["Expires"] = "0"
    return response
```

## 3. Thay đổi chi tiết

| Hạng mục | Trước | Sau |
|---|---|---|
| Route `/sodautu` | Không ép ngăn cache | Gửi header không cache |
| CSS/JS trong `/static` | Có thể dùng bản cũ từ trình duyệt | Gửi header không cache |
| Template menu | Đã chứa cấu trúc mới | Buộc tải lại bản template mới |

## 4. Kiểm chứng

- Flask test client render trang `/sodautu/` trả `200`.
- HTML trả về có chuỗi `Trạng thái vị thế`, `Tất cả mã`, `Đang nắm giữ`,
  `Đã chốt lời / lỗ`, `rail-con-co-phieu` và `rail-con-dong-tien`.
- `app.py` biên dịch thành công bằng `py_compile`.
