# Đặc tả tính năng: Menu Chi tiêu

**Ngày tạo:** 2026-12-23
**Trạng thái:** Bản chính
**Phạm vi:** Nhóm Thu chi trong Sổ đầu tư (màn hình Quản lý chi tiêu)

## Mục tiêu

Cho phép người dùng ghi nhận và theo dõi các khoản chi tiêu theo tháng, phân loại theo nhóm chi, danh mục và nguồn tiền/ví; theo dõi số tiền mặt đã nạp, còn lại và tổng chi tiêu theo từng nguồn thanh toán; đồng thời tìm kiếm, lọc, sắp xếp, xem chi tiết, sửa, xóa và đồng bộ hai chiều với Sổ đầu tư / Nguồn tiền.

## Ngoài phạm vi

- Kết nối ngân hàng, ví điện tử hoặc tự động lấy giao dịch chi tiêu từ bên ngoài.
- Thực hiện giao dịch chuyển tiền thực tế.
- Thay đổi dữ liệu của các kênh đầu tư khác ngoài các bản ghi đồng bộ thuộc menu Nguồn tiền / Sổ đầu tư.

## Cấu trúc giao diện — 3 tầng

Menu Chi tiêu được tổ chức theo thứ tự từ trên xuống dưới:

1. **Tầng thống kê:** 8 thẻ KPI tổng quan (Tiền mặt đã nạp, Chi tiêu tiền mặt, Tiền mặt còn lại, Tiền TKNH đã nạp, Chi tiêu TKNH, TKNH còn lại, Chi tiêu thẻ TD, Tổng chi tiêu), hàng phân tích (Cơ cấu chi tiêu theo danh mục, Nguồn tiền chi trả) và chỉ báo `Đã dùng ngân sách` ở thanh điều hướng trái.
2. **Tầng tra tìm:** thanh công cụ gồm ô tìm kiếm từ khóa, chọn tháng, lọc nhóm chi, lọc danh mục, lọc nguồn tiền, sắp xếp, khoảng ngày `Từ ... Đến ...` (có lịch vạn niên) và nút xóa khoảng ngày.
3. **Tầng thao tác:** cụm nút đầu trang (chọn Sáng/Tối, `Về sổ giao dịch`, `Thêm khoản chi`), ngăn kéo thêm/sửa giao dịch, bảng chi tiêu 9 cột, dòng chi tiết chỉ đọc mở dưới mỗi dòng, thao tác sửa/xóa từng dòng, hộp thoại xác nhận xóa, tổng cộng ở chân bảng và dòng đếm/ghi chú đồng bộ.

Ngăn kéo biểu mẫu, dòng chi tiết và hộp thoại xác nhận đều thuộc tầng thao tác, không tạo thêm tầng giao diện cấp cao.

## Chế độ hiển thị và giao diện

### P1 — Trang đầy đủ

Người dùng mở trực tiếp `/sodautu/chi-tieu/`.

**Chấp nhận:**

1. Trang có thanh điều hướng trái (`#category-rail`) với các lối tắt `Sổ giao dịch`, `Chi tiêu` (đang chọn), nhóm `Báo cáo` (`Cổ phiếu`, `Bảng giá`) và chỉ báo `Đã dùng ngân sách`.
2. Trên màn hình nhỏ có thanh tiêu đề di động (`#mobile-rail-toggle`) để mở/đóng thanh điều hướng; bấm lớp phủ hoặc nút đóng để đóng.
3. Tiêu đề trang là `QUẢN LÝ CHI TIÊU`, phụ đề `Sổ thu chi gia đình của tháng YYYY/MM` (hoặc `... của tất cả các tháng` khi chọn `Tất cả các tháng`).
4. Cụm thao tác đầu trang gồm ô chọn giao diện Sáng/Tối, nút `Về sổ giao dịch` và nút `Thêm khoản chi`.

### P1 — Chế độ nhúng trong Sổ đầu tư

Người dùng bấm mục `Chi tiêu` trong menu của trang Sổ đầu tư; hệ thống mở `/sodautu/chi-tieu/?embed=1` trong iframe.

