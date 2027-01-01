# Vì sao ô chọn `Nạp vào` không có lựa chọn

- **Thời gian:** 2027-01-01 12:42
- **Loại:** Kiểm tra / khởi động lại máy chủ
- **Tệp liên quan:** `cash.py`, `templates/quanlydongtien.html`, `static/cashflow.js`
- **Trạng thái:** Đã xử lý

## Yêu cầu (nguyên văn)

> tại sao không có [Ảnh: form sửa giao dịch Nguồn tiền, ô `Nạp vào` chỉ hiển thị `Chọn nơi nạp`, không có các lựa chọn]

## Nguyên nhân

- Mã nguồn đã có `cash.NAP_VAO` và `api_data` trả `meta.nap_vao`, nhưng tiến trình Flask đang chạy (`python.exe app.py`, ProcessId 15000) được khởi động lúc **09:32:42**, trước thời điểm sửa `cash.py` (~12:15).
- `app.py` chạy `debug=False` nên tiến trình giữ mã Python cũ trong bộ nhớ; API `/sodautu/dong-tien/api/data` trả `meta` không có `nap_vao`.
- Phía trình duyệt đã nhận template/JS mới (có cột `NẠP VÀO` và trường `Nạp vào`) nên khi tải dữ liệu, `state.meta.nap_vao` bị `undefined` → danh sách chỉ có option mặc định `Chọn nơi nạp`.

## Cách xử lý

- Dừng tiến trình cũ (ProcessId 15000) và khởi động lại `app.py` bằng `WPy64-3.13.12.0\python\python.exe` lúc **12:42:24** (ProcessId 22020).
- Kiểm tra `GET http://127.0.0.1:5000/login` trả về HTTP 200.
- Không cần sửa mã nguồn; sau khi tải lại trang, `meta.nap_vao` có 3 giá trị: `Tài khoản ngân hàng`, `Thẻ tín dụng`, `Tiền mặt`.
