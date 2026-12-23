# Đặc tả tính năng: Menu Nguồn Tiền

**Ngày tạo:** 2026-12-19
**Ngày cập nhật:** 2026-12-21
**Trạng thái:** Bản chính
**Phạm vi:** Nhóm Thu chi trong Sổ đầu tư

## Mục tiêu

Cho phép người dùng ghi nhận Nạp tiền hoặc Rút tiền, quản lý nguồn gốc tiền và mục đích rút, đồng thời xem số liệu tổng hợp theo điều kiện tra tìm.

## Ngoài phạm vi

- Tự động truy vấn số dư ngân hàng.
- Thực hiện chuyển tiền thực tế ra ngoài ứng dụng.
- Thay đổi dữ liệu của giao dịch thuộc Sổ đầu tư ngoài menu Nguồn tiền.

## Cấu trúc giao diện — 3 tầng

1. **Tầng thống kê:** Số tiền còn lại, Số tiền đã nạp và Số tiền đã rút của các dòng đang hiển thị.
2. **Tầng tra tìm:** ô tìm kiếm, bộ lọc Nạp/Rút tiền, kiểu sắp xếp và khoảng ngày.
3. **Tầng thao tác:** nút Thêm giao dịch, form thêm/sửa inline, bảng giao dịch, chi tiết chỉ đọc, thao tác từng dòng và tổng cộng ở chân bảng.

Ba tầng được đặt theo thứ tự từ trên xuống dưới. Form thêm/sửa và phần chi tiết mở ra vẫn thuộc tầng thao tác.

## User scenarios & kiểm thử

### P1 — Thêm giao dịch Nguồn tiền

Người dùng bấm `+ Thêm giao dịch`, hệ thống mở form thêm inline.

**Chấp nhận:**

1. Form có đúng thứ tự: Ngày giao dịch, Nạp/Rút tiền, Số tiền (VNĐ), Nguồn gốc tiền, Mục đích rút, Ghi chú.
2. Trên desktop, các trường của form được bố trí trên một hàng; trên màn hình nhỏ tự động chuyển xuống dạng hai cột hoặc một cột.
3. Hành động mặc định là Nạp tiền.
4. Nạp tiền bắt buộc chọn Nguồn gốc tiền trong danh sách `expense_reference_data.option_type = fund_source`.
5. Mục đích rút bị khóa và rỗng khi đang chọn Nạp tiền.
6. Rút tiền bắt buộc chọn Mục đích rút trong danh sách `expense_reference_data.option_type = withdraw_purpose`.
7. Nguồn gốc tiền bị khóa và rỗng khi đang chọn Rút tiền.
8. Số tiền bắt buộc lớn hơn hoặc bằng 1.000 ₫ và được định dạng khi nhập.
9. Ngày giao dịch mặc định là hôm nay và có lịch flatpickr.
10. Nút `Lưu giao dịch` lưu giao dịch; `Hủy bỏ` hoặc nút đóng đóng form không lưu.
11. Lỗi validate hoặc lỗi máy chủ được hiển thị rõ, không báo lưu thành công nếu máy chủ từ chối.
12. Sau khi lưu thành công, form đóng và bảng được tải lại.

### P1 — Phân loại và liên kết dòng tiền

**Chấp nhận:**

