# Đặc tả tính năng: Menu Cổ phiếu

**Ngày tạo:** 2026-12-21
**Ngày cập nhật:** 2026-12-21
**Trạng thái:** Bản chính
**Phạm vi:** Kênh đầu tư > Cổ phiếu trong Sổ đầu tư

## Mục tiêu

Cho phép người dùng ghi nhận giao dịch mua, bán, cổ tức, nhận lãi/rút tiền mặt của cổ phiếu; theo dõi giá trị, giá vốn, lãi/lỗ và số tiền mặt riêng của danh mục; đồng thời tìm kiếm, lọc, sắp xếp và xem lại từng giao dịch.

## Ngoài phạm vi

- Thực hiện mua/bán chứng khoán với công ty chứng khoán.
- Cung cấp khuyến nghị mua, bán hoặc giữ cổ phiếu.
- Tự động giao dịch hoặc đồng bộ danh mục từ tài khoản môi giới.
- Thay đổi dữ liệu của các kênh đầu tư khác.

## Cấu trúc giao diện — 3 tầng

Menu Cổ phiếu phải được tổ chức theo thứ tự từ trên xuống dưới:

1. **Tầng thống kê:** tổng vốn đầu tư, giá trị thị trường, lãi/lỗ chưa chốt, lãi/lỗ đã chốt, tổng lãi/lỗ và tiền mặt riêng của kênh Cổ phiếu.
2. **Tầng tra tìm:** ô tìm kiếm, lọc hành động, chọn sắp xếp, khoảng ngày và nút làm mới giá.
3. **Tầng thao tác:** nút Thêm giao dịch, form thêm/sửa, bảng giao dịch, mở chi tiết chỉ đọc, sửa/xóa từng dòng và tổng cộng ở chân bảng.

Biểu mẫu thêm/sửa và phần chi tiết mở ra vẫn thuộc tầng thao tác, không tạo thêm tầng giao diện cấp cao.

## Tầng thống kê

### P1 — Hiển thị số liệu danh mục

Khi chọn menu Cổ phiếu, tầng thống kê chỉ áp dụng dữ liệu thuộc kênh Cổ phiếu.

**Chấp nhận:**

1. `Tổng vốn đầu tư` là số tiền thực tế đã bỏ ra cho cổ phiếu đang nắm giữ. Giá trị được tính theo giá vốn bình quân gia quyền đã gồm phí mua, nhân số lượng còn giữ.
2. `Giá trị thị trường` là tổng giá hiện tại nhân số lượng đang nắm giữ theo từng mã.
3. `Lãi/Lỗ chưa chốt` bằng giá trị thị trường trừ tổng vốn đầu tư.
4. `Lãi/Lỗ đã chốt` là tổng lãi/lỗ thực tế từ các lệnh bán đã trừ phí: `(Giá bán - Giá vốn bình quân) × Số lượng - Tiền phí`; khi lệnh bán thiếu giá vốn (`ref_price`), tính theo dòng tiền thực: `tiền bán thực nhận - vốn gốc còn lại (gồm phí mua)`, cộng tiền cổ tức/nhận lãi.
5. `Tổng lãi/lỗ` bằng lãi/lỗ chưa chốt cộng lãi/lỗ đã chốt.
6. `Tiền mặt` hiển thị số tiền mặt riêng của kênh Cổ phiếu, không được cộng vào tổng vốn đầu tư.
7. Khi thiếu giá hiện tại của mã đang nắm giữ, `Giá trị thị trường`, `Lãi/Lỗ chưa chốt` và `Tổng lãi/lỗ` hiển thị `—` thay vì suy đoán giá trị.
8. Khi thiếu giá vốn của lệnh bán, `Lãi/Lỗ đã chốt` và `Tổng lãi/lỗ` dùng phương án dự phòng theo dòng tiền thực; chỉ hiển thị `—` khi thiếu giá hiện tại của mã đang giữ.
9. Lãi/lỗ dương hiển thị dấu `+` và màu dương; lãi/lỗ âm hiển thị dấu `−` và màu âm.
10. Mô tả dưới `Lãi/Lỗ chưa chốt` hiển thị phần trăm thay đổi so với tổng vốn đầu tư khi dữ liệu đủ điều kiện.

