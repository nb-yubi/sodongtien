# Giải thích TỔNG TIỀN MUA có gồm phí không

- **Thời gian:** 2026-12-25 10:40
- **Loại:** Hỏi đáp
- **Tệp liên quan:** `static/pnl-report.js`
- **Trạng thái:** Hoàn tất

## Yêu cầu (nguyên văn)

> tổng tiền mua có bao gồm phí không?

## Nội dung trả lời

**Có.** Cột `TỔNG TIỀN MUA` dùng `buyCost` = tổng `total_amount` của các lệnh `Mua`, tức `quantity × unit_price + fee_amount`, nên **đã bao gồm phí mua**.

Ví dụ TCB: `300 × 14.560 = 4.368.000 ₫`, phí mua 0,15% = `6.552 ₫` → `TỔNG TIỀN MUA = 4.374.552 ₫`.

Đối chiếu:
- `TỔNG TIỀN BÁN` = tổng `total_amount` lệnh `Bán` = tiền bán trừ phí & thuế bán (TCB: `9.000.000 − 22.500 = 8.977.500 ₫`).
- Cột `PHÍ & THUẾ` = tổng phí mua + phí/thuế bán (TCB: `6.552 + 22.500 = 29.052 ₫`).

## Ghi chú

- Vì `TỔNG TIỀN MUA` đã gồm phí mua nên so với `TỔNG TIỀN BÁN` (đã trừ phí bán) là dòng tiền thực; còn `Giá vốn TB` (`avgBuyPrice`) chưa gồm phí mua.