1. Nạp tiền được lưu vào `investment_transactions.category = Tiền mặt` với `action = Nạp tiền`.
2. Rút tiền được lưu cùng dòng dữ liệu với `action = Rút tiền`.
3. Bản ghi metadata dòng tiền được lưu trong `cash_flow_transactions`.
4. Rút tiền Chi tiêu được đồng bộ sang Quản lý chi tiêu.
5. Rút tiền Đầu Tư Cổ Phiếu tự CẬP NHẬT SỐ TIỀN MẶT CỦA KÊNH CỔ PHIẾU.
6. Rút tiền Gửi Tiết Kiệm tự CẬP NHẬT SỐ TIỀN MẶT CỦA KÊNH TIẾT KIỆM.
7. Rút tiền Chứng Chỉ Quỹ tự CẬP NHẬT SỐ TIỀN MẶT CỦA KÊNH CHỨNG CHỈ QUỸ.
8. Rút tiền Tự Động Sinh Lời ttự CẬP NHẬT SỐ TIỀN MẶT CỦA KÊNH TỰ ĐỘNG SINH LỜI.
9. Rút vào kênh đầu tư chỉ cập nhật số tiền mặt tương ứng; không tạo giao dịch đồng bộ trong menu kênh đích.
11. Xóa hoặc sửa giao dịch gốc điều chỉnh số tiền mặt riêng của kênh tương ứng; không tạo/cập nhật dòng giao dịch trong kênh đích.
12. Giao dịch sinh ra từ Sổ đầu tư không cho sửa/xóa tại menu Nguồn tiền; thông báo cần thao tác ở Sổ giao dịch.
13. Giao dịch `Rút tiền` của kênh Cổ phiếu tự đồng bộ thành một dòng Nạp tiền Tiền mặt có Nguồn gốc tiền `Từ Cổ Phiếu` (metadata `cash_flow_transactions` `flow_type = inflow`, `source_account = Từ Cổ Phiếu`); dòng này hiển thị ở menu Nguồn tiền ở chế độ chỉ xem và cập nhật/xóa theo giao dịch Rút tiền tương ứng ở Sổ đầu tư.

### P1 — Tìm kiếm, lọc và sắp xếp

**Chấp nhận:**

1. Tìm kiếm khớp nguồn gốc, nguồn/tài sản, hành động, phân loại, ghi chú hoặc ngày hiển thị.
2. Bộ lọc hành động gồm Mọi hành động, Nạp tiền và Rút tiền.
3. Khoảng ngày có lịch và lọc theo Ngày giao dịch.
4. Hỗ trợ sắp xếp Ngày mới nhất/cũ nhất và Số tiền cao/thấp nhất.
5. Mặc định sắp xếp Ngày mới nhất trước; các dòng cùng ngày thì dòng thêm sau hiển thị bên trên (theo `created_at` giảm dần).
6. Bộ lọc không làm thay đổi dữ liệu máy chủ; chỉ lọc danh sách hiện tại.

### P1 — Thống kê và tổng cộng

**Chấp nhận:**

1. `Số tiền còn lại` bằng tổng Nạp tiền trừ tổng Rút tiền của các dòng đang hiển thị sau lọc.
2. `Số tiền đã nạp` là tổng dòng Nạp tiền đang hiển thị.
3. `Số tiền đã rút` là tổng dòng Rút tiền đang hiển thị.
4. Chân bảng hiển thị tổng nạp/rút và tổng còn lại theo bộ lọc.
5. Không nhập điều kiện tra tìm thì thống kê tính toàn bộ dữ liệu có thể hiển thị.

### P1 — Sửa giao dịch

Người dùng bấm icon Sửa trên một dòng do menu Nguồn tiền tạo.

**Chấp nhận:**

1. Hàng sửa mở inline dưới dòng giao dịch.
2. Hàng sửa có đủ trường Ngày, Nạp/Rút tiền, Số tiền, Nguồn gốc, Mục đích rút và Ghi chú.
3. `Lưu thay đổi` cập nhật và tải lại dữ liệu; `Hủy bỏ` đóng hàng sửa không lưu.
4. Khi đổi sang Nạp/Rút, trường không phù hợp bị khóa/rỗng và validate bắt buộc trường tương ứng.

### P2 — Xem chi tiết giao dịch

Người dùng bấm icon mũi tên ở cột Thao tác.

**Chấp nhận:**

1. Có thể mở/đóng từng dòng chi tiết; chỉ một nội dung chi tiết đang mở có thể được giữ trong trạng thái hiện hành.
2. Khi mở chi tiết, dữ liệu hiển thị ở chế độ chỉ đọc.
3. Chi tiết hiển thị Ngày, Nạp/Rút tiền, Số tiền, Nguồn gốc tiền, Mục đích rút và Ghi chú.

### P2 — Xóa giao dịch

**Chấp nhận:**

1. Bấm icon Xóa mở hộp thoại xác nhận.
2. Xóa chỉ diễn ra sau khi người dùng xác nhận trong hộp thoại.
3. Thông báo lỗi được hiển thị nếu bản ghi không tồn tại hoặc không được phép xóa.

## Yêu cầu chức năng