### Quy tắc tính giá vốn và số lượng

**Chấp nhận:**

1. Giao dịch `Mua` tăng số lượng đang nắm giữ và tăng vốn đang nắm giữ theo tổng tiền đã thanh toán.
2. `Cổ tức bằng cổ phiếu` hoặc giao dịch nhận cổ tức có số lượng dương, không có dòng tiền tăng số lượng đang nắm giữ.
3. `Bán` giảm số lượng và điều chỉnh phần vốn tương ứng theo tỷ lệ giá vốn bình quân của số lượng còn giữ.
4. Số lượng bán không được vượt quá tổng số lượng mua cộng cổ tức bằng cổ phiếu trừ số lượng đã bán.
5. Giá vốn của lệnh bán dùng trường `Giá vốn TB` đã ghi nhận; không tự ghi đè giá vốn vào cơ sở dữ liệu khi thiếu dữ liệu.

## Tầng tra tìm

### P1 — Tìm kiếm, lọc và sắp xếp

**Chấp nhận:**

1. Ô tìm kiếm khớp mã tài sản, kênh, hành động, mô tả, ghi chú, ngày hoặc dữ liệu hiển thị liên quan.
2. Bộ lọc hành động lấy danh sách hành động hợp lệ của kênh Cổ phiếu và không trùng dữ liệu khác kênh.
3. Bộ lọc hỗ trợ `Mọi hành động`, các hành động như `Mua`, `Bán`, `Cổ tức`, `Nhận lãi` tùy danh mục hành động của hệ thống.
4. Khoảng ngày lọc theo `Ngày giao dịch`.
5. Sắp xếp hỗ trợ thứ tự thêm (dòng thêm trước nằm trên cùng, dùng `created_at` tăng dần), ngày mới/cũ trước (cùng ngày thì dòng thêm sau nằm trên cùng, dùng `created_at` giảm dần) và số tiền cao/thấp trước.
6. Khi chuyển sang menu Cổ phiếu, thứ tự mặc định là ngày mới nhất trước — cùng ngày thì dòng thêm sau nằm trên cùng (giống menu Nguồn tiền).
7. Tìm kiếm, lọc và sắp xếp không thay đổi dữ liệu máy chủ; chỉ cập nhật danh sách, KPI liên quan và tổng chân bảng.

## Tầng thao tác

### P1 — Thêm giao dịch cổ phiếu

Người dùng bấm `+ Thêm giao dịch`, hệ thống mở form thêm inline.

**Chấp nhận:**

1. Form chỉ thuộc kênh Cổ phiếu; trường `Loại đầu tư` bị khóa trong khi đang thêm hoặc sửa giao dịch từ menu Cổ phiếu.
2. Ngày giao dịch mặc định là hôm nay, dùng định dạng nhập `YYYY/MM/DD` và có lịch vạn niên với hộp chọn năm.
3. Mã/tên tài sản cho Cổ phiếu được tự động chuyển thành chữ in hoa khi nhập.
4. Danh sách hành động lấy từ danh mục hành động hợp lệ của kênh Cổ phiếu.
5. `Hình thức cổ tức` gồm `Tiền mặt` và `Cổ phiếu`, chỉ hiển thị khi chọn hành động `Cổ tức`.
6. Trường `Số lượng` hiển thị cho giao dịch Mua/Bán và cổ tức bằng cổ phiếu.
7. Trường `Giá mua / bán (₫)` hiển thị cho Mua/Bán.
8. Trường `Phí & thuế (%)` dùng mặc định Mua `0,15%`, Bán `0,25%`; người dùng có thể thay đổi.
9. `Tiền phí (₫)` được tự tính là `Số lượng × Giá × Phí & thuế (%) / 100`.
10. `Tổng tiền` tự tính: Mua là `Số lượng × Giá + Tiền phí`; Bán là `Số lượng × Giá - Tiền phí`, tối thiểu là 0.
11. `Giá bán MT / Giá vốn TB (₫)` là giá vốn bình quân hoặc giá bán trên thị trường, tùy quy trình nhập dữ liệu; Mua không bắt buộc trường này để tính thống kê giữ.
12. `Lãi / Kỳ vọng` được gợi ý từ giá thị trường và giá vốn, nhưng người dùng vẫn có thể nhập tay.
13. Các trường không phù hợp hành động phải bị ẩn hoặc khóa.
14. Hành động `Bán` phải validate số lượng không vượt số lượng đang nắm giữ theo công thức mua/cổ tức trừ đã bán.
15. Bấm `Lưu giao dịch` lưu thành công chỉ khi máy chủ xác nhận; không báo lưu thành công khi máy chủ từ chối.
16. Bấm `Hủy bỏ` hoặc đóng form đóng form và không lưu thay đổi.

