# Kiểm tra giao dịch "Tiền cho người bồi thường mặt bằng" có được lưu không

- **Thời gian:** 2026-12-24 21:48
- **Loại:** Kiểm tra
- **Tệp liên quan:** `chitieu.py`, bảng Supabase `expense_transactions` (không sửa mã nguồn)
- **Trạng thái:** Hoàn tất

## Yêu cầu (nguyên văn)

> bạn kiểm tra thông tin này có đc lưu không

Kèm ảnh màn hình **Quản lý chi tiêu** tháng `2026/12`, khoanh đỏ thông báo: `Đã thêm giao dịch Tiền cho người bồi thường mặt bằng`.

## 1. Kết quả kiểm tra DB

Đọc bảng `expense_transactions` qua `chitieu.doc_chi_tieu()` — **có lưu**, nhưng là **2 dòng** cùng tên, đều có `tx_date` tháng 7/2026 nên không hiển thị khi đang lọc tháng `2026/12`:

| ID | Ngày giao dịch | Nhóm chi | Danh mục | Nguồn tiền | Nội dung | Số tiền | Thời điểm tạo |
|---|---|---|---|---:|---|---:|---|
| `afb1b78e-dd81-4293-8461-723dec0f8a86` | 2026-07-16 | Cố Định | 39 đường số 3 | Tài khoản ngân hàng | Tiền cho người bồi thường mặt bằng | 5.000.000 ₫ | 2026-12-24 21:46:34 |
| `a2e16a4e-ff21-445d-a34b-ae7b7af69f5a` | 2026-07-15 | Cố Định | 39 đường số 3 | Tài khoản ngân hàng | Tiền cho người bồi thường mặt bằng | 5.000.000 ₫ | 2026-12-24 21:47:10 |

- Cả 2 dòng `record_type = 'expense'`, `note = null`, `linked_cash_flow_id = null`.
- Tổng `expense_transactions`: 15 dòng; tháng `2026/12` có 12 dòng (không có 2 dòng tháng 7).
- Biểu đồ "Cơ cấu chi tiêu theo danh mục" hiển thị `39 đường số 3` với `0 ₫` vì đang xem tháng `2026/12`.

## 2. Kết luận

Dữ liệu **đã được lưu thành công**. Muốn thấy trên màn hình cần chọn tháng `2026/07` hoặc bỏ lọc tháng. Hiện có 2 bản ghi trùng nội dung ở 2 ngày liền nhau (15/07 và 16/07) — nếu chỉ muốn nhập 1 lần thì cần xóa bớt 1 dòng.
