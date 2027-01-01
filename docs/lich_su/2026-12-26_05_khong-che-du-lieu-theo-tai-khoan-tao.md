# Khống chế dữ liệu: tài khoản nào tạo chỉ tài khoản đó thấy

- **Thời gian:** 2026-12-26 10:05
- **Loại:** Logic / bảo mật dữ liệu
- **Tệp liên quan:** `phanquyen.py`, `sodautu.py`, `kdt_cophieu.py`, `kdt_tietkiem.py`, `cash.py`, `chitieu.py`, `bc_banggia.py`
- **Trạng thái:** Hoàn tất

## Yêu cầu (nguyên văn)

> bạn thêm khống chế, dữ liệu của tài khoản nào tạo thì chỉ có tài khoản đó xem thôi

## 1. Trước khi sửa

- Các cột `owner_username` đã được bổ sung trên Supabase cho 4 bảng `investment_transactions`, `cash_flow_transactions`, `expense_transactions`, `expense_monthly_budgets`; toàn bộ dữ liệu cũ đã được gán về `pb.ngocbich` (19 giao dịch đầu tư, 3 dòng tiền, 16 khoản chi, 1 ngân sách tháng).
- Phần lọc theo chủ đã có ở các truy vấn đọc chính, nhưng còn một số truy vấn ghi/xóa/đồng bộ nội bộ (xóa dòng liên kết, rollback, cập nhật metadata, xóa bản ghi chi tiêu liên kết…) chưa kèm điều kiện `owner_username`; một số lệnh cập nhật/xóa chỉ dựa vào kiểm tra `la_chu` trước đó.
- Cần xác nhận cách ly hoạt động thực tế khi cột đã tồn tại và khóa chặt mọi đường ghi/xóa.

## 2. Sau khi sửa

- Toàn bộ truy vấn đọc/ghi/xóa trên 4 bảng dữ liệu nghiệp vụ đều đi qua `phanquyen.loc_chu(query, bảng)` (thêm `owner_username = tài khoản đang đăng nhập`) và `phanquyen.gan_chu(row, bảng)` khi tạo mới:
  - `sodautu.py`: đọc danh sách/số dư/ngân sách; thêm/sửa/xóa giao dịch đều giới hạn theo chủ.
  - `cash.py`: đọc nguồn tiền, tổng hợp, số dư, metadata; thêm/sửa/xóa và các bước rollback/đồng bộ/xóa liên kết đều lọc theo chủ.
  - `chitieu.py`: đọc chi tiêu/ngân sách/số dư nguồn tiền; thêm/sửa/xóa, đồng bộ hai chiều, xóa dòng liên kết đều lọc theo chủ; ngân sách tháng ghi theo cặp `(budget_month, owner_username)`.
  - `kdt_cophieu.py`: kiểm tra tồn cổ phiếu, dọn dòng đồng bộ, tạo/cập nhật/xóa dòng nguồn tiền đi kèm đều lọc theo chủ.
  - `kdt_tietkiem.py`: cập nhật lãi thực lãnh theo chủ.
  - `bc_banggia.py`: đọc giao dịch cổ phiếu theo chủ.
- Tài khoản khác khi cố sửa/xóa dữ liệu không thuộc mình nhận `404 Không tìm thấy giao dịch.`; danh sách/API chỉ trả dữ liệu do chính tài khoản đó tạo.
- Dữ liệu dùng chung không gắn chủ: `stock_market_prices`, `expense_reference_data`, `cross_ledger_sync_dismissals`, `users`, `system_menus`, `user_menu_permissions`, `user_audit_logs`.

## 3. Kiểm tra

- `py_compile` các module đã sửa: đạt.
- Kiểm thử với 1 tài khoản tạm (đã xóa sạch sau kiểm thử):
  - Tài khoản tạm ban đầu thấy 0 giao dịch đầu tư, 0 khoản chi, 0 dòng tiền.
  - Tạo mới ở cả 3 module: bản ghi được gán `owner_username` = tài khoản tạm; tài khoản tạm thấy đúng dữ liệu của mình (2 giao dịch đầu tư, 2 dòng tiền, 1 khoản chi).
  - Tài khoản `pb.ngocbich` không thấy bản ghi của tài khoản tạm (số lượng không đổi: 19 / 4 / 16).
  - `pb.ngocbich` sửa/xóa bản ghi của tài khoản tạm: nhận 404.
- Lưu ý: cần khởi động lại tiến trình Flask đang chạy để nạp mã mới và xóa cache dò cột `owner_username`.
