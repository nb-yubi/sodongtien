# Đặc tả tính năng: Menu Bảng Giá

Menu **Bảng giá** nằm trong nhóm **Báo cáo**, đặt ngay sau menu **Cổ phiếu** (trên tất cả các màn hình có thanh điều hướng nhóm Báo cáo).

Source chương trình để riêng ở file tên là **`bc_banggia`** (`bc_banggia.py`, `templates/bc_banggia.html`, `static/bc_banggia.js`, `static/bc_banggia.css`), không để source chương trình chung với các chương trình khác. Chỉ đăng ký blueprint `bc_banggia` trong `app.py` với tiền tố `/sodautu/bang-gia`.

## Mục tiêu

Hiển thị bảng giá cổ phiếu gồm:

- **Giá mua trung bình** của phần cổ phiếu đang nắm giữ.
- Giá cao nhất trong vòng **6 tháng, 5 tháng, 4 tháng, 3 tháng, 2 tháng, 1 tháng** gần nhất.
- **Giá trung bình của 6 tháng** gần nhất.
- **Giá hiện tại**.

Mỗi giá trị hiển thị kèm **ngày** tương ứng ngay bên dưới (xem mục “Ngày dưới từng giá trị”).

Mã cổ phiếu lấy từ nguồn cổ phiếu đang giao dịch trong Sổ Đầu Tư (các giao dịch kênh **Cổ phiếu** trong `investment_transactions`) hoặc do người dùng nhập thêm.

## Nguồn dữ liệu và quy tắc tính

- **Lịch sử giá:** VNDirect (`https://api-finfo.vndirect.com.vn/v4/stock_prices`), lấy `date, high, close` theo phiên trong 6 tháng gần nhất; đơn vị API là nghìn đồng, quy đổi ×1000 ra đồng.
- **Giá hiện tại:** ưu tiên SSI iBoard (`https://iboard-query.ssi.com.vn/stock/{mã}`), lần lượt các trường `matchedPrice`, `lastMatchedPrice`, `closePrice`, `refPrice`; nếu không lấy được thì dự phòng bằng giá `close` của phiên gần nhất từ VNDirect — cùng nguồn/thứ tự ưu tiên như **Kênh Cổ phiếu**.
- **Cao nhất N tháng** (N = 1..6): giá trị `high` lớn nhất trong các phiên thuộc cửa sổ N tháng theo lịch tính đến hôm nay. Nếu nhiều phiên cùng đạt mức cao nhất thì lấy **phiên mới hơn** để hiển thị ngày.
- **Giá TB 6 tháng:** trung bình cộng `close` của các phiên trong cửa sổ 6 tháng theo lịch tính đến hôm nay.
- **Danh sách mã mặc định:** các `asset` khác rỗng trong `investment_transactions` với `category = 'Cổ phiếu'`, in hoa, sắp xếp A→Z.
- **Giá mua trung bình:** tính trên phần cổ phiếu **còn nắm giữ** theo từng mã, duyệt giao dịch theo thứ tự `tx_date`, `created_at`:
  - Lệnh `Mua`: cộng khối lượng và giá trị mua `quantity × unit_price` (chưa gồm phí).
  - `Cổ tức` / `Nhận lãi` dạng cổ phiếu (`quantity > 0`, `total_amount = 0`): tăng khối lượng, không tăng giá trị mua (bình quân giảm tương ứng).
  - Lệnh `Bán`: giảm khối lượng và giá trị mua tương ứng theo tỷ lệ; bán hết (khối lượng về 0) thì reset, lần `Mua` kế tiếp mở đợt mới và tính lại từ đầu (giống cách tách đợt của Báo cáo lời lỗ).
  - Giá mua trung bình = `round(gia_tri_mua / khoi_luong_con_giu)`, làm tròn đồng.
  - Mã không còn khối lượng nắm giữ, chỉ có lệnh bán, hoặc không có lệnh mua (kể cả mã người dùng tự thêm) thì hiển thị `-`.
- **Mã người dùng nhập:** chỉ gồm chữ và số, 2–12 ký tự (`^[A-Z0-9]{2,12}$`), tự động in hoa, bỏ khoảng trắng; tối đa 100 mã mỗi lần tính; loại trùng.
- **Cache:** dữ liệu tính toán được cache ngắn trong phiên (5 phút) theo `(mã, ngày)`; nút **Làm mới giá** buộc lấy lại và bỏ qua cache.
- **Lưu trữ:** **không lưu DB/localStorage** cho danh sách mã; thêm/xóa mã chỉ có hiệu lực trong phiên làm việc, tải lại trang sẽ quay về danh sách mặc định.
- Mã không có dữ liệu giá trong 6 tháng được báo lỗi riêng ở dòng đó, không làm hỏng cả bảng giá.
- Không đưa ra khuyến nghị mua/bán/giữ.

## Cấu trúc giao diện

Gồm 2 tầng: **Tầng tìm kiếm** và **Tầng thao tác** (không có thêm tầng thống kê).

### Tầng tìm kiếm

- Ô tìm kiếm lọc nhanh theo **mã cổ phiếu** trên các mã đang hiển thị trong bảng (không phân biệt hoa/thường, khớp một phần mã).
- Hiển thị số lượng mã đang xem / tổng số mã.
- Không tìm thấy mã phù hợp thì hiện trạng thái rỗng kèm hướng dẫn xóa bộ lọc.

