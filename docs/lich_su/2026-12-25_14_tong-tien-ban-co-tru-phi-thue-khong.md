# Giải thích TỔNG TIỀN BÁN có trừ phí + thuế không

- **Thời gian:** 2026-12-25 10:45
- **Loại:** Hỏi đáp
- **Tệp liên quan:** `static/pnl-report.js`
- **Trạng thái:** Hoàn tất

## Yêu cầu (nguyên văn)

> tổng tiền bán có trừ ra tiếng phí+thuế?

## Nội dung trả lời

**Có.** Cột `TỔNG TIỀN BÁN` dùng `sellCost` = tổng `total_amount` của các lệnh `Bán`, tức tiền bán `quantity × unit_price` **đã trừ** `fee_amount` (phí + thuế bán).

Ví dụ TCB:
- Tiền bán theo giá: `300 × 30.000 = 9.000.000 ₫`
- Phí & thuế bán 0,25%: `22.500 ₫`
- `TỔNG TIỀN BÁN = 9.000.000 − 22.500 = 8.977.500 ₫`

## Ghi chú

- `TỔNG TIỀN MUA` thì ngược lại: đã **cộng** phí mua.
- Cột `PHÍ & THUẾ` = tổng phí mua + phí/thuế bán.
