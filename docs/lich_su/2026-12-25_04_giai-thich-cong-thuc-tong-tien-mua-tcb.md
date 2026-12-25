# Giải thích cách tính cột TỔNG TIỀN MUA (ví dụ mã TCB = 4.374.552 ₫)

- **Thời gian:** 2026-12-25 09:05
- **Loại:** Hỏi đáp
- **Tệp liên quan:** `static/pnl-report.js`, `docs/2.baocaoloilocophieu.md`
- **Trạng thái:** Hoàn tất

## Yêu cầu (nguyên văn)

> tại sao bạn tính ra được con số này
> (Ảnh chụp dòng TCB: SL mua/bán 300 / 300, Giá vốn TB 14.560, Giá hiện tại 18.800, khoanh đỏ cột TỔNG TIỀN MUA = 4.374.552)

## Nội dung trả lời

Cột `TỔNG TIỀN MUA` lấy từ `buyCost` trong `static/pnl-report.js` — là tổng `total_amount` của các lệnh `Mua` (tức `quantity × unit_price + fee_amount`, đã gồm phí mua 0,15%).

Với TCB:
- Tiền mua theo giá: `300 × 14.560 = 4.368.000 ₫`
- Phí mua 0,15%: `4.368.000 × 0,15% = 6.552 ₫`
- Tổng tiền mua: `4.368.000 + 6.552 = 4.374.552 ₫`

Đối chiếu cột `TỔNG TIỀN BÁN` (cũng dùng `total_amount`):
- Tiền bán theo giá: `300 × 30.000 = 9.000.000 ₫`
- Phí & thuế bán 0,25%: `22.500 ₫`
- Tổng tiền bán thu về: `9.000.000 − 22.500 = 8.977.500 ₫`

## Ghi chú

- Nếu muốn `TỔNG TIỀN MUA` không gồm phí (chỉ `quantity × unit_price`) hoặc dùng `buyQty × avgBuyPrice` thì cần đổi công thức trong `dongHTML`/`tinhMa` (chưa sửa theo yêu cầu này).
