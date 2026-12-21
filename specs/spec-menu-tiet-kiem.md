# Đặc tả tính năng: Menu Tiết kiệm

**Ngày tạo:** 2026-12-18
**Trạng thái:** Bản nháp
**Phạm vi:** Menu Kênh đầu tư > Tiết kiệm trong Sổ đầu tư

## Mục tiêu

Cho phép người dùng ghi nhận và theo dõi các giao dịch gửi tiết kiệm theo từng sổ, gồm vốn, lãi, kỳ hạn, ngày đáo hạn, ngày tất toán và trạng thái. Người dùng có thể tìm kiếm, lọc và sắp xếp giao dịch để nhanh chóng nhận biết các sổ còn đang gửi và các sổ đã tất toán.

## Ngoài phạm vi

- Tự động truy vấn số dư hoặc lãi suất từ ngân hàng.
- Thực hiện giao dịch gửi/rút tiền tại ngân hàng.
- Thay đổi các kênh đầu tư khác ngoài việc giữ nguyên hành vi chung của Sổ đầu tư.

## Cấu trúc giao diện — 3 tầng

Menu Tiết kiệm phải được tổ chức theo đúng thứ tự từ trên xuống dưới:

1. **Tầng thống kê:** năm thẻ KPI vốn và lãi của các sổ tiết kiệm.
2. **Tầng tra tìm:** ô tìm kiếm, bộ lọc hành động/trạng thái/ngân hàng, sắp xếp và khoảng ngày.
3. **Tầng thao tác:** form thêm/sửa giao dịch, bảng giao dịch, xem chi tiết, thao tác từng dòng và tổng cộng ở chân bảng.

Ba tầng này là các khu vực chính của giao diện; form hoặc phần chi tiết khi mở vẫn thuộc tầng thao tác, không tạo thêm tầng giao diện cấp cao.

## User scenarios & kiểm thử

### P1 — Ghi nhận giao dịch tiết kiệm

Người dùng mở menu Tiết kiệm, thêm giao dịch và nhập các thông tin của sổ để lưu vào Sổ đầu tư.

**Chấp nhận:**

1. Form có các trường theo thứ tự: Hành động, Ngày giao dịch, Ngân hàng, Mã sổ TK, Tổng tiền, Lãi suất (%/năm), Kỳ hạn (tháng), Lãi dự tính, Lãi thực lãnh, Ngày đáo hạn, Hình thức tái tục, Ngày tất toán, Trạng thái, Ghi chú.
2. Các hành động hợp lệ lấy từ danh mục hành động của kênh Tiết kiệm.
3. Lãi dự tính được tính cho giao dịch Gửi mới theo công thức: `Tổng tiền × Lãi suất / 100 × Kỳ hạn / 12`; khi không nhập kỳ hạn, dùng 12 tháng.
4. Ngày đáo hạn mặc định được tính từ Ngày giao dịch + Kỳ hạn của giao dịch Gửi mới; người dùng có thể chọn ngày khác.
5. Hình thức tái tục gồm: Không quay vòng, Tự động quay vòng gốc, Tự động quay vòng gốc và lãi.
6. Người dùng có thể lưu, sửa hoặc xóa giao dịch; lỗi lưu phải được thông báo và dữ liệu không được báo lưu thành công khi máy chủ từ chối.

### P1 — Theo dõi trạng thái và thời hạn

Người dùng xem các giao dịch theo ngày đáo hạn, ngày tất toán và trạng thái Chưa tất toán/Đã tất toán.

**Chấp nhận:**

1. Ngày đáo hạn hiển thị ngày đã chọn thủ công nếu có; nếu không, hiển thị ngày tính từ Ngày giao dịch + Kỳ hạn.
2. Trạng thái lưu thủ công được ưu tiên. Nếu không có trạng thái lưu, hệ thống suy ra trạng thái từ sự kiện mới nhất của sổ: Rút gốc là đã tất toán; Gửi mới còn hạn là chưa tất toán; Gửi mới đã qua kỳ hạn là đã tất toán.
3. Ngày đáo hạn sau hôm nay được đánh dấu xanh; ngày trước hôm nay được đánh dấu đỏ; ngày hôm nay hoặc không có ngày không dùng màu trạng thái.
4. Ngày tất toán trống được hiển thị bằng dấu gạch ngang.

### P1 — Lọc, tìm kiếm và sắp xếp

Người dùng thu hẹp danh sách giao dịch bằng từ khóa, hành động, trạng thái, ngân hàng hoặc khoảng ngày.

**Chấp nhận:**

1. Tìm kiếm khớp mã sổ, kênh, hành động, mô tả, ghi chú, ngân hàng, ngày giao dịch, trạng thái, ngày tất toán hoặc ngày đáo hạn.
2. Bộ lọc hành động dùng danh sách hành động hợp lệ của kênh Tiết kiệm; bộ lọc ngân hàng chỉ gồm tên ngân hàng có dữ liệu, không trùng không phân biệt hoa/thường.
3. Bộ lọc trạng thái gồm Mọi trạng thái, Chưa tất toán và Đã tất toán.
4. Khoảng ngày lọc theo Ngày giao dịch.
5. Mặc định khi mở menu Tiết kiệm: Chưa tất toán trước, ngày đáo hạn sớm hơn trước, sau đó Ngày giao dịch mới hơn trước. Ngày đáo hạn không có giá trị đứng sau ngày có giá trị.
6. Người dùng vẫn có thể chọn các kiểu sắp xếp chung: ngày mới/cũ trước và số tiền cao/thấp trước.