**Chấp nhận:**

1. Khi `embed=1`, `<body>` có class `page-embed`; ẩn thanh điều hướng trái, thanh tiêu đề di động, lớp phủ điều hướng và nút `Về sổ giao dịch`.
2. Ô chọn giao diện Sáng/Tối vẫn hiển thị trong trang nhúng và đồng bộ hai chiều với giao diện trang cha Sổ đầu tư.
3. Khi dữ liệu thay đổi hoặc mở lại menu `Chi tiêu`, iframe nhận `postMessage` `{ type: 'refresh-expense' }` và tự gọi lại `nap()` để hiển thị dữ liệu mới nhất.
4. Sau khi thêm/sửa/xóa giao dịch trong iframe, iframe gửi `postMessage` `expense-changed` và `source-money-changed` cho trang cha; trang cha nạp lại dữ liệu và làm mới iframe Nguồn tiền nếu đang mở.

### P1 — Sáng/Tối

Người dùng đổi giao diện bằng ô chọn Sáng/Tối ở đầu trang.

**Chấp nhận:**

1. Ô chọn gồm `Sáng` (`sang`) và `Tối` (`toi`), áp dụng cho toàn bộ trang Chi tiêu ở cả trang đầy đủ lẫn chế độ nhúng.
2. Lựa chọn được lưu trong `localStorage` khóa `giao-dien`; khi tải lại trang, giao diện được áp dụng sớm trước khi hiển thị nội dung để tránh nháy sáng.
3. Ở chế độ nhúng, đổi Sáng/Tối trong iframe cập nhật giao diện trang Sổ đầu tư và ngược lại; sự kiện `storage` cũng đồng bộ giữa các tab.
4. Nếu trình duyệt không cho phép lưu trữ, mặc định dùng giao diện Sáng.

## Tầng thống kê

### P1 — 8 thẻ KPI tổng quan

Khi mở trang hoặc đổi tháng, các thẻ KPI được tính trên toàn bộ giao dịch thuộc tháng đang chọn (hoặc tất cả các tháng nếu chọn `Tất cả các tháng`), không phụ thuộc bộ lọc/tìm kiếm của bảng.

**Chấp nhận:**

1. Thứ tự 8 thẻ KPI từ trái sang phải: `TIỀN MẶT ĐÃ NẠP`, `CHI TIÊU TIỀN MẶT`, `TIỀN MẶT CÒN LẠI`, `TIỀN TKNH ĐÃ NẠP`, `CHI TIÊU TKNH`, `TKNH CÒN LẠI`, `CHI TIÊU THẺ TD`, `TỔNG CHI TIÊU (TM + TKNH + TD)`.
2. `TIỀN MẶT ĐÃ NẠP` là tổng số tiền các bản ghi `Nạp tiền` (`record_type = income`) có nguồn `Ví tiền mặt`.
3. `CHI TIÊU TIỀN MẶT` là tổng khoản chi có `payment_source = 'Ví tiền mặt'`.
4. `TIỀN MẶT CÒN LẠI` = tổng `Nạp tiền` nguồn `Ví tiền mặt` − tổng chi tiền mặt, trong đó chi tiền mặt gồm mọi khoản chi có nguồn `Ví tiền mặt` và các khoản chi danh mục `Rút tiền về Nguồn tiền` từ nguồn khác (mỗi bản ghi tính một lần). Giá trị âm hiển thị màu đỏ; không âm hiển thị màu dương; thẻ dùng nền thường giống thẻ `Tiền mặt đã nạp`.
5. `TIỀN TKNH ĐÃ NẠP` là tổng số tiền các bản ghi `Nạp tiền` (`record_type = income`) có nguồn `Tài khoản ngân hàng`.
6. `CHI TIÊU TKNH` là tổng khoản chi có `payment_source = 'Tài khoản ngân hàng'`.
7. `TKNH CÒN LẠI` = `TIỀN TKNH ĐÃ NẠP` − `CHI TIÊU TKNH`. Giá trị âm hiển thị màu đỏ; không âm hiển thị màu dương; thẻ dùng nền thường.
8. `CHI TIÊU THẺ TD` là tổng khoản chi có `payment_source = 'Thẻ tín dụng'`.
9. `TỔNG CHI TIÊU (TM + TKNH + TD)` bằng tổng của ba thẻ chi tiêu theo nguồn ở trên; đây là thẻ duy nhất dùng lớp `kpi--primary` (nền nhấn).
10. Tiêu đề ba thẻ `CHI TIÊU TIỀN MẶT`, `CHI TIÊU TKNH`, `CHI TIÊU THẺ TD` hiển thị màu đỏ (`kpi__label--error`); tiêu đề hai thẻ `TIỀN MẶT CÒN LẠI`, `TKNH CÒN LẠI` hiển thị màu xanh lá (`kpi__label--pos`).
11. Các thẻ KPI không hiển thị icon và không có dòng chú thích/phụ (meta); mỗi thẻ chỉ gồm nhãn và số tiền.
12. Số tiền hiển thị theo định dạng Việt Nam kèm `₫`.
13. Bố cục KPI dùng lớp `kpi-grid--8`: 8 thẻ nằm trên một hàng từ màn hình ≥ 1024px (cỡ chữ giá trị thu gọn theo bề ngang), xuống 4 → 3 → 2 → 1 cột khi màn hình hẹp hơn.

