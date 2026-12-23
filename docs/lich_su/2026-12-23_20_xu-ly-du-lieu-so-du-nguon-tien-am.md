# Xử lý dứt điểm số dư Nguồn tiền bị âm

- **Thời gian:** 2026-12-23 11:29
- **Loại:** Sửa dữ liệu
- **Tệp liên quan:** dữ liệu `investment_transactions` và `cash_flow_transactions` (Supabase), `docs/lich_su/2026-12-23_19_kiem-tra-so-du-nguon-tien-am.md`
- **Trạng thái:** Hoàn tất

## Yêu cầu (nguyên văn)

> bạn xử lý sao cho đúng nhất cho tôi là được

## Nội dung xử lý

Dòng **Rút tiền 500.000 ₫** ngày 2026-12-23 (kênh `Tiền mặt`, mục đích `Đầu Tư Cổ Phiếu`) được tạo lúc 11:17 khi Nguồn tiền chỉ còn 100.000 ₫ — vượt số tiền đã nạp nên không hợp lệ. Đã xóa:

| Bảng | Bản ghi | Kết quả |
|---|---|---|
| `investment_transactions` | `id = 2f3786e4-1185-40d4-9be4-35deeeb6bd33` (Tiền mặt / Rút tiền / 500.000 ₫) | Đã xóa |
| `cash_flow_transactions` | `id = 2f3786e4-1185-40d4-9be4-35deeeb6bd33` (metadata withdraw 500.000 ₫) | Đã xóa |

## Kết quả sau khi xử lý

Nguồn tiền còn 3 dòng:

| Ngày | Hành động | Số tiền | Nguồn |
|---|---|---:|---|
| 2026-12-19 | Nạp tiền | 1.000.000 ₫ | Từ Tiền lương |
| 2026-12-21 | Rút tiền | 1.000.000 ₫ | Chi tiêu |
| 2026-12-23 | Nạp tiền | 100.000 ₫ | Tài khoản ngân hàng (đồng bộ từ chi tiêu "tét") |

- Tổng nạp 1.100.000 ₫ − tổng rút 1.000.000 ₫ = **Số tiền còn lại 100.000 ₫** (không còn âm).
- Tiền mặt kênh Cổ phiếu trở lại 0 ₫ (không còn bị cộng nhầm 500.000 ₫).
- Từ nay rút vượt số đã nạp từ Sổ đầu tư sẽ bị chặn (xem `2026-12-23_19_kiem-tra-so-du-nguon-tien-am.md`).

## Ghi chú / việc còn lại

- Không cần khởi động lại server vì chỉ sửa dữ liệu; tải lại trang Nguồn tiền (Ctrl+F5) để thấy số mới.