### P1 — Xem thống kê và tổng cộng

Người dùng xem nhanh vốn và lãi của các sổ, đồng thời đối chiếu tổng của danh sách đang lọc.

**Chấp nhận:**

1. Có năm thẻ: Tổng vốn đang gửi, Tổng vốn đã tất toán, Lãi chưa tất toán, Lãi đã tất toán, Tổng lãi thực lãnh.
2. Vốn đang gửi và vốn đã tất toán được phân loại theo trạng thái của sổ; lãi thực lãnh lấy từ dữ liệu lãi thực lãnh đã ghi nhận.
3. Chân bảng tính tổng tiền, lãi dự tính và lãi thực lãnh trên các dòng đang hiển thị sau lọc.
4. Danh sách rỗng hiển thị trạng thái rỗng cùng gợi ý thêm giao dịch hoặc đổi bộ lọc.

### P2 — Xem chi tiết giao dịch

Người dùng mở rộng một giao dịch để xem lại toàn bộ thông tin đã nhập mà không sửa dữ liệu.

**Chấp nhận:**

1. Có thể mở/đóng phần chi tiết của giao dịch Tiết kiệm.
2. Chi tiết hiển thị dữ liệu ở chế độ chỉ đọc.

## Yêu cầu chức năng

- **FR-001:** Menu Tiết kiệm chỉ hiển thị giao dịch thuộc kênh Tiết kiệm.
- **FR-002:** Mỗi dòng bảng tương ứng với một giao dịch; các trường ngày, trạng thái, số tiền, lãi dự tính và lãi thực lãnh phải được trình bày theo đúng dữ liệu của giao dịch.
- **FR-003:** Các trường đặc thù của Tiết kiệm phải được lưu và tải lại cùng giao dịch: ngân hàng, kỳ hạn, lãi suất, ngày đáo hạn, hình thức tái tục, ngày tất toán, trạng thái và lãi thực lãnh.
- **FR-004:** Người dùng có thể tìm kiếm, lọc theo hành động/trạng thái/ngân hàng/khoảng ngày và sắp xếp danh sách.
- **FR-005:** Khi chọn thứ tự ưu tiên mặc định, hệ thống áp dụng lần lượt: Chưa tất toán trước, ngày đáo hạn tăng dần, ngày giao dịch giảm dần.
- **FR-006:** Bộ lọc và tìm kiếm cập nhật danh sách cùng các tổng ở chân bảng.
- **FR-007:** Thao tác thêm, sửa và xóa phải phản ánh kết quả từ máy chủ; lỗi được hiển thị rõ ràng.
- **FR-008:** Giao diện phải có đúng ba tầng theo thứ tự thống kê → tra tìm → thao tác; các thành phần của menu được đặt trong tầng tương ứng như mô tả ở mục “Cấu trúc giao diện — 3 tầng”.

## Dữ liệu chính

- **Giao dịch tiết kiệm:** mã sổ, ngân hàng, hành động, ngày giao dịch, số tiền, lãi suất, kỳ hạn, lãi dự tính, lãi thực lãnh, ngày đáo hạn, hình thức tái tục, ngày tất toán, trạng thái và ghi chú.
- **Sổ tiết kiệm:** nhóm giao dịch theo mã sổ; nếu thiếu mã sổ thì dùng tên ngân hàng làm khóa nhóm.
- **Trạng thái tất toán:** Chưa tất toán hoặc Đã tất toán; trạng thái lưu thủ công được ưu tiên hơn trạng thái suy ra.

## Tiêu chí thành công

- **SC-001:** Người dùng có thể tạo, xem, sửa và xóa giao dịch tiết kiệm, và dữ liệu hiển thị lại sau khi tải từ máy chủ.
- **SC-002:** Người dùng phân biệt được sổ chưa tất toán và đã tất toán, ngày đáo hạn và ngày tất toán trên bảng.
- **SC-003:** Khi mở menu, danh sách được sắp theo đúng thứ tự ưu tiên nêu trong FR-005.
- **SC-004:** Tìm kiếm và bộ lọc không làm sai tổng của các dòng hiện đang hiển thị.
- **SC-005:** Bố cục menu thể hiện đủ ba tầng thống kê, tra tìm và thao tác theo đúng thứ tự.

## Giả định và điểm cần xác nhận

- Danh sách hành động hợp lệ do cấu hình/dữ liệu metadata của ứng dụng cung cấp.
- Ngày đáo hạn có thể được nhập thủ công hoặc tự tính; trạng thái suy ra hiện dựa trên các sự kiện Gửi mới/Rút gốc và kỳ hạn. Cần xác nhận nếu muốn ngày đáo hạn nhập tay cũng thay đổi trạng thái suy ra.