### P1 — Phân tích cơ cấu

Hàng phân tích gồm hai bảng, tính trên các giao dịch chi tiêu (`record_type = expense`) của tháng đang chọn.

**Chấp nhận:**

1. `Cơ cấu chi tiêu theo danh mục` liệt kê các danh mục chi tiêu lấy từ danh mục tham chiếu, kèm tổng tiền, tỷ trọng `%`, thanh tỷ trọng và màu tương ứng; số lượng khoản chi và số nhóm có phát sinh hiển thị ở chú thích (`N khoản chi · x/y nhóm`).
2. `Nguồn tiền chi trả` thống kê theo các nguồn tiền (trừ `Tiền rút từ đầu tư`), kèm tỷ trọng `%` và số nguồn đã dùng ở chú thích.
3. Khi không có khoản chi trong tháng, mỗi bảng hiển thị `Chưa có dữ liệu trong kỳ đã chọn.`.

### P2 — Chỉ báo ngân sách ở thanh điều hướng

**Chấp nhận:**

1. `Đã dùng ngân sách` hiển thị phần trăm và thanh tiến độ so với ngân sách chi tiêu.
2. Ngân sách chi tiêu là tổng các khoản `Rút tiền` có mục đích `Chi tiêu - Tiền Mặt` hoặc `Chi Tiêu - Tài Khoản NH` (tương thích dữ liệu cũ `Chi tiêu`) trong Nguồn tiền (`investment_transactions` kênh `Tiền mặt`).
3. Tổng chi dùng để tính tỷ lệ là tổng mọi khoản chi (`record_type = expense`) đang tải; phần trăm làm tròn, thanh tiến độ giới hạn tối đa `100%` và chuyển trạng thái vượt ngân sách khi tỷ lệ lớn hơn `100%`.
4. Chỉ báo hiển thị `{đã chi} / {ngân sách} ₫`; nếu ngân sách bằng 0 thì tỷ lệ là `100%` khi có chi tiêu, ngược lại `0%`.

## Tầng tra tìm

### P1 — Tìm kiếm, lọc, sắp xếp và khoảng ngày

Người dùng thu hẹp danh sách giao dịch hiển thị trên bảng bằng các điều kiện ở thanh công cụ.

**Chấp nhận:**