### P1 — Rút tiền mặt kênh Cổ phiếu

**Chấp nhận:**

1. Hành động `Rút tiền` nằm trong danh mục hành động hợp lệ của kênh Cổ phiếu.
2. Khi chọn `Rút tiền`, form chỉ hiển thị Ngày giao dịch, Hành động, `Số tiền rút (VNĐ)` và Ghi chú; ẩn mã tài sản, số lượng, giá, phí, giá vốn, cổ tức, lãi/kỳ vọng và ô trừ tiền mặt kênh.
3. `Số tiền rút` bắt buộc lớn hơn 0 và không vượt số tiền mặt riêng còn lại của kênh Cổ phiếu.
4. Lưu giao dịch giảm số tiền mặt riêng của kênh Cổ phiếu (thẻ `Tiền mặt` cập nhật ngay sau khi lưu/sửa/xóa) và tự động đồng bộ sang menu Nguồn tiền một dòng Nạp tiền Tiền mặt có Nguồn gốc tiền `Từ Cổ Phiếu`.
5. Sửa hoặc xóa giao dịch `Rút tiền` cập nhật hoặc xóa dòng Nguồn tiền liên kết. Dòng Tiền mặt/Nạp tiền liên kết không có nút Sửa ở cả bảng Sổ đầu tư (kênh Tiền mặt) lẫn menu Nguồn tiền; sửa dòng này tại menu Cổ phiếu, còn xóa được tại Cổ phiếu hoặc Nguồn tiền (đồng bộ xóa cả hai phía).
6. `Rút tiền` Cổ phiếu không làm thay đổi vốn đầu tư và không tính vào dòng tiền ra của phần thống kê cổ phiếu.

### P1 — Sửa giao dịch

**Chấp nhận:**

1. Bấm icon Sửa trên một dòng Cổ phiếu mở hàng sửa dưới dòng dữ liệu.
2. Hàng sửa dùng cùng biểu mẫu và quy tắc tự tính với form thêm.
3. Loại đầu tư không thể đổi trong hàng sửa.
4. `Lưu thay đổi` cập nhật và tải lại dữ liệu; `Hủy bỏ` đóng hàng sửa không lưu.
5. Lưu/sửa/xóa giao dịch phải áp dụng và kiểm tra số tiền mặt riêng kênh Cổ phiếu theo cấu hình `use_cash` và số dư hiện có.

### P1 — Xem chi tiết chỉ đọc

**Chấp nhận:**

1. Bấm icon mũi tên trên dòng Cổ phiếu mở/đóng phần chi tiết giao dịch.
2. Phần chi tiết dùng cùng trường dữ liệu của biểu mẫu nhưng không cho chỉnh sửa.
3. Thông tin chi tiết có thể xem lại ngày, mã, hành động, số lượng, giá, phí, tổng tiền, giá vốn, cổ tức, lãi/kỳ vọng và ghi chú.

### P2 — Xóa giao dịch

**Chấp nhận:**

1. Bấm icon Xóa mở hộp thoại xác nhận.
2. Giao dịch chỉ bị xóa sau khi người dùng xác nhận.
3. Lỗi không tồn tại hoặc không đủ quyền phải được thông báo rõ; dữ liệu không được xóa ở giao diện mà không có xác nhận máy chủ.

## Tầng bảng dữ liệu

### P1 — Hiển thị danh sách và tổng

**Chấp nhận:**