### Tầng thao tác

1. **Thêm mới mã:** ô nhập mã cổ phiếu + nút **Thêm mã**; chặn mã rỗng, mã sai định dạng, mã đã có trong bảng và hiện thông báo.
2. **Xóa mã:** nút xóa ở cuối mỗi dòng; xóa xong hiện thông báo và cập nhật số lượng.
3. **Làm mới giá:** lấy lại dữ liệu giá cho toàn bộ mã đang có trong bảng (bỏ cache).
4. **Bảng giá** gồm các cột theo thứ tự:

   `Mã CP | Giá mua trung bình | Cao nhất 6 tháng | Cao nhất 5 tháng | Cao nhất 4 tháng | Cao nhất 3 tháng | Cao nhất 2 tháng | Cao nhất 1 tháng | Giá TB 6 tháng | Giá hiện tại | Xóa`

   - Cột `Giá mua trung bình` nằm ngay sau `Mã CP`; mã không còn nắm giữ/không có giao dịch mua hiển thị `-` (không kèm ngày).
   - **Phán đoán màu theo giá hiện tại:** nếu giá mua trung bình **cao hơn** giá hiện tại thì hiển thị **màu đỏ** (`--error`, đậm); nếu **thấp hơn** giá hiện tại thì hiển thị **màu xanh lá** (`--success`, đậm); bằng nhau, đang tải hoặc thiếu giá hiện tại thì giữ màu chữ thường. Màu dùng biến theme nên tự đổi sắc độ phù hợp ở giao diện sáng/tối.
   - Số tiền định dạng theo `vi-VN`, đơn vị đồng, làm tròn đồng.
   - Cột `Giá hiện tại` được nhấn mạnh bằng màu chính; rê chuột hiển thị nguồn giá và ngày.
   - Trong lúc tải, mỗi dòng hiển thị trạng thái `Đang tải…`; mã lỗi hiển thị `Không có dữ liệu`.
   - Có ghi chú cuối bảng giải thích cách tính giá cao nhất và giá TB 6 tháng.

### Ngày dưới từng giá trị

Mỗi ô giá trị số tiền có thêm dòng ngày nhỏ bên dưới:

- **Cao nhất 6/5/4/3/2/1 tháng:** ngày phiên đạt mức `high` cao nhất trong cửa sổ tương ứng, định dạng `dd/mm/yyyy` (cùng mức giá thì lấy phiên mới hơn).
- **Giá TB 6 tháng:** khoảng phiên dùng để tính trung bình, định dạng `dd/mm/yy–dd/mm/yy` (phiên đầu đến phiên cuối trong cửa sổ 6 tháng); rê chuột hiển thị đầy đủ `dd/mm/yyyy`.
- **Giá hiện tại:** ngày của phiên gần nhất trong lịch sử VNDirect, định dạng `dd/mm/yyyy`.

Nếu một ô không có số liệu thì không hiển thị ngày.

### Giao diện sáng / tối

- Có bộ chọn giao diện **Sáng / Tối** ở góc phải phần tiêu đề.
- Dùng chung cơ chế `theme.css` + `theme.js` (khóa `localStorage: giao-dien`, gắn `data-theme="dark"` cho thẻ `<html>` khi chọn Tối), áp dụng cho toàn bộ thanh điều hướng, nút bấm, bảng và thông báo.

## Điều hướng

- Nhóm **Báo cáo** trong thanh điều hướng trái có thứ tự: **Cổ phiếu → Bảng giá → Dòng tiền**.
- Khi đang ở màn hình Bảng giá, mục **Bảng giá** có trạng thái đang chọn (`is-active`, `aria-current="page"`).

## Route / API

- `GET /sodautu/bang-gia/` — màn hình Bảng giá (hỗ trợ `?embed=1` để ẩn rail/topbar khi nhúng).
- `GET /sodautu/bang-gia/api/data` — trả `{ ok, mac: [...], gia_mua_tb: { "MÃ": giá_mua_tb_đồng } }`; `mac` là danh sách mã mặc định, `gia_mua_tb` chỉ gồm các mã còn nắm giữ có giá mua > 0.
- `POST /sodautu/bang-gia/api/tinh-gia` — nhận `{ tickers: [...], refresh?: boolean }`, trả `{ ok, hom_nay, items: [...] }`; mỗi item gồm:
  - `ok`, `ticker`, `error` (nếu lỗi)
  - `highs`: `{ "6": ..., "5": ..., "4": ..., "3": ..., "2": ..., "1": ... }`
  - `high_dates`: ngày ISO tương ứng từng mức cao nhất
  - `avg6`, `avg_from`, `avg_to`
  - `current`, `current_source`, `last_date`, `sessions`

## Kiểm thử

- `tests/test_bc_banggia.py`: kiểm tra lùi tháng kẹp cuối tháng, tính `high` 1–6 tháng + ngày đạt cao nhất, giá TB 6 tháng + khoảng ngày, giá hiện tại SSI/VNDirect fallback, lỗi dữ liệu rỗng, kiểm tra định dạng mã, giá mua trung bình phần còn nắm giữ (gộp nhiều lệnh mua, bán một phần, bán hết rồi mua lại, cổ tức cổ phiếu, mã không có lệnh mua).