1. Ô chọn tháng gồm `Tất cả các tháng` và các tháng `YYYY/MM` có dữ liệu; mặc định là tháng hiện tại nếu có dữ liệu, nếu không thì tháng mới nhất có dữ liệu. Đổi tháng tính lại KPI, phân tích, chỉ báo thanh điều hướng và bảng.
2. Lọc nhóm chi gồm `Mọi nhóm chi` và các nhóm lấy từ dữ liệu tham chiếu cộng dữ liệu giao dịch, loại nhóm `Đầu tư`, gộp nhóm cũ `Thu nhập` về `Nạp tiền`; bộ lọc có `Nạp tiền` để tìm các khoản nạp.
3. Lọc danh mục gồm `Mọi danh mục` và các danh mục trong dữ liệu tham chiếu, trừ `Chuyển đầu tư`.
4. Lọc nguồn tiền gồm `Mọi nguồn tiền` và các nguồn tiền, trừ `Tiền rút từ đầu tư`.
5. Tìm kiếm từ khóa không phân biệt hoa/thường, khớp nội dung, danh mục, nguồn tiền, ghi chú hoặc ngày hiển thị `YYYY/MM/DD`; ô tìm kiếm cập nhật sau 120ms kể từ lần gõ cuối.
6. Sắp xếp hỗ trợ: `Ngày mới nhất` (mặc định; ngày giảm dần, cùng ngày thì bản ghi có `created_at` mới hơn lên trên, bản ghi thiếu `created_at` xếp cuối), `Ngày cũ nhất` (ngày tăng dần), `Số tiền cao → thấp`, `Số tiền thấp → cao`.
7. Khoảng ngày `Từ ... Đến ...` dùng định dạng `YYYY/MM/DD` (chấp nhận cả dấu `-` hoặc `.` khi phân tách), có lịch vạn niên flatpickr với hộp chọn năm; nút `×` xóa cả hai ô và bỏ lọc ngày.
8. Khi có giá trị `Từ` hoặc `Đến`, bảng lọc trực tiếp trên toàn bộ giao dịch theo khoảng ngày và bỏ qua lựa chọn tháng; ngược lại áp dụng lọc theo tháng đang chọn.
9. Bộ lọc/tìm kiếm/sắp xếp chỉ cập nhật bảng và tổng cộng ở chân bảng, không thay đổi dữ liệu máy chủ và không tính lại KPI/phân tích ở tầng thống kê.

## Tầng thao tác

### P1 — Thêm khoản chi

Người dùng bấm `+ Thêm khoản chi` (`#btn-open-expense`), hệ thống mở ngăn kéo `Thêm khoản chi` (`#expense-drawer`).

**Chấp nhận:**

1. Form có các trường theo thứ tự: Ngày giao dịch, Nhóm chi, Danh mục, Nguồn tiền / Ví, Nội dung, Số tiền (VNĐ), Ghi chú.
2. Ngày giao dịch mặc định là hôm nay, nhập theo định dạng `YYYY/MM/DD` và có lịch vạn niên với hộp chọn năm; nếu bỏ trống khi lưu thì dùng ngày hôm nay.
3. Danh mục chỉ gồm các danh mục có `record_type = expense`, ẩn `Nạp tiền` và `Chuyển đầu tư`; mặc định chọn danh mục chi tiêu đầu tiên.
4. Nhóm chi gồm các nhóm hợp lệ của form, ẩn `Nạp tiền`, `Thu nhập` (tên cũ) và `Đầu tư`; mặc định là nhóm mặc định của danh mục đang chọn.
5. Nguồn tiền / Ví lấy từ danh mục nguồn tiền, ẩn `Tiền rút từ đầu tư`; mặc định chọn nguồn đầu tiên.
6. Khi **thêm mới**, đổi Danh mục không tự động chọn hoặc đổi Nhóm chi.
7. Nội dung bắt buộc; nếu trống báo `Chưa nhập nội dung khoản thu / chi.`.
8. Số tiền nhập dạng số có định dạng ngăn cách nghìn, tối thiểu `1.000 ₫`; nếu nhỏ hơn báo `Số tiền tối thiểu là 1.000 ₫.`.
9. Với danh mục `Rút tiền về Nguồn tiền`, số tiền không được vượt quá tiền mặt hiện có **trong tháng của giao dịch** (tổng `Nạp tiền` trừ chi tiền mặt và các khoản `Rút tiền về Nguồn tiền` cùng tháng; khi sửa thì loại trừ chính bản ghi đang sửa); nếu vượt báo lỗi kèm tháng và số tiền còn lại.
10. Không cho chi vượt số dư nguồn tiền **trong tháng của giao dịch** (khớp các thẻ KPI của tháng): khoản chi nguồn `Ví tiền mặt` không được vượt tiền mặt hiện có; khoản chi nguồn `Tài khoản ngân hàng` không được vượt số dư TKNH = tổng `Nạp tiền` nguồn `Tài khoản ngân hàng` − tổng chi nguồn `Tài khoản ngân hàng` cùng tháng (khi sửa thì loại trừ chính bản ghi đang sửa). Nếu vượt báo lỗi kèm tháng và số tiền còn lại; khoản chi nguồn `Thẻ tín dụng` không bị khống chế theo số dư. Máy chủ kiểm tra lại cùng quy tắc khi lưu.
11. Nút `Lưu giao dịch` gửi yêu cầu tạo mới, tạm khóa nút và hiển thị `Đang lưu…`. Chỉ báo thành công và đóng form khi máy chủ xác nhận; lỗi hiển thị tại `#ef-hint`.
12. Lưu thành công hiển thị thông báo `Đã thêm giao dịch <tên>.`, đóng ngăn kéo, thông báo cho trang cha (nếu nhúng) và tải lại dữ liệu.
13. `Hủy bỏ`, nút `×`, bấm lớp phủ hoặc phím `Escape` đóng ngăn kéo và không lưu.