1. Mỗi dòng tương ứng với một giao dịch thuộc kênh Cổ phiếu.
2. Cột cố định theo đúng thứ tự: `Ngày`, `Mã CP`, `Hành động`, `Khối lượng`, `Phí`, `Giá`, `Giá hôm qua`, `Giá hiện tại`, `Chênh lệch`, `Tổng tiền`, `Tổng chênh lệch`, `Thao tác`; không hiển thị cột `Lãi / Kỳ vọng` và cột `Trạng thái`.
3. Không hiển thị cột `Loại đầu tư` trong menu Cổ phiếu.
4. `Giá hôm qua` lấy giá đóng cửa phiên trước, không lưu vào cơ sở dữ liệu giao dịch.
5. `Giá hiện tại` chỉ hiển thị giá lấy tự động hoặc giá thủ công; nếu chưa có hiển thị `—`, không hiển thị dòng nguồn giá dưới ô.
6. `Chênh lệch` hiển thị chênh lệch ròng mỗi cổ phiếu (đã trừ phí giao dịch) và phần trăm khi đủ dữ liệu.
7. `Tổng tiền` hiển thị dòng tiền của giao dịch: mua âm, bán dương, cổ tức tiền mặt dương nếu có số tiền.
8. `Cổ tức bằng cổ phiếu` không hiển thị dòng tiền.
9. `Tổng chênh lệch` và `Lãi / Kỳ vọng` (dạng số tiền) chỉ hiển thị cho cổ phiếu đang nắm giữ và có dữ liệu tính toán, đã trừ phí giao dịch (`Phí & thuế`); các dòng không đủ dữ liệu hiển thị `—`.
10. `Hành động` hiển thị `Mua`, `Bán`, `Cổ tức`, `Rút tiền` dưới dạng nhãn có màu nền; ô `Mã CP` chỉ hiển thị mã cổ phiếu.
11. `Khối lượng`, `Phí`, `Giá` hiển thị số lượng, tiền phí giao dịch và giá mua/bán tương ứng của từng lệnh; không hiển thị dòng `%` phí dưới tiền phí trong bảng.
12. Bảng Cổ phiếu chia đều bề rộng các cột để canh chỉnh đều nhau và không phải cuộn ngang.
13. Chân bảng tổng hợp tổng tiền và tổng chênh lệch đã trừ phí của các dòng đang hiển thị sau tìm kiếm/lọc.
14. Dòng gợi ý dưới bảng hiển thị hai dòng: dòng đầu là nguồn giá và tỷ lệ phí theo loại lệnh của giao dịch Cổ phiếu đang hiển thị: `Phí mua <tỷ lệ %>` và `Phí & thuế bán <tỷ lệ %>`, mỗi nhóm có thể có nhiều mức nối bằng ` / `; dòng dưới tóm tắt công thức `Chênh lệch`, `% chênh lệch`, `Tổng chênh lệch` (kèm giải thích `Giá gốc`), các phần cách nhau bằng ` · `.
15. Danh sách rỗng hiển thị trạng thái rỗng và gợi ý thêm giao dịch hoặc đổi bộ lọc.

### P1 — Làm mới giá

**Chấp nhận:**

1. Nút `Làm mới giá` chỉ có ý nghĩa ở menu Cổ phiếu hoặc menu tổng hợp.
2. Khi làm mới, hệ thống lấy giá hiện tại và giá phiên trước cho các mã thuộc danh mục Cổ phiếu.
3. Người dùng vẫn có thể nhập giá hiện tại thủ công bằng cách bấm ô giá trong bảng.
4. Khi lấy giá tự động không thành công, hiển thị cảnh báo và giữ khả năng nhập thủ công.

## Dữ liệu chính

