# Giải thích hai số lãi/lỗ chưa chốt khác nhau

- **Thời gian:** 2026-12-24 08:47
- **Loại:** Hỏi đáp (không thay đổi mã nguồn)
- **Tệp liên quan:** `static/ledger.js`, `templates/sodautu.html`
- **Trạng thái:** Hoàn tất

## Yêu cầu (nguyên văn)

> bạn xem giúp tôi sao 2 con số này nó khác nhau vậy

(Ảnh: thẻ KPI `Lãi/Lỗ chưa chốt` = `-5.274.601 ₫`; dòng `Tổng` của bảng = `-4.760.040 ₫`.)

## Trả lời

- Thẻ KPI `Lãi/Lỗ chưa chốt` = `Giá trị thị trường − Tổng vốn đầu tư`, trong đó `Tổng vốn đầu tư` là giá vốn bình quân **đã gồm phí mua** × số lượng đang giữ.
  - Giá trị thị trường: `338.280.800 ₫`
  - Tổng vốn đầu tư: `343.555.401 ₫`
  - Chênh lệch: `-5.274.601 ₫`
- Dòng `Tổng` của cột `Tổng chênh lệch` (cột `Lãi / Kỳ vọng` của các lệnh Mua) chỉ tính `(Giá hiện tại − Giá mua) × Số lượng`, **chưa trừ phí mua**: `-4.760.040 ₫`.
- Chênh lệch giữa hai số đúng bằng tổng phí mua của 6 lệnh đang giữ: `514.561 ₫`
  - VAB `26.036` + TCB `6.552` + HCM `284.922` + DPG `110.100` + CTG `52.755` + BSR `34.196`.
- Kiểm tra: `-5.274.601 + 514.561 = -4.760.040`.
- Kết luận: hai số khác nhau do phạm vi tính toán khác nhau (một bên gồm phí mua, một bên chưa gồm phí mua), không phải lỗi cộng dồn.