### P1 — Sửa giao dịch

Người dùng bấm icon Sửa trên một dòng, hệ thống mở ngăn kéo `Sửa giao dịch` với dữ liệu đã điền sẵn.

**Chấp nhận:**

1. Form dùng cùng các trường và quy tắc kiểm tra như thêm mới, giữ `id` bản ghi và liên kết đồng bộ hiện có.
2. Khi **sửa**, đổi Danh mục cập nhật Nhóm chi theo nhóm mặc định của danh mục mới.
3. Nếu bản ghi đang sửa có giá trị danh mục, nhóm hoặc nguồn tiền không còn trong danh sách chọn, hệ thống thêm tạm lựa chọn đó kèm nhãn `(cũ)` để không mất dữ liệu khi lưu.
4. `Lưu thay đổi` (nút `Lưu giao dịch`) cập nhật qua `PATCH /api/records/<id>`, hiển thị `Đã cập nhật giao dịch.` khi thành công rồi đóng form và tải lại dữ liệu.
5. Lỗi kiểm tra hoặc lỗi máy chủ hiển thị rõ, không báo thành công và không đóng form.
6. `Hủy bỏ` hoặc đóng form không lưu thay đổi.

### P1 — Xóa giao dịch

Người dùng bấm icon Xóa trên một dòng, hệ thống mở hộp thoại xác nhận.

**Chấp nhận:**

1. Hộp thoại hiển thị nội dung, danh mục, ngày và số tiền của giao dịch sẽ xóa; với bản ghi đồng bộ từ Sổ đầu tư có ghi chú không tự tạo lại; với khoản `Chuyển đầu tư` có ghi chú bản ghi tiền mặt tương ứng trong Sổ đầu tư cũng bị gỡ.
2. Giao dịch chỉ bị xóa sau khi người dùng bấm xác nhận `Xóa`.
3. `Hủy bỏ`, bấm ra ngoài hộp thoại hoặc `Escape` đóng hộp thoại và không xóa.
4. Xóa thành công hiển thị `Đã xóa giao dịch.`, đóng hộp thoại, thông báo cho trang cha (nếu nhúng) và tải lại dữ liệu; lỗi hiển thị thông báo lỗi.
5. Với danh mục `Rút tiền về Nguồn tiền`, máy chủ chặn xóa nếu làm số dư Nguồn tiền bị âm.
6. Máy chủ chặn xóa khoản `Nạp tiền` nếu làm số dư tiền mặt hoặc TKNH trong tháng của khoản đó bị âm thêm; quy tắc tương tự áp dụng khi sửa khoản `Nạp tiền` làm giảm số dư (kể cả đổi nguồn tiền).

### P1 — Bảng giao dịch, chi tiết và tổng cộng

**Chấp nhận:**

