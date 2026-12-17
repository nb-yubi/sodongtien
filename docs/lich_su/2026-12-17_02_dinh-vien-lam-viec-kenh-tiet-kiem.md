# Định vị phạm vi làm việc: menu Kênh đầu tư / Tiết kiệm

- **Thời gian:** 2026-12-17 09:48
- **Loại:** Tài liệu (định hướng làm việc)
- **Tệp liên quan:** `templates/sodautu.html`
- **Trạng thái:** Hoàn tất

## Yêu cầu (nguyên văn)

> bây giờ mình sẽ làm việc với menu kênh đầu tư/tiết kiệm, nếu tôi không nói đổi sang menu khác thì mình vẫn làm việc với menu này nhé

## 1. Nội dung hiện tại (trước khi sửa)

Không có thay đổi code. Xác định phạm vi làm việc cho các yêu cầu tiếp theo:

- Menu nằm ở thanh điều hướng trái (`#category-rail`) trong `templates/sodautu.html`:
  - Menu mẹ `Kênh đầu tư` (dòng 82–100), gồm 4 kênh con: `Cổ phiếu`, `Tiết kiệm`, `Chứng chỉ quỹ`, `Tự động sinh lời`.
  - Mục đang làm việc: nút `data-cat="Tiết kiệm"` (dòng 90–92).
- Bảng dữ liệu của kênh Tiết kê ở header bảng (dòng 307–311): `Tổng tiền`, `Lãi dự tính`, `Lãi thực lãnh` (2 cột lãi ẩn mặc định, chỉ hiện khi chọn kênh Tiết kiệm).
- Yêu cầu gần nhất liên quan: [53 — điều chỉnh bảng kênh Tiết kiệm](2026-12-17_01_dieu-chinh-bang-tiet-kiem.md).

## 2. Nội dung sau khi sửa

Không có thay đổi code. Phạm vi làm việc được cố định:

- Làm việc với menu **Kênh đầu tư / Tiết kiệm** cho đến khi người dùng yêu cầu đổi sang menu khác.

## 3. Thay đổi chi tiết

| Hạng mục | Trước | Sau |
|---|---|---|
| Phạm vi làm việc | Chưa xác định | Menu Kênh đầu tư / Tiết kiệm, giữ nguyên đến khi có yêu cầu đổi |

## 4. Kiểm chứng

Không cần kiểm chứng (không đổi code).

## 5. Ghi chú / việc còn lại

- Mọi yêu cầu tiếp theo mặc định áp dụng cho kênh `Tiết kiệm` trong `templates/sodautu.html` trừ khi người dùng nói đổi menu.