- **Giao dịch Cổ phiếu:** ngày, mã/tên tài sản, hành động, số lượng, giá mua/bán, phần trăm phí, tiền phí, tổng tiền, giá vốn/giá bán thị trường, cổ tức, lãi/kỳ vọng, số tiền rút và ghi chú.
- **Hành động hợp lệ:** lấy từ danh mục `meta.hanh_dong['Cổ phiếu']` gồm `Mua`, `Bán`, `Cổ tức`, `Rút tiền`.
- **Giá thị trường:** giá hiện tại và giá phiên trước theo mã, có thể lấy tự động hoặc nhập thủ công.
- **Số tiền mặt riêng:** số dư tiền mặt của kênh Cổ phiếu, tính từ chính dữ liệu Sổ đầu tư: cộng các dòng Tiền mặt `Rút tiền` có mục đích `Đầu Tư Cổ Phiếu`, trừ các dòng Cổ phiếu `Mua`/`Nạp tiền`/`Tái đầu tư` dùng tiền mặt (khi có cột `use_cash`) và trừ mọi dòng Cổ phiếu `Rút tiền`; không đọc metadata `cash_flow_transactions` để tránh bản ghi mồ côi.

## Yêu cầu chức năng

- **FR-001:** Menu Cổ phiếu chỉ hiển thị giao dịch thuộc kênh Cổ phiếu.
- **FR-002:** Giao diện có đúng ba tầng theo thứ tự thống kê → tra tìm → thao tác.
- **FR-003:** Tầng thống kê có Tổng vốn đầu tư, Giá trị thị trường, Lãi/Lỗ chưa chốt, Lãi/Lỗ đã chốt, Tổng lãi/lỗ và Tiền mặt.
- **FR-004:** Người dùng có thể thêm, xem, sửa và xóa giao dịch Cổ phiếu.
- **FR-005:** Loại đầu tư bị khóa theo kênh đang chọn trong form thêm/sửa và không cho chuyển kênh khi form chưa lưu hoặc hủy.
- **FR-006:** Tìm kiếm, lọc hành động/khoảng ngày và sắp xếp cập nhật bảng, KPI và tổng chân bảng.
- **FR-007:** Mua/bán tự tính phí và tổng tiền theo quy tắc Mua cộng phí, Bán trừ phí.
- **FR-008:** Bán không được vượt số lượng mua cộng cổ tức bằng cổ phiếu trừ số đã bán.
- **FR-009:** Thống kê cổ phiếu sử dụng giá vốn bình quân, giá thị trường và giá vốn của lệnh bán; thiếu dữ liệu bắt buộc phải hiển thị `—`.
- **FR-010:** Cổ tức tiền mặt, cổ tức bằng cổ phiếu và nhận lãi phải phân biệt cách tính số lượng, dòng tiền và lãi/lỗ.
- **FR-011:** Nút làm mới giá và ô giá thủ công phải cập nhật giá hiển thị trong giao diện.
- **FR-012:** Chi tiết dòng chỉ đọc; sửa/xóa chỉ thực hiện qua thao tác tương ứng.
- **FR-013:** Hành động Rút tiền Cổ phiếu kiểm tra số tiền > 0 và không vượt số tiền mặt riêng của kênh, đồng bộ sang menu Nguồn tiền với Nguồn gốc tiền `Từ Cổ Phiếu`.

## Tiêu chí thành công

- **SC-001:** Người dùng tạo, xem, sửa và xóa giao dịch Cổ phiếu; dữ liệu hiển thị lại sau khi tải máy chủ.
- **SC-002:** Số lượng bán không vượt số lượng đang nắm giữ.
- **SC-003:** KPI danh mục phân biệt đúng vốn đầu tư, giá trị thị trường, lãi/lỗ chưa chốt, lãi/lỗ đã chốt và tổng lãi/lỗ.
- **SC-004:** Thiếu giá thị trường hoặc giá vốn không làm ứng dụng hiển thị sai số; thay vào đó hiển thị `—` hoặc cảnh báo đủ dữ liệu.
- **SC-005:** Tìm kiếm và lọc cập nhật danh sách và tổng chân bảng theo đúng dữ liệu đang hiển thị.
- **SC-006:** Giao diện thể hiện đủ ba tầng theo thứ tự thống kê, tra tìm và thao tác.

## Giả định và điểm cần xác nhận

- Giá vốn bình quân được tính theo thứ tự ngày giao dịch và thứ tự nhập của các bản ghi trong cùng ngày.
- Giá hiện tại có thể đến từ API giá hoặc nhập thủ công; giá hôm qua chỉ phục vụ hiển thị và không lưu trong bản ghi giao dịch.
- Danh mục hành động hợp lệ do dữ liệu metadata của ứng dụng cung cấp.