1. Bảng có 9 cột theo thứ tự: `Ngày` (`YYYY/MM/DD`), `Nhóm chi`, `Danh mục`, `Nguồn tiền`, `Nội dung & ghi chú`, `Nạp tiền mặt`, `Nạp tiền TKNH`, `Số tiền chi`, `Thao tác`.
2. Cột Nhóm chi hiển thị dạng nhãn, gộp tên cũ `Thu nhập` thành `Nạp tiền`; cột Danh mục hiển thị badge theo màu danh mục; cột Nội dung hiển thị tiêu đề, ghi chú bên dưới và nhãn `đồng bộ` nếu bản ghi có liên kết dòng tiền.
3. Cột Nạp tiền mặt căn phải, chỉ điền số tiền (màu xanh lá) cho bản ghi `Nạp tiền` (`record_type = income`) có nguồn `Ví tiền mặt`; các dòng khác để trống. Cột Nạp tiền TKNH tương tự với nguồn `Tài khoản ngân hàng`.
4. Cột Số tiền chi căn phải và có dấu/màu theo loại: bản ghi `Nạp tiền` để trống (số tiền đã hiển thị ở 2 cột nạp tương ứng); `Chuyển đầu tư` hiển thị dấu `−` màu xanh dương; khoản chi không dấu.
5. Cột Thao tác có 3 nút: mở/đóng chi tiết (mũi tên), Sửa, Xóa.
6. Bấm mũi tên mở dòng chi tiết chỉ đọc bên dưới dòng đó; chỉ một dòng chi tiết mở tại một thời điểm; bấm lại hoặc bấm `×` trong phần chi tiết để đóng.
7. Chi tiết hiển thị dạng ô khóa: Ngày giao dịch, Phân nhóm, Danh mục, Nguồn tiền, Nội dung, Số tiền, Ghi chú; không cho chỉnh sửa trực tiếp.
8. Danh sách rỗng hiển thị `Chưa có giao dịch nào` kèm gợi ý bấm `Thêm khoản chi` hoặc đổi bộ lọc.
9. Chân bảng có nhãn `Tổng cộng (theo bộ lọc)` và 3 tổng theo các dòng đang hiển thị sau lọc: cột Nạp tiền mặt = tổng `Nạp tiền` nguồn `Ví tiền mặt`; cột Nạp tiền TKNH = tổng `Nạp tiền` nguồn `Tài khoản ngân hàng`; cột Số tiền chi = tổng các bản ghi chi (`record_type = expense`).
10. Dưới bảng hiển thị `{số dòng hiển thị} / {tổng số bản ghi} giao dịch` và ghi chú đồng bộ `Đồng bộ 2 chiều với Sổ đầu tư · {N} khoản rút`, thêm ` · đang lọc theo khoảng ngày` khi có lọc ngày.

### P1 — Đồng bộ hai chiều với Sổ đầu tư / Nguồn tiền

**Chấp nhận:**

1. Mỗi lần tải dữ liệu (`GET /api/data`), hệ thống chạy đồng bộ hai chiều trước khi trả dữ liệu.
2. **Sổ đầu tư → Chi tiêu:** các khoản `Rút tiền` kênh `Tiền mặt` có mục đích `Chi tiêu - Tiền Mặt` (hoặc dữ liệu cũ `Chi tiêu`) hoặc `Chi Tiêu - Tài Khoản NH`, chưa bị bỏ qua và chưa có bản ghi thu nhập liên kết, được tạo thành bản ghi `Nạp tiền` vào quỹ chi tiêu với danh mục `Nạp tiền`, nhóm `Nạp tiền`, nguồn tương ứng `Ví tiền mặt` / `Tài khoản ngân hàng`, nội dung `Rút tiền từ đầu tư · {nguồn}`, liên kết qua `linked_cash_flow_id`.
3. **Chi tiêu → Sổ đầu tư / Nguồn tiền:** các bản ghi `Chuyển đầu tư` hoặc danh mục `Rút tiền về Nguồn tiền` được tạo/cập nhật thành dòng `investment_transactions` kênh `Tiền mặt`, hành động `Nạp tiền`, liên kết qua `linked_expense_id`, mô tả `Chuyển từ Quản lý chi tiêu` hoặc `Rút tiền từ Quản lý chi tiêu`. Dòng đã đồng bộ không còn bản ghi Chi tiêu tương ứng sẽ bị gỡ.
4. Xóa bản ghi `Chuyển đầu tư` hoặc `Rút tiền về Nguồn tiền` gỡ dòng `investment_transactions` cùng `id`; xóa bản ghi đồng bộ từ Sổ đầu tư ghi nhận vào `cross_ledger_sync_dismissals` (`source_ledger = cash_flow`) để không tự tạo lại.
5. Giảm số tiền hoặc xóa khoản `Rút tiền về Nguồn tiền` bị máy chủ chặn nếu làm số dư Nguồn tiền âm; khi hợp lệ, dòng Nguồn tiền liên kết được cập nhật/gỡ tương ứng.

