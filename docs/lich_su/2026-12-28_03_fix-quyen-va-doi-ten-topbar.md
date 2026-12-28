# Kiểm tra quyền tài khoản chưa vào được Sổ đầu tư và đổi tên thanh trên cùng

- **Thời gian:** 2026-12-28 12:25
- **Loại:** Kiểm tra / Sửa lỗi / Điều chỉnh UI
- **Tệp liên quan:** `templates/sodautu.html`, `templates/phanquyen.html`, `templates/khong_co_quyen.html`
- **Trạng thái:** Hoàn tất

## Yêu cầu (nguyên văn)

> sao tài khoản của tôi chưa có quyền và bạn điều chỉnh thêm tên này [ảnh: thanh trên cùng đang ghi "SỔ ĐẦU TƯ"]

## 1. Nội dung hiện tại (trước khi sửa)

Tài khoản `pb.ngocbich` trên Supabase đã có đủ 10 dòng quyền (xem/thêm/sửa/xóa/xuất đều bật), nhưng tiến trình `app.py` đang chạy từ 07:50 chưa được khởi động lại nên vẫn dùng mã kiểm tra quyền cũ `investment-ledger` — mã này đã bị xóa khỏi `system_menus`, vì vậy màn hình báo "Không đủ quyền".

Thanh trên cùng hiển thị tên ứng dụng là `Sổ Đầu Tư`:

```html
<span>Sổ Đầu Tư</span>
```

## 2. Nội dung sau khi sửa

Đã khởi động lại ứng dụng để nạp mã kiểm tra quyền mới; tài khoản `pb.ngocbich` vào được ngay với đủ 10 quyền.

Thanh trên cùng đổi tên ứng dụng thành `Quản Lý Dòng Tiền` (đồng bộ với tên trên thanh điều hướng trái):

```html
<span>Quản Lý Dòng Tiền</span>
```

Áp dụng cho 3 template có thanh trên cùng dùng chung: `sodautu.html`, `phanquyen.html`, `khong_co_quyen.html`.

## 3. Thay đổi chi tiết

| Hạng mục | Trước | Sau |
|---|---|---|
| Tiến trình máy chủ | Chạy từ 07:50 với mã quyền cũ | Đã khởi động lại, nạp mã quyền mới |
| Tên trên thanh trên cùng | `Sổ Đầu Tư` | `Quản Lý Dòng Tiền` |

## 4. Kiểm chứng

- Truy vấn Supabase: `pb.ngocbich` có đủ 10 dòng trong `user_menu_permissions`, tất cả cột quyền đều `true`.
- Khởi động lại `app.py`, kiểm tra `http://127.0.0.1:5000/login` trả về HTTP 200.
- Không đổi mã quyền hay dữ liệu phân quyền.

## 5. Ghi chú / việc còn lại

- Sau mỗi lần sửa mã Python phía máy chủ (route, decorator quyền) cần khởi động lại `app.py` thì thay đổi mới có hiệu lực; sửa template/JS thì chỉ cần tải lại trang.
- Các trang khác (báo cáo, nguồn tiền, chi tiêu) vẫn giữ tên riêng trên thanh trên cùng theo từng màn hình.
