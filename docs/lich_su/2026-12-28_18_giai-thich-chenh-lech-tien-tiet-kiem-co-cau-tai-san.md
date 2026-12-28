# Hỏi đáp — vì sao số Tiết kiệm ở Cơ cấu tài sản khác Tổng vốn đang gửi ở Sổ tiết kiệm

- **Thời gian:** 2026-12-28 21:10
- **Loại:** Hỏi đáp / kiểm tra số liệu (không sửa mã)
- **Tệp liên quan:** `static/thongketaisan.js`, `static/ledger.js`
- **Trạng thái:** Hoàn tất

## Yêu cầu (nguyên văn)

> bạn kiểm tra xem tại sao 2 số tiền tiết kiệm lại khác nhau [Image 1] [Image 2]

- Ảnh 1: thẻ **Cơ cấu tài sản** — dòng `Tiết kiệm 378.833.373 ₫ (53,3%)`.
- Ảnh 2: màn hình **Sổ tiết kiệm** — thẻ `TỔNG VỐN ĐANG GỬI 356.000.000 ₫`, `LÃI CHƯA TẤT TOÁN 22.833.373 ₫`.

## Kết luận

Không phải lỗi: hai số đo hai thứ khác nhau.

- `TỔNG VỐN ĐANG GỬI` (356.000.000 ₫) chỉ là **gốc** của các sổ tiết kiệm đang gửi (chưa tất toán).
- `Tiết kiệm` ở **Cơ cấu tài sản** (378.833.373 ₫) là **giá trị hiện tại** của kênh tiết kiệm = gốc đang gửi + lãi chưa tất toán.

Kiểm tra số học:

```
356.000.000 (gốc đang gửi)
+ 22.833.373 (lãi chưa tất toán)
= 378.833.373 ₫  → đúng bằng số ở Cơ cấu tài sản (53,3%)
```

## Căn cứ trong mã

- `static/thongketaisan.js` — `tinhTietKiem()` trả về:
  - `vonDauTu: vonHienTai` (gốc đang gửi)
  - `laiChuaChot: laiChua` (lãi chưa tất toán khi sổ còn đang gửi)
  - `giaTri: vonDauTu + laiChua` (giá trị hiện tại)
- `renderDonut()` cộng `p.giaTri` theo kênh → Tiết kiệm = gốc + lãi chưa tất toán.
- Thẻ KPI ở **Sổ tiết kiệm** (`static/ledger.js`) tách riêng `Tổng vốn đang gửi` (gốc) và `Lãi chưa tất toán` (lãi), nên nhìn riêng thẻ gốc sẽ thấy nhỏ hơn 22.833.373 ₫.
- Tương tự, thẻ KPI `Tổng vốn đầu tư` của Thống Kê Tài Sản (679.599.913 ₫) cũng tính theo gốc/vốn, không cộng lãi chưa tất toán; còn `Giá trị hiện tại` (687.187.623 ₫) mới cộng lãi và chênh lệch giá thị trường.

## Ghi chú / việc còn lại

- Không thay đổi mã hay giao diện. Nếu muốn thẻ `TỔNG VỐN ĐANG GỬI` bên Sổ tiết kiệm hiển thị luôn cả lãi chưa tất toán (378.833.373 ₫) hoặc đổi nhãn cho rõ là chỉ tính gốc thì cần yêu cầu riêng.