## Yêu cầu chức năng

- **FR-001:** Menu Chi tiêu chỉ thao tác trên bảng `expense_transactions` và các bảng đồng bộ liên quan; mọi thao tác thêm/sửa/xóa phải được máy chủ xác nhận.
- **FR-002:** Giao diện có đủ ba tầng theo thứ tự thống kê → tra tìm → thao tác.
- **FR-003:** Danh mục, nhóm chi, nguồn tiền lấy động từ `expense_reference_data`; form thêm/sửa ẩn các lựa chọn không còn dùng nhưng giữ được giá trị cũ khi sửa.
- **FR-004:** Khi thêm mới, đổi danh mục không tự động đổi nhóm chi; khi sửa, đổi danh mục cập nhật nhóm chi theo nhóm mặc định.
- **FR-005:** Tầng thống kê tính theo tháng đang chọn; bảng và tổng chân bảng tính theo bộ lọc/tìm kiếm/sắp xếp/khoảng ngày.
- **FR-006:** Khoảng ngày `Từ ... Đến ...` khi có giá trị thì lọc trên toàn bộ giao dịch, không bị giới hạn bởi tháng đang chọn.
- **FR-007:** Số tiền nhập tối thiểu `1.000 ₫`; khoản chi nguồn `Ví tiền mặt` không được vượt tiền mặt hiện có và khoản chi nguồn `Tài khoản ngân hàng` không được vượt số dư TKNH **trong tháng của giao dịch** (khi sửa loại trừ chính bản ghi); khoản `Rút tiền về Nguồn tiền` không được vượt tiền mặt hiện có và không được làm Nguồn tiền âm khi sửa/xóa; không cho giảm/xóa khoản nạp làm số dư tiền mặt/TKNH trong tháng âm thêm.
- **FR-008:** Xem chi tiết là chỉ đọc; sửa/xóa chỉ thực hiện qua nút tương ứng và xóa phải có xác nhận.
- **FR-009:** Đồng bộ hai chiều tự động khi tải dữ liệu: khoản rút đầu tư mục đích `Chi tiêu - Tiền Mặt` / `Chi Tiêu - Tài Khoản NH` (và dữ liệu cũ `Chi tiêu`) vào quỹ chi tiêu theo đúng nguồn tiền; `Chuyển đầu tư` và `Rút tiền về Nguồn tiền` sang Sổ đầu tư / Nguồn tiền.
- **FR-010:** Chế độ nhúng ẩn thanh điều hướng và nút về Sổ giao dịch nhưng vẫn hiển thị và đồng bộ giao diện Sáng/Tối với trang cha.
- **FR-011:** Iframe Chi tiêu nhận `refresh-expense` để nạp lại dữ liệu và gửi thông báo thay đổi dữ liệu cho trang cha sau khi lưu/xóa.

## Dữ liệu chính

