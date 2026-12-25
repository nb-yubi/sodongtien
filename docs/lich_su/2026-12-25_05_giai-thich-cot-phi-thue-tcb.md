# Giải thích cột PHÍ & THUẾ (ví dụ mã TCB = 29.052 ₫)

- **Thời gian:** 2026-12-25 09:10
- **Loại:** Hỏi đáp
- **Tệp liên quan:** `static/pnl-report.js`, `docs/2.baocaoloilocophieu.md`
- **Trạng thái:** Hoàn tất

## Yêu cầu (nguyên văn)

> vậy còn phí này thì sao?
> (Ảnh chụp dòng TCB: khoanh đỏ cột TỔNG TIỀN MUA = 4.374.552 và cột PHÍ & THUẾ = 29.052)

## Nội dung trả lời

Cột `PHÍ & THUẾ` lấy từ `fees` — cộng `fee_amount` của **tất cả** giao dịch của mã (cả lệnh `Mua` lẫn lệnh `Bán`), không phải phí riêng của lệnh bán.

Với TCB (2 lệnh: 1 Mua 300 CP, 1 Bán 300 CP):
- Phí mua 0,15%: `4.368.000 × 0,15% = 6.552 ₫`
- Phí & thuế bán 0,25%: `9.000.000 × 0,25% = 22.500 ₫`
- **Phí & Thuế: `6.552 + 22.500 = 29.052 ₫`**

Mối liên hệ với 2 cột tiền:
- `TỔNG TIỀN MUA` (`4.374.552`) = tiền mua `4.368.000` **đã gồm** phí mua `6.552`.
- `TỔNG TIỀN BÁN` (`8.977.500`) = tiền bán `9.000.000` **đã trừ** phí/thuế bán `22.500`.
- `PHÍ & THUẾ` (`29.052`) là cột thông tin tổng phí cả 2 chiều để theo dõi, không cộng thêm lần nữa vào tiền mua/bán.

## Ghi chú

- Nếu muốn `PHÍ & THUẾ` chỉ hiển thị phí/thuế của lệnh Bán (hoặc tách 2 dòng phí mua – phí bán) thì cần đổi công thức/cách hiển thị trong `dongHTML` (chưa sửa theo yêu cầu này).
