# Không thấy ngày dưới các cột giá (trừ Giá hiện tại)

- **Thời gian:** 2026-12-25 14:10
- **Loại:** Kiểm tra / Sửa lỗi vận hành
- **Tệp liên quan:** `bc_banggia.py`, `static/bc_banggia.js`, `app.py`
- **Trạng thái:** Hoàn tất (cần khởi động lại tiến trình server)

## Yêu cầu (nguyên văn)

> hiện tại tôi không thấy ngày để bên dưới giá [Image 1] — bảng giá chỉ có ngày `25/12/2026` dưới cột Giá hiện tại, các cột Cao nhất 6→1 tháng và Giá TB 6 tháng không có ngày.

## 1. Nội dung hiện tại (trước khi xử lý)

- Tiến trình `python.exe app.py` khởi động lúc **13:52:34**, trong khi `bc_banggia.py` được sửa để trả thêm `high_dates`, `avg_from`, `avg_to` lúc **13:55:43**.
- Server chạy `debug=False` nên vẫn dùng module Python cũ: API `/api/tinh-gia` chỉ trả `highs`, `avg6`, `last_date` (không có `high_dates`/`avg_from`/`avg_to`).
- Template tự reload nên trình duyệt đã tải JS mới (`v=202612251410`): JS mới hiển thị được ngày cho Giá hiện tại nhờ `last_date` cũ, còn các cột khác không có trường ngày để hiển thị.

## 2. Nội dung sau khi xử lý

Không cần sửa mã nguồn; mã hiện tại đã trả đủ dữ liệu (đã kiểm chứng bằng `_lay_chi_so('TCB', True)`):

```json
{"highs": {"1": 21850, "2": 34200, "3": 34400, "4": 35200, "5": 35200, "6": 35200},
 "high_dates": {"1": "2026-12-02", "2": "2026-10-26", "3": "2026-10-22", "4": "2026-08-27", "5": "2026-08-27", "6": "2026-08-27"},
 "avg6": 28470, "avg_from": "2026-06-25", "avg_to": "2026-12-25", "current": 18500, "last_date": "2026-12-25"}
```

## 3. Thay đổi chi tiết

| Hạng mục | Trước | Sau |
|---|---|---|
| Mã nguồn | Đúng, đã có trường ngày | Giữ nguyên |
| Tiến trình server | Chạy bản Python cũ từ 13:52:34 | Cần Ctrl+C rồi chạy lại `WPy64-3.13.12.0\python\python.exe app.py` |

## 4. Kiểm chứng

- `Get-CimInstance Win32_Process`: PID 24380 tạo lúc 13:52:34; `bc_banggia.py` sửa lúc 13:55:43 → server chưa nạp bản mới.
- Ảnh người dùng gửi: chỉ cột Giá hiện tại có ngày `25/12/2026`, đúng với triệu chứng JS mới + API Python cũ.

## 5. Ghi chú / việc còn lại

- Dừng server (Ctrl+C), chạy lại `D:\00.NB\INV\WPy64-3.13.12.0\python\python.exe app.py`, sau đó nhấn Ctrl+F5.
- Lưu ý: mỗi lần sửa mã Python (`app.py`, `bc_banggia.py`) đều phải khởi động lại server; chỉ sửa HTML/CSS/JS mới không cần.