- **Giao dịch chi tiêu (`expense_transactions`):** `id`, `tx_date`, `record_type` (`expense`, `income`, `transfer_invest`), `category`, `tx_group`, `payment_source`, `title`, `amount`, `note`, `linked_cash_flow_id`, `created_at`, `updated_at`.
- **Danh mục tham chiếu (`expense_reference_data`):** các loại `category` (kèm `default_group`, `record_type`), `group`, `payment_source`, `fund_source`, `withdraw_purpose`. Nhóm cơ bản gồm `Thiết yếu`, `Linh hoạt`, `Nạp tiền`, `Đầu tư`; danh mục chi tiêu và nhóm mặc định có thể thay đổi theo dữ liệu bảng.
- **Tên nhóm cũ:** giá trị `Thu nhập` trong dữ liệu được hiển thị và lọc như `Nạp tiền`.
- **Ngân sách chi tiêu:** lấy từ tổng các khoản `Rút tiền` kênh `Tiền mặt`, mục đích `Chi tiêu - Tiền Mặt` hoặc `Chi Tiêu - Tài Khoản NH` (tương thích `Chi tiêu` cũ) của Nguồn tiền; bảng `expense_monthly_budgets` và API `/api/budget` vẫn được giữ nhưng giao diện hiện tại không dùng.
- **Đồng bộ và bỏ qua đồng bộ:** `investment_transactions` (kênh `Tiền mặt`), `cash_flow_transactions` (metadata dòng tiền) và `cross_ledger_sync_dismissals` (đánh dấu khoản đã xóa thủ công).

## API chính

- `GET /sodautu/chi-tieu/` — hiển thị trang Chi tiêu; thêm `?embed=1` để ẩn khung trang khi nhúng.
- `GET /sodautu/chi-tieu/api/data` — chạy đồng bộ hai chiều, trả danh sách giao dịch, ngân sách, số tiền mặt còn lại, danh sách khoản rút đầu tư mục đích chi tiêu (`Chi tiêu - Tiền Mặt`, `Chi Tiêu - Tài Khoản NH`, tương thích `Chi tiêu` cũ) và dữ liệu tham chiếu.
- `POST /sodautu/chi-tieu/api/records` — tạo giao dịch; `PATCH`/`PUT /api/records/<id>` — sửa; `DELETE /api/records/<id>` — xóa.
- Mã lỗi: `400` khi dữ liệu không hợp lệ hoặc vi phạm số dư, `404` khi không tìm thấy bản ghi, `500` khi lỗi máy chủ.

## Tiêu chí thành công

- **SC-001:** Người dùng thêm, sửa, xóa giao dịch thành công và danh sách hiển thị lại theo dữ liệu máy chủ.
- **SC-002:** 6 thẻ KPI, hai bảng phân tích và chỉ báo ngân sách hiển thị đúng dữ liệu tháng đang chọn.
- **SC-003:** Tìm kiếm, lọc nhóm/danh mục/nguồn tiền, sắp xếp và khoảng ngày cập nhật đúng bảng và tổng chân bảng.
- **SC-004:** Form thêm mới không tự đổi nhóm chi khi đổi danh mục; form sửa cập nhật nhóm chi theo danh mục mới.
- **SC-005:** Giao dịch đồng bộ giữa Chi tiêu và Sổ đầu tư / Nguồn tiền đúng chiều, không làm âm số dư Nguồn tiền.
- **SC-006:** Chế độ nhúng trong Sổ đầu tư hoạt động đầy đủ, giữ đồng bộ giao diện Sáng/Tối và nạp lại dữ liệu khi có thay đổi.
- **SC-007:** Giao diện thể hiện đủ ba tầng theo thứ tự thống kê, tra tìm và thao tác.

## Giả định và điểm cần xác nhận

- Dữ liệu tham chiếu phải gán `default_group` hợp lệ cho mọi danh mục; nếu thiếu, API trả lỗi cấu hình.
- Ngân sách chi tiêu hiện là tổng các khoản rút mục đích `Chi tiêu - Tiền Mặt` và `Chi Tiêu - Tài Khoản NH` (tương thích `Chi tiêu` cũ) từ Nguồn tiền, không phải hạn mức riêng theo từng tháng.
- `expense_monthly_budgets` và API `/api/budget` được giữ lại cho tương thích; nếu muốn dùng hạn mức tháng cần bổ sung lại giao diện và công thức tương ứng.