- **FR-001:** Nguồn gốc tiền phải lấy từ `expense_reference_data` với `option_type = fund_source`.
- **FR-002:** Mục đích rút phải lấy từ `expense_reference_data` với `option_type = withdraw_purpose`.
- **FR-003:** Nạp tiền bắt buộc có nguồn gốc; Rút tiền bắt buộc có mục đích rút.
- **FR-004:** Số tiền bắt buộc nhập, lớn hơn 0, tối thiểu 1.000 ₫ và tổng Rút tiền không được lớn hơn tổng Nạp tiền trừ các rút trước đó. Kiểm tra này áp dụng cả khi thêm/sửa dòng `Tiền mặt` / `Rút tiền` từ Sổ đầu tư.
- **FR-005:** Giao dịch được lưu vào `investment_transactions` và metadata được lưu trong `cash_flow_transactions`.

- **FR-006:** Rút tiền Chi tiêu được đồng bộ sang Quản lý chi tiêu, không đồng bộ qua menu khác.
- **FR-007:** Rút tiền Đầu Tư Cổ Phiếu tự CẬP NHẬT SỐ TIỀN MẶT CỦA KÊNH CỔ PHIẾU, không đồng bộ qua menu khác.
- **FR-008:** Rút tiền Gửi Tiết Kiệm tự CẬP NHẬT SỐ TIỀN MẶT CỦA KÊNH TIẾT KIỆM, không đồng bộ qua menu khác.
- **FR-009:** Rút tiền Chứng Chỉ Quỹ tự CẬP NHẬT SỐ TIỀN MẶT CỦA KÊNH CHỨNG CHỈ QUỸ, không đồng bộ qua menu khác.
- **FR-010:** Rút tiền Tự Động Sinh Lời ttự CẬP NHẬT SỐ TIỀN MẶT CỦA KÊNH TỰ ĐỘNG SINH LỜI, không đồng bộ qua menu khác.
- **FR-011:** Người dùng có thể thêm, xem, sửa và xóa giao dịch do menu Nguồn tiền tạo.
- **FR-012:** Tìm kiếm, lọc hành động/khoảng ngày và sắp xếp cập nhật bảng, KPI và tổng chân bảng.
- **FR-013:** Giao diện có đủ ba tầng theo thứ tự thống kê → tra tìm → thao tác.
- **FR-014:** Rút tiền Cổ phiếu tự đồng bộ sang menu Nguồn tiền một dòng Nạp tiền Tiền mặt có Nguồn gốc tiền `Từ Cổ Phiếu`; sửa/xóa giao dịch Rút tiền Cổ phiếu cập nhật/xóa dòng đồng bộ tương ứng. Dòng đồng bộ tại Nguồn tiền không có nút Sửa (chỉ sửa tại menu Cổ phiếu); vẫn xóa được tại Nguồn tiền, khi xóa đồng thời xóa dòng Rút tiền Cổ phiếu liên kết sau khi kiểm tra số dư Nguồn tiền sau thay đổi không được âm.

## Dữ liệu chính

- **Giao dịch Nguồn tiền:** ngày, hành động, số tiền, nguồn gốc tiền hoặc mục đích rút, ghi chú.
- **Nguồn gốc tiền:** `Từ Tiền lương`, `Từ Cổ Phiếu`, `Từ Tiết Kiệm`, `Từ Nguồn khác`, `Từ Quản Lý Chi Tiêu`.
- **Mục đích rút:** `Đầu Tư Cổ Phiếu`, `Gửi Tiết Kiệm`, `Chứng Chỉ Quỹ`, `Tự Động Sinh Lời`, `Chi tiêu`.

## Tiêu chí thành công

- **SC-001:** Người dùng tạo, xem, sửa và xóa giao dịch; dữ liệu hiển thị lại sau tải từ máy chủ.
- **SC-002:** Tổng KPI và chân bảng chỉ tính các dòng đang hiển thị sau lọc.
- **SC-003:** Form Nạp/Rút khóa đúng trường không liên quan và báo lỗi khi thiếu trường bắt buộc hoặc rút vượt số tiền đã nạp.
- **SC-004:** Giao diện có đủ ba tầng theo thứ tự thống kê, tra tìm và thao tác.
- **SC-005:** Rút tiền được đồng bộ đúng kênh mục đích; sửa hoặc xóa nguồn gốc đồng bộ gỡ/cập nhật bản ghi đích.

