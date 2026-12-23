# Lịch sử trao đổi & thay đổi

Thư mục này ghi lại **mọi yêu cầu** của người dùng và **kết quả đã làm**, để sau này tra cứu lại
mà không phải đọc lại toàn bộ hội thoại.

## Quy ước

**Mỗi yêu cầu = một tệp riêng.** Không gộp nhiều yêu cầu vào một tệp.

```
docs/lich_su/YYYY-MM-DD_NN_<slug-ngan-gon>.md
```

- `YYYY-MM-DD` — ngày yêu cầu
- `NN` — số thứ tự trong ngày (01, 02, 03…)
- `<slug>` — mô tả ngắn, không dấu, nối bằng `-`

Ví dụ: `2026-12-10_04_chinh-mau-nut-dang-nhap.md`

**Với yêu cầu điều chỉnh UI, tệp ghi nhận bắt buộc có 2 phần đối chiếu:**

1. **Nội dung hiện tại** — trạng thái *trước* khi sửa (chép nguyên đoạn mã/CSS cũ).
2. **Nội dung sau khi sửa** — trạng thái *sau* khi sửa (chép nguyên đoạn mã/CSS mới).

Kèm ảnh chụp nếu cần (`docs/lich_su/anh/`).

## Mẫu ghi nhận

```markdown
# <Tiêu đề ngắn>

- **Thời gian:** YYYY-MM-DD HH:MM
- **Loại:** Kiểm tra / Sửa lỗi / UI mới / Điều chỉnh UI / Dữ liệu / Tài liệu
- **Tệp liên quan:** `đường/dẫn/tệp`
- **Trạng thái:** Hoàn tất / Một phần / Chờ người dùng

## Yêu cầu (nguyên văn)

> ...

## 1. Nội dung hiện tại (trước khi sửa)

...

## 2. Nội dung sau khi sửa

...

## 3. Thay đổi chi tiết

| Hạng mục | Trước | Sau |
|---|---|---|
| ... | ... | ... |

## 4. Kiểm chứng

...

## 5. Ghi chú / việc còn lại

...
```

## Cách tra cứu

- Xem **mục lục** bên dưới để tìm theo ngày.
- Tìm theo từ khoá:

```powershell
cd D:\00.NB\INV
Select-String -Path docs\lich_su\*.md -Pattern "đăng nhập" | Select-Object Path,LineNumber,Line
```

- Chỉ xem các lần sửa UI:

```powershell
Select-String -Path docs\lich_su\*.md -Pattern "Loại:\*\* Điều chỉnh UI|UI mới"
```

## Mục lục

| # | Thời gian | Nội dung | Tệp |
|---|---|---|---|
| 1 | 2026-12-09 10:30 | Kiểm tra `db_connection.py` có kết nối được Supabase | [01](2026-12-09_01_kiem-tra-ket-noi-supabase.md) |
| 2 | 2026-12-09 10:50 | Chuyển sang chạy bằng Python trong thư mục dự án | [02](2026-12-09_02_chay-bang-wpy64-trong-du-an.md) |
| 3 | 2026-12-09 11:00 | Sửa lỗi in tiếng Việt (UnicodeEncodeError cp950) | [03](2026-12-09_03_sua-loi-utf8-console.md) |
| 4 | 2026-12-09 11:20 | **UI mới:** màn hình đăng nhập + logic kiểm tra đăng nhập | [04](2026-12-09_04_ui-dang-nhap.md) |
| 5 | 2026-12-09 11:30 | Hướng dẫn chạy lệnh ở đâu | [05](2026-12-09_05_huong-dan-chay-lenh.md) |
| 6 | 2026-12-10 14:45 | Đọc `docs/Cau_truc_table.md` + đối chiếu schema với DB thật | [06](2026-12-10_01_doc-cau-truc-table-va-doi-chieu-db.md) |
| 7 | 2026-12-10 15:00 | Bỏ bảng `TAIKHOAN` khỏi phạm vi dự án | [07](2026-12-10_02_bo-pham-vi-taikhoan.md) |
| 8 | 2026-12-10 15:04 | Lập hệ thống ghi nhận lịch sử trao đổi | [08](2026-12-10_03_lap-lich-su-trao-doi.md) |
| 9 | 2026-12-10 15:12 | Thêm quy tắc ghi nhận lịch sử vào `AGENTS.md` | [09](2026-12-10_04_them-quy-tac-ghi-nhan.md) |
| 10 | 2026-12-10 15:35 | **UI mới:** màn hình Sổ Đầu Tư — Quản Lý Danh Mục (Supabase) | [10](2026-12-10_05_so-dau-tu-quan-ly-danh-muc.md) |
| 11 | 2026-12-10 15:54 | Sửa "Làm mới giá" không lấy được giá (bỏ vnstock, dùng SSI/VNDirect) | [11](2026-12-10_06_sua-loi-lam-moi-gia.md) |
| 12 | 2026-12-11 09:10 | **UI mới:** màn hình Báo Cáo Lời Lỗ Cổ Phiếu | [12](2026-12-11_01_ui-bao-cao-loi-lo-co-phieu.md) |
| 13 | 2026-12-11 09:35 | **UI mới:** màn hình Quản Lý Chi Tiêu (+ đồng bộ Sổ đầu tư) | [13](2026-12-11_02_ui-quan-ly-chi-tieu.md) |
| 14 | 2026-12-11 09:55 | **UI mới:** màn hình Quản Lý Dòng Tiền & Tiền Mặt (+ đồng bộ Chi tiêu) | [14](2026-12-11_03_ui-quan-ly-dong-tien.md) |
| 15 | 2026-12-12 10:37 | Định dạng số khi nhập liệu toàn bộ UI + tự in hoa Mã/Tên tài sản khi chọn Cổ phiếu | [15](2026-12-12_01_dinh-dang-so-va-in-hoa-ma-tai-san.md) |
| 16 | 2026-12-12 10:51 | Kiểm tra form Sửa giao dịch chưa thấy định dạng số (nguyên nhân: JS cũ trong trình duyệt) | [16](2026-12-12_02_kiem-tra-dinh-dang-cac-cot-so.md) |
| 17 | 2026-12-12 10:56 | Giải thích cột Số tiền (VNĐ) âm khi mua cổ phiếu: đó là dòng tiền ra, không phải lỗ | [17](2026-12-12_03_giai-thich-so-tien-am-khi-mua-co-phieu.md) |
| 18 | 2026-12-12 11:06 | Ẩn nút “Thêm giao dịch” ở menu Tất cả tài sản; chỉ hiện ở các kênh cụ thể | [18](2026-12-12_04_an-nut-them-giao-dich-o-tat-ca-tai-san.md) |
| 19 | 2026-12-12 11:12 | Khóa loại đầu tư theo kênh + chặn chuyển menu khi đang thêm giao dịch (có thông báo) | [19](2026-12-12_05_khoa-loai-dau-tu-va-chan-doi-menu.md) |
| 20 | 2026-12-12 11:24 | Ẩn nút “Làm mới giá” ở các kênh Tiết kiệm, Chứng chỉ quỹ, Tự động sinh lời, Tiền mặt | [20](2026-12-12_06_an-nut-lam-moi-gia-o-kenh-khac.md) |
| 21 | 2026-12-12 11:39 | Bổ sung chức năng Cổ tức cho kênh Cổ phiếu (tiền mặt & cổ phiếu) | [21](2026-12-12_07_bo-sung-co-tuc-co-phieu.md) |
| 22 | 2026-12-12 15:18 | Xác định vị trí tên menu trong các tệp template HTML | [22](2026-12-12_22_xem-ten-menu.md) |
| 23 | 2026-12-12 15:25 | Di chuyển menu `Tất cả tài sản` lên trên nhãn `Kênh đầu tư` | [23](2026-12-12_23_di-chuyen-tat-ca-tai-san.md) |
| 24 | 2026-12-12 15:27 | Giao tiếp bằng tiếng Việt trong các yêu cầu tiếp theo | [24](2026-12-12_24_giao-tiep-bang-tieng-viet.md) |
| 25 | 2026-12-12 15:31 | Bỏ cột Thao tác ở menu `Tất cả tài sản`; giữ cột ở các kênh cụ thể | [25](2026-12-12_25_bo-thao-tac-o-tat-ca-tai-san.md) |
| 26 | 2026-12-12 15:34 | Bỏ triệt để cột Thao tác khỏi bảng ở menu `Tất cả tài sản` | [26](2026-12-12_26_xoa-triet-de-cot-thao-tac.md) |
| 27 | 2026-12-12 15:39 | Thêm nhãn `Thu chi` và đặt `Quản lý chi tiêu` sau `Tiền mặt` | [27](2026-12-12_27_them-nhom-thu-chi.md) |
| 28 | 2026-12-12 15:41 | Đổi menu `Quản lý chi tiêu` thành `Chi tiêu` và nhãn `Báo cáo & quản lý` thành `Báo cáo` | [28](2026-12-12_28_sua-ten-menu-chi-tieu-bao-cao.md) |
| 29 | 2026-12-12 21:50 | Phím Enter không gửi được tin nhắn trong OpenCode: kiểm tra keybinds mặc định và nguyên nhân | [29](2026-12-12_29_phim-enter-khong-gui-duoc-tin-nhan.md) |
| 30 | 2026-12-12 22:06 | Thêm dark mode cho 5 màn hình còn thiếu (Báo cáo lời lỗ, Chi tiêu, Dòng tiền, Trang tạm, Đăng nhập) | [30](2026-12-12_30_them-dark-mode-cac-ui.md) |
| 31 | 2026-12-12 23:02 | Bỏ mục "Phân loại thu chi" ở thanh điều hướng trái màn hình Chi tiêu | [31](2026-12-12_31_bo-phan-loai-thu-chi-o-rail.md) |
| 32 | 2026-12-12 23:14 | Mở màn hình Chi tiêu ngay trong trang Sổ đầu tư (giống mục Tiền mặt, không rời menu) | [32](2026-12-12_32_menu-chi-tieu-mo-trong-trang.md) |
| 33 | 2026-12-14 10:10 | Sửa lỗi nút "Lưu giao dịch" bị khoá vĩnh viễn sau lần lưu đầu (bấm không phản ứng) | [33](2026-12-14_01_kiem-tra-loi-khong-luu-giao-dich.md) |
| 34 | 2026-12-14 10:40 | **Điều chỉnh UI:** làm rõ chữ/icon trên thẻ KPI "Tổng vốn ròng" ở chế độ tối | [34](2026-12-14_02_lam-ro-chu-the-kpi-che-do-toi.md) |
| 35 | 2026-12-14 11:15 | **Điều chỉnh UI:** mục BÁO CÁO có 2 menu mẹ sổ xuống (Cổ phiếu, Quản lý dòng tiền) kèm menu con | [35](2026-12-14_03_menu-me-bao-cao.md) |
| 36 | 2026-12-14 11:30 | Menu con lọc tại chỗ, không tải lại trang, không đổi địa chỉ | [36](2026-12-14_04_menu-con-loc-tai-cho.md) |
| 37 | 2026-12-14 11:55 | **Điều chỉnh UI:** "Kênh đầu tư" và "Thu chi" thành menu mẹ sổ xuống trên Sổ giao dịch | [37](2026-12-14_05_menu-me-kenh-dau-tu-thu-chi.md) |
| 38 | 2026-12-14 12:15 | Menu BÁO CÁO giữ nguyên khi bấm menu con, chỉ đổi nội dung | [38](2026-12-14_06_menu-bao-cao-giu-nguyen.md) |
| 39 | 2026-12-14 12:40 | **Điều chỉnh UI:** BÁO CÁO thành menu mẹ, Cổ phiếu và Dòng tiền là 2 mục con kiểu "Tiền mặt" | [39](2026-12-14_07_bao-cao-menu-me.md) |
| 40 | 2026-12-14 13:34 | Phục hồi menu "Trạng thái vị thế" và "Loại dòng tiền" sau thay đổi menu BÁO CÁO | [40](2026-12-14_08_phuc-hoi-menu-trang-thai-dong-tien.md) |
| 41 | 2026-12-14 13:40 | Hiển thị "Trạng thái vị thế" là menu con dưới BÁO CÁO > Cổ phiếu | [41](2026-12-14_09_menu-con-co-phieu-bao-cao.md) |
| 42 | 2026-12-14 13:48 | Hiển thị rõ ba lựa chọn "Trạng thái vị thế" dưới menu Cổ phiếu | [42](2026-12-14_10_hien-ro-trang-thai-vithe-duoi-co-phieu.md) |
| 43 | 2026-12-14 13:53 | Tắt cache giao diện Sổ đầu tư để trình duyệt nạp template mới | [43](2026-12-14_11_tat-cache-giao-dien.md) |
| 44 | 2026-12-14 14:04 | Xác nhận server trả menu mới nhưng Edge vẫn hiển thị menu cũ | [44](2026-12-14_12_xac-nhan-menu-trinh-duyet.md) |
| 45 | 2026-12-15 14:17 | **Điều chỉnh UI:** bỏ menu `Trạng thái vị thế` khỏi thanh điều hướng | [45](2026-12-15_01_bo-menu-trang-thai-vit-he.md) |
| 46 | 2026-12-15 14:22 | **Điều chỉnh UI:** giữ cấu trúc menu `BÁO CÁO` cố định, gồm `Cổ phiếu` và `Dòng tiền` | [46](2026-12-15_02_giu-menu-bao-cao-co-dinh.md) |
| 47 | 2026-12-15 14:59 | **Điều chỉnh UI:** các mục con `Cổ phiếu` và `Dòng tiền` đổi nội dung tại chỗ, không điều hướng sang trang khác | [47](2026-12-15_03_chon-menu-bao-cao-tai-cho.md) |
| 48 | 2026-12-15 15:05 | **Điều chỉnh UI:** bỏ nhãn nguồn và ngày lấy dữ liệu khỏi giá cổ phiếu trong báo cáo | [48](2026-12-15_04_bo-nhan-nguon-du-lieu.md) |
| 49 | 2026-12-15 15:09 | **Điều chỉnh UI:** căn đều tiêu đề và dữ liệu bảng báo cáo cổ phiếu | [49](2026-12-15_05_canh-chinh-bang-bao-cao-co-phieu.md) |
| 50 | 2026-12-15 15:43 | **Điều chỉnh UI:** từ báo cáo chọn `Cổ phiếu` trong `Kênh đầu tư` để chuyển lại giao diện kênh đầu tư | [50](2026-12-15_06_chuyen-tu-bao-cao-ve-kenh-dau-tu.md) |
| 51 | 2026-12-15 15:57 | Chặn bán cổ phiếu khi số lượng bán vượt số mua cộng cổ tức trừ số đã bán | [51](2026-12-15_07_chan-ban-vuot-so-luong.md) |
| 52 | 2026-12-16 10:47 | **Điều chỉnh UI:** thêm bộ lọc `Mọi hành động` vào Báo cáo > Cổ phiếu | [52](2026-12-16_01_loc-hanh-dong-bao-cao-co-phieu.md) |
| 53 | 2026-12-17 08:55 | **Điều chỉnh UI:** thay đổi bảng kênh Tiết kiệm: Tổng tiền, Lãi dự tính, Lãi thực lãnh | [53](2026-12-17_01_dieu-chinh-bang-tiet-kiem.md) |
| 54 | 2026-12-17 15:31 | **Điều chỉnh UI:** đổi nhãn tài sản ở kênh Tiết kiệm thành `Mã sổ TK` | [54](2026-12-17_02_doi-nhan-ma-so-tiet-kiem.md) |
| 55 | 2026-12-17 15:39 | **Điều chỉnh UI:** đổi icon mở chi tiết/Sửa/Xóa sang bộ SVG đồng nhất trên một hàng | [55](2026-12-17_03_icon-hang-thao-tac.md) |
| 54 | 2026-12-17 09:48 | Định vị phạm vi làm việc: menu Kênh đầu tư / Tiết kiệm | [54](2026-12-17_02_dinh-vien-lam-viec-kenh-tiet-kiem.md) |
| 55 | 2026-12-17 09:57 | **Điều chỉnh UI:** bộ lọc `Hành động` ở Sổ đầu tư lấy danh sách giống biểu mẫu Thêm mới | [55](2026-12-17_03_bo-loc-hanh-dong-giong-them-moi.md) |
| 56 | 2026-12-17 10:26 | **Điều chỉnh UI:** bỏ ô nhập (chức năng chỉnh sửa) ở cột Lãi thực lãnh, chỉ hiển thị số thường | [56](2026-12-17_04_bo-nhap-lieu-cot-lai-thuc-lanh.md) |
| 57 | 2026-12-17 11:13 | **Điều chỉnh UI:** thêm thông tin lãi thực lãnh vào dòng chi tiết giao dịch Tiết kiệm | [57](2026-12-17_05_thong-tin-lai-thuc-lanh-dong-chi-tiet.md) |
| 58 | 2026-12-17 11:36 | **Điều chỉnh UI:** chân bảng — xóa dòng cũ, đổi nhãn `Tổng`, thêm tổng Lãi dự tính & Lãi thực lãnh | [58](2026-12-17_06_chan-bang-tong-tong-tien-lai-du-tinh-lai-thuc-lanh.md) |
| 59 | 2026-12-17 14:27 | **Điều chỉnh UI:** tiêu đề `SỔ TIẾT KIỆM`, xóa phụ đề + dải tiền mặt, 4 thẻ KPI → 5 thẻ thống kê Tiết kiệm | [59](2026-12-17_07_tieu-de-sotkiem-5-the-kpi-bo-tien-mat.md) |
| 60 | 2026-12-17 14:55 | **Điều chỉnh UI:** đổi thẻ `Tổng vốn đã gửi` → `Tổng vốn đã tất toán` (vốn gốc của sổ đã tất toán) | [60](2026-12-17_08_von-da-tat-toan.md) |
| 61 | 2026-12-17 15:24 | **Điều chỉnh UI:** đổi nhãn ô `Mã / Tên tài sản` thành `Mã số` ở kênh Tiết kiệm | [61](2026-12-17_09_nhan-o-ma-so.md) |
| 62 | 2026-12-17 18:35 | **Điều chỉnh UI:** cột `Hình thức tái tục` (kênh Tiết kiệm) thành danh sách xổ xuống 3 lựa chọn | [62](2026-12-17_10_hinh-thuc-tai-tuc-xo-xuong.md) |
| 63 | 2026-12-17 18:55 | **Điều chỉnh UI:** thêm cột `Ngày đáo hạn` (sau Kỳ hạn) và `Trạng thái` Đã/Chưa tất toán (kênh Tiết kiệm) | [63](2026-12-17_11_ngay-dao-han-trang-thai.md) |
| 64 | 2026-12-17 19:03 | **Điều chỉnh UI:** gắn lịch vạn niên (flatpickr) cho `Ngày đáo hạn` và lưu ngày chọn tay vào cột `due_date` | [64](2026-12-17_12_lich-van-nien-ngay-dao-han.md) |
| 65 | 2026-12-17 19:09 | **Điều chỉnh UI:** đổi cột `Trạng thái` tất toán thành danh sách xổ xuống Chưa/Đã tất toán, chọn tay lưu cột `settlement_status` | [65](2026-12-17_13_trang-thai-tat-toan-xo-xuong.md) |
| 66 | 2026-12-17 19:33 | **Điều chỉnh UI:** bảng Tiết kiệm thêm cột + bộ lọc/tìm theo `Trạng thái`, bỏ dòng `Mã số TK …` khỏi ô Tài sản & chi tiết | [66](2026-12-17_14_cot-trang-thai-va-bo-loc-ma-so-tk.md) |
| 67 | 2026-12-17 19:38 | **Điều chỉnh UI:** sửa lệch cột bảng Tiết kiệm (tự bổ sung cột/bộ lọc Trạng thái nếu template cũ, hạ `min-width` cho vừa khung) | [67](2026-12-17_15_sua-lech-giao-dien-bang-tiet-kiem.md) |
| 68 | 2026-12-17 20:02 | **Điều chỉnh UI:** căn phải tiêu đề các cột số `Tổng tiền`, `Lãi dự tính`, `Lãi thực lãnh` trùng với dữ liệu | [68](2026-12-17_16_canh-phai-tieu-de-cot-so.md) |
| 69 | 2026-12-17 20:11 | **Điều chỉnh UI:** thêm cột `Ngày tất toán` (lịch chọn tay, lưu cột `settlement_date`) trước cột `Trạng thái` ở kênh Tiết kiệm | [69](2026-12-17_17_cot-ngay-tat-toan.md) |
| 70 | 2026-12-17 20:18 | **Điều chỉnh UI:** thêm cột `Ngày đáo hạn` (lấy `due_date` hoặc tự tính) trước cột `Ngày tất toán` ở bảng Tiết kiệm | [70](2026-12-17_18_cot-ngay-dao-han.md) |
| 71 | 2026-12-17 20:23 | **Điều chỉnh UI:** bỏ dòng mô tả chi tiết dưới tên tài sản ở bảng Tiết kiệm | [71](2026-12-17_19_xoa-mo-ta-chi-tiet.md) |
| 72 | 2026-12-17 20:27 | **Điều chỉnh UI:** phục hồi dòng mô tả Tiết kiệm, chỉ bỏ `Gửi mới <số tiền> ₫` và `lãi thực lãnh …` (phần gạch đỏ) | [72](2026-12-17_20_khoi-phuc-mo-ta-tiet-kiem.md) |
| 73 | 2026-12-17 20:34 | **Điều chỉnh UI:** thêm bộ lọc `Ngân hàng` (xổ xuống, đủ ngân hàng, không trùng) ở kênh Tiết kiệm | [73](2026-12-17_21_loc-ngan-hang.md) |
| 74 | 2026-12-17 20:45 | **Điều chỉnh UI:** sắp xếp lại thứ tự 13 trường biểu mẫu Tiết kiệm theo số trong ảnh (`Hành động → … → Ghi chú`) | [74](2026-12-17_22_sap-xep-truong-tiet-kiem.md) |
| 75 | 2026-12-17 20:48 | **Điều chỉnh UI:** thu gọn cột biểu mẫu Tiết kiệm — 5 cột/dòng, 3 dòng | [75](2026-12-17_23_form-tiet-kiem-5-cot-3-dong.md) |
| 76 | 2026-12-17 20:55 | **Điều chỉnh UI:** đưa `Kỳ hạn (tháng)` ra trước `Lãi dự tính` trong biểu mẫu Tiết kiệm | [76](2026-12-17_24_doi-vi-tri-ky-han.md) |
| 77 | 2026-12-17 21:09 | **Điều chỉnh UI:** tô nền ô `Ngày đáo hạn` bảng Tiết kiệm — quá hạn xanh lá, còn hạn chưa tất toán đỏ | [77](2026-12-17_25_mau-ngay-dao-han.md) |
| 78 | 2026-12-17 21:13 | **Điều chỉnh UI:** đổi màu `Ngày đáo hạn` sang dạng nhãn (pill) giống cột Trạng thái | [78](2026-12-17_26_nhan-ngay-dao-han.md) |
| 79 | 2026-12-17 21:20 | **Điều chỉnh UI:** bỏ điều kiện Ngày tất toán — `Ngày đáo hạn > hôm nay` đỏ, `< hôm nay` xanh, còn lại bình thường | [79](2026-12-17_27_bo-ngay-tat-toan.md) |
| 80 | 2026-12-17 21:22 | **Điều chỉnh UI:** đổi màu nhãn `Ngày đáo hạn` — `> hôm nay` xanh lá, `< hôm nay` đỏ, còn lại bình thường | [80](2026-12-17_28_doi-mau-ngay-dao-han.md) |
| 81 | 2026-12-18 07:50 | **Điều chỉnh UI:** sắp xếp Tiết kiệm theo Chưa tất toán, Ngày đáo hạn gần nhất, Ngày hiệu lực lớn nhất | [81](2026-12-18_81_sap-xep-tiet-kiem-theo-trang-thai-ngay.md) |
| 82 | 2026-12-18 08:02 | Tạo file Spec Kit đặc tả toàn bộ menu Tiết kiệm | [82](2026-12-18_82_tao-spec-menu-tiet-kiem.md) |
| 83 | 2026-12-18 08:15 | Kiểm tra quy ước số tầng giao diện trong `AGENTS.md` | [83](2026-12-18_83_kiem-tra-so-tang-giao-dien-trong-agents.md) |
| 84 | 2026-12-18 08:17 | Bổ sung cấu trúc 3 tầng vào Spec Kit Tiết kiệm | [84](2026-12-18_84_bo-sung-3-tang-vao-spec-tiet-kiem.md) |
| 85 | 2026-12-18 08:28 | Đọc lại quy ước 3 tầng và tầng thống kê riêng theo từng UI trong `AGENTS.md` | [85](2026-12-18_85_doc-lai-quy-uoc-tang-thong-ke.md) |
| 86 | 2026-12-18 09:05 | **Điều chỉnh UI:** thay 5 KPI khi chọn Kênh đầu tư > Cổ phiếu | [86](2026-12-18_86_dieu-chinh-thong-ke-menu-co-phieu.md) |
| 87 | 2026-12-18 09:15 | **Sửa lỗi giao diện:** tăng phiên bản URL `ledger.js` để nạp KPI Cổ phiếu mới | [87](2026-12-18_87_tai-nap-js-kpi-co-phieu.md) |
| 88 | 2026-12-18 09:17 | Khởi động lại server để nạp template KPI Cổ phiếu | [88](2026-12-18_88_xac-dinh-can-khoi-dong-lai-server.md) |
| 89 | 2026-12-18 09:21 | **Điều chỉnh UI:** đổi tiêu đề thành `CỔ PHIẾU` khi chọn kênh Cổ phiếu | [89](2026-12-18_89_doi-tieu-de-co-phieu.md) |
| 90 | 2026-12-18 09:27 | Sửa lỗi nhập giá Cổ phiếu bị hiểu thành số thập phân | [90](2026-12-18_90_sua-loi-nhap-gia-co-phieu.md) |
| 91 | 2026-12-18 09:32 | **Điều chỉnh UI:** thêm nút mở rộng chi tiết giao dịch Cổ phiếu | [91](2026-12-18_91_them-mo-rong-giao-dich-co-phieu.md) |
| 92 | 2026-12-18 09:38 | **Điều chỉnh UI:** xóa cột `Loại đầu tư` ở kênh Cổ phiếu | [92](2026-12-18_92_xoa-cot-loai-dau-tu-co-phieu.md) |
| 93 | 2026-12-18 09:42 | **Điều chỉnh UI:** sắp xếp biểu mẫu Cổ phiếu theo ảnh, 5 cột/dòng | [93](2026-12-18_93_sap-xep-form-co-phieu-5-cot.md) |
| 94 | 2026-12-18 09:47 | **Điều chỉnh UI:** bỏ gợi ý phí và đổi biểu mẫu Cổ phiếu thành 6 cột/dòng | [94](2026-12-18_94_dieu-chinh-form-co-phieu-6-cot.md) |
| 95 | 2026-12-18 09:52 | **Điều chỉnh UI:** thêm cột Giá hôm qua trước Giá hiện tại ở Cổ phiếu (phương án lưu DB đã được thay thế) | [95](2026-12-18_95_them-gia-hom-qua-co-phieu.md) |
| 96 | 2026-12-18 10:15 | Lấy giá phiên giao dịch trước, không lưu vào database | [96](2026-12-18_96_gia-phien-truoc-khong-luu-db.md) |
| 97 | 2026-12-18 13:22 | Sửa giá hôm qua chưa hiển thị và bộ đếm giao dịch tính cả kênh khác | [97](2026-12-18_97_sua-gia-hom-qua-va-bo-dem.md) |
| 98 | 2026-12-19 10:20 | Xác định phạm vi làm việc: menu Chi tiêu | [01](2026-12-19_01_pham-vi-menu-chi-tieu.md) |
| 99 | 2026-12-19 10:21 | Kiểm tra nguồn dữ liệu các trường Chi tiêu | [02](2026-12-19_02_kiem-tra-nguon-du-lieu-cac-truong-chi-tieu.md) |
| 100 | 2026-12-19 10:22 | Làm rõ nguồn dữ liệu các ô trên form Chi tiêu | [03](2026-12-19_03_lam-ro-cac-o-tren-form-them-khoan-chi.md) |
| 101 | 2026-12-19 10:23 | Lấy danh sách form Chi tiêu từ bảng dữ liệu cơ bản | [04](2026-12-19_04_hoi-kha-nang-lay-danh-sach-chi-tieu-tu-table.md) |
| 102 | 2026-12-19 10:43 | Bổ sung comment cho bảng dữ liệu cơ bản Chi tiêu | [05](2026-12-19_05_comment-table-expense-reference-data.md) |
| 103 | 2026-12-19 11:15 | Đổi tên file Spec Kit Tiết kiệm thành `spec-menu-tiet-kiem.md` | [06](2026-12-19_06_doi-ten-spec-menu-tiet-kiem.md) |
| 104 | 2026-12-19 11:16 | Đưa file Spec Kit Tiết kiệm lên thư mục `specs` và xóa thư mục con cũ | [07](2026-12-19_07_di-chuyen-spec-menu-tiet-kiem.md) |
| 103 | 2026-12-19 11:15 | Đổi tên file Spec Kit Tiết kiệm thành `spec-menu-tiet-kiem.md` | [06](2026-12-19_06_doi-ten-spec-menu-tiet-kiem.md) |
| 105 | 2026-12-19 13:27 | **UI mới:** tạo menu Nguồn tiền trong Thu chi theo Spec Kit | [08](2026-12-19_08_tao-menu-nguon-tien.md) |
| 106 | 2026-12-19 13:47 | **Điều chỉnh UI:** cách thao tác Nguồn tiền đồng nhất với menu Tiết kiệm | [09](2026-12-19_09_dieu-chinh-cach-thao-tac-nguon-tien.md) |
| 107 | 2026-12-19 14:10 | Kiểm tra dữ liệu sau lưu Nguồn tiền và loại cache giao diện cũ | [10](2026-12-19_10_kiem-tra-du-lieu-sau-luu-nguon-tien.md) |
| 108 | 2026-12-19 14:14 | Sửa giao diện Nguồn tiền chồng Chi tiêu khi chuyển menu | [11](2026-12-19_11_sua-giao-dien-trung-nguon-tien-chi-tieu.md) |
| 109 | 2026-12-19 14:16 | Sửa lỗi `Cannot set properties of null` trong JavaScript Nguồn tiền | [12](2026-12-19_12_sua-loi-null-cashflow-js.md) |
| 110 | 2026-12-19 14:20 | Cập nhật Spec Kit menu Nguồn tiền theo chức năng UI hiện tại | [13](2026-12-19_13_cap-nhat-spec-menu-nguon-tien.md) |
| 111 | 2026-12-19 14:36 | Cập nhật đồng bộ Nguồn tiền theo mục đích rút sang từng kênh | [14](2026-12-19_14_cap-nhat-dong-bo-nguon-tien-theo-muc-dich.md) |
| 112 | 2026-12-19 14:41 | Xác nhận SQL danh mục và liên kết Nguồn tiền đã cập nhật | [15](2026-12-19_15_xac-nhan-sql-nguon-tien.md) |
| 113 | 2026-12-19 14:52 | Đồng bộ hiển thị giao dịch Tiết kiệm sau Rút Nguồn tiền | [16](2026-12-19_16_dong-bo-hien-thi-giao-dich-tiet-kiem.md) |
| 114 | 2026-12-19 14:58 | Điều chỉnh chi tiết dòng Nguồn tiền giống menu Tiết kiệm | [17](2026-12-19_17_giao-dien-chi-tiet-nguon-tien.md) |
| 115 | 2026-12-19 15:05 | Khóa chỉnh sửa dữ liệu trong phần chi tiết Nguồn tiền | [18](2026-12-19_18_chi-tiet-nguon-tien-khong-chinh-sua.md) |
| 116 | 2026-12-19 15:25 | Chống rút tiền vượt số tiền đã nạp trong menu Nguồn tiền | [19](2026-12-19_19_chong-rut-vuot-tien-nap.md) |
| 117 | 2026-12-19 20:49 | Đọc và xác nhận nội dung mới nhất trong Spec Kit menu Nguồn tiền | [20](2026-12-19_20_doc-spec-menu-nguon-tien.md) |
| 118 | 2026-12-19 21:02 | Xác nhận hai Spec Kit đã nằm trong thư mục `specs` | [21](2026-12-19_21_xac-nhan-hai-spec-trong-specs.md) |
| 119 | 2026-12-19 21:04 | Xác nhận FR-006 đến FR-010 đã khớp trong Spec Kit Nguồn tiền | [22](2026-12-19_22_xac-nhan-fr-006-010-nguon-tien.md) |
| 120 | 2026-12-19 21:06 | Cập nhật số tiền mặt riêng từng kênh đầu tư, không tạo giao dịch trong menu kênh đích | [23](2026-12-19_23_bo-dong-bo-giao-dich-nguon-tien-dau-tu.md) |
| 121 | 2026-12-19 21:49 | Xóa dòng Cổ phiếu đồng bộ sai còn sót từ Nguồn tiền | [24](2026-12-19_24_xoa-dong-co-phieu-dong-bo-nguon-tien.md) |
| 122 | 2026-12-19 21:55 | Thêm thẻ TIỀN MẶT sau TỔNG LÃI/LỖ trong tầng thống kê Cổ phiếu | [25](2026-12-19_25_them-tien-mat-tang-thong-ke-co-phieu.md) |
| 123 | 2026-12-19 22:02 | Giảm font và kích thước thẻ trong tầng thống kê Cổ phiếu | [26](2026-12-19_26_giam-font-thong-ke-co-phieu.md) |
| 124 | 2026-12-19 22:04 | Hiển thị mô tả KPI Cổ phiếu trên một dòng | [27](2026-12-19_27_mo-ta-kpi-mot-dong.md) |
| 125 | 2026-12-21 07:49 | Tạo đặc tả toàn bộ menu Cổ phiếu | [01](2026-12-21_01_tao-spec-menu-co-phieu.md) |
| 126 | 2026-12-21 08:10 | **UI mới:** Thêm Rút tiền cho menu Cổ phiếu, tự đồng bộ Nguồn tiền với Nguồn gốc tiền `Từ Cổ Phiếu` | [02](2026-12-21_02_them-rut-tien-co-phieu-dong-bo-nguon-tien.md) |
| 127 | 2026-12-21 08:15 | **Điều chỉnh UI:** Hiển thị nút Rút tiền ở đầu trang menu Cổ phiếu | [03](2026-12-21_03_hien-nut-rut-tien-co-phieu.md) |
| 128 | 2026-12-21 09:11 | **Điều chỉnh UI:** Cập nhật realtime thẻ Tiền mặt Cổ phiếu và bỏ nút "Từ Sổ GD" ở Nguồn tiền | [04](2026-12-21_04_cap-nhat-real-time-tien-mat-va-bo-tu-so-gd.md) |
| 129 | 2026-12-21 09:25 | **Sửa dữ liệu:** Tính Tiền mặt Cổ phiếu từ Sổ đầu tư, bỏ qua metadata Nguồn tiền mồ côi | [05](2026-12-21_05_sua-tien-mat-co-phieu-metadata-mo-coi.md) |
| 130 | 2026-12-21 09:48 | **Sửa lỗi UI:** Nguồn tiền tự nạp lại khi mở/sau khi lưu để hiện khoản rút mới từ Cổ phiếu | [06](2026-12-21_06_nguon-tien-khong-hien-khoan-rut-moi.md) |
| 131 | 2026-12-21 09:53 | **Điều chỉnh UI:** Menu Cổ phiếu sắp xếp mặc định theo thứ tự dòng được thêm vào, dòng thêm trước nằm trên cùng | [07](2026-12-21_07_sap-xep-co-phieu-theo-thu-tu-them.md) |
| 132 | 2026-12-21 09:57 | **Điều chỉnh UI:** Thêm sửa/xóa dòng đồng bộ Từ Cổ Phiếu tại Nguồn tiền, đồng bộ ngược sang Cổ phiếu và kiểm tra tiền mặt còn đủ | [08](2026-12-21_08_sua-xoa-dong-dong-bo-tu-co-phieu-tai-nguon-tien.md) |
| 133 | 2026-12-21 10:08 | **Điều chỉnh UI:** Bỏ nút Sửa trên dòng đồng bộ Từ Cổ Phiếu ở bảng Sổ đầu tư (kênh Tiền mặt) | [09](2026-12-21_09_bo-nut-chinh-sua-dong-dong-bo-tu-co-phieu-o-so-dau-tu.md) |
| 134 | 2026-12-21 10:15 | **Điều chỉnh UI:** Đồng bộ nhãn Hành động chi tiết/form với dòng bảng Nguồn tiền và bỏ nút Sửa dòng đồng bộ từ Cổ phiếu | [10](2026-12-21_10_dong-bo-nhan-hanh-dong-va-bo-nut-sua-dong-dong-bo-nguon-tien.md) |
| 135 | 2026-12-21 10:25 | **Điều chỉnh UI:** Sắp xếp dòng cùng ngày tại Nguồn tiền — dòng thêm sau hiển thị bên trên, dòng thêm trước bên dưới | [11](2026-12-21_11_sap-xep-dong-cung-ngay-nguon-tien.md) |
| 136 | 2026-12-21 10:28 | **Điều chỉnh UI:** Bỏ icon xổ xuống xem dữ liệu trên dòng Tiền vào từ Cổ phiếu ở Nguồn tiền | [12](2026-12-21_12_bo-icon-xem-chi-tiet-dong-tien-vao-tu-co-phieu.md) |
| 137 | 2026-12-21 10:30 | **Điều chỉnh UI:** Sắp xếp Cổ phiếu mặc định giống Nguồn tiền — ngày mới nhất trước, cùng ngày dòng thêm sau ở trên | [13](2026-12-21_13_sap-xep-co-phieu-giong-nguon-tien.md) |
| 138 | 2026-12-21 10:51 | **Điều chỉnh UI:** Bỏ hạn mức ngân sách tháng ở Chi tiêu; Ngân sách còn lại lấy từ Nguồn tiền (mục đích Chi tiêu) trừ tổng chi tiêu | [14](2026-12-21_14_bo-han-muc-ngan-sach-thang-ngan-sach-con-lai-tu-nguon-tien.md) |
| 139 | 2026-12-21 10:59 | **Điều chỉnh UI:** Chi tiêu — gộp số tiền và tỷ lệ trên một dòng, bỏ dòng "Tiền rút từ đầu tư" ở Nguồn tiền chi trả | [15](2026-12-21_15_gop-so-tien-ty-le-mot-dong-va-bo-nguon-rut-dau-tu.md) |
| 140 | 2026-12-21 11:29 | **Điều chỉnh UI:** Chi tiêu — bỏ nút Nạp tiền/Chuyển đầu tư và thẻ KPI Rút từ đầu tư sang, cân lại 3 thẻ KPI | [16](2026-12-21_16_bo-nut-nap-chuyen-dau-tu-va-kpi-rut-dau-tu.md) |
| 141 | 2026-12-22 11:05 | **Điều chỉnh UI:** Chi tiêu — đổi nhãn 3 thẻ KPI thành `TIỀN MẶT …` và sắp xếp Nạp → Chi → Còn lại | [01](2026-12-22_01_doi-nhan-va-sap-xep-kpi-chi-tieu.md) |
| 142 | 2026-12-22 11:10 | **Sửa lỗi:** giao diện vẫn cũ — bật `TEMPLATES_AUTO_RELOAD` và khởi động lại server | [02](2026-12-22_02_kiem-tra-giao-dien-chua-cap-nhat-cache-template.md) |
| 143 | 2026-12-22 11:16 | **Điều chỉnh UI:** đổi nhãn `TIỀN MẶT ĐÃ CHI TIÊU` → `CHI TIÊU TIỀN MẶT` | [03](2026-12-22_03_doi-nhan-chi-tieu-tien-mat.md) |
| 144 | 2026-12-22 11:19 | **Điều chỉnh UI:** thêm 3 thẻ TKNH / Thẻ TD / Tổng chi tiêu sau thẻ Chi tiêu tiền mặt | [04](2026-12-22_04_them-3-the-kpi-chi-tieu-theo-nguon.md) |
| 145 | 2026-12-22 11:27 | **Điều chỉnh UI:** xếp 6 thẻ KPI trên một hàng | [05](2026-12-22_05_xep-6-the-kpi-mot-hang.md) |
| 146 | 2026-12-22 11:34 | **Điều chỉnh UI:** sắp lại thứ tự 6 KPI theo ảnh, đổi 2 tên thẻ và chuyển màu nền | [06](2026-12-22_06_sap-xep-lai-thu-tu-ten-va-mau-6-kpi.md) |
| 147 | 2026-12-22 11:39 | **Điều chỉnh UI:** đổi công thức `TIỀN MẶT CÒN LẠI`, bỏ meta thẻ này và sửa ghi chú thẻ TỔNG | [07](2026-12-22_07_doi-cong-thuc-tien-mat-con-lai-va-ghi-chu-tong-chi.md) |
| 148 | 2026-12-22 11:45 | **Điều chỉnh UI:** bảng tầng thao tác mặc định sắp dòng thêm trước lên trên cùng | [08](2026-12-22_08_sap-xep-bang-theo-thu-tu-them.md) |
| 149 | 2026-12-22 11:51 | **Dữ liệu:** thêm 2 danh mục chi `Gửi Q Như`, `39 đường số 3` | [09](2026-12-22_09_them-2-danh-muc-chi-tieu.md) |
| 150 | 2026-12-22 11:58 | **Sửa lỗi:** bảng tầng thao tác sắp theo ngày mới nhất, cùng ngày giữ dòng thêm trước | [10](2026-12-22_10_sua-sap-xep-bang-theo-ngay.md) |
| 151 | 2026-12-22 13:17 | **Điều chỉnh UI:** form Thêm khoản chi — lịch ngày, lọc danh mục/nhóm/nguồn tiền | [11](2026-12-22_11_dieu-chinh-form-them-khoan-chi.md) |
| 152 | 2026-12-22 13:21 | **Điều chỉnh UI:** đổi chỗ `Danh mục` và `Phân nhóm` trong form Thêm khoản chi | [12](2026-12-22_12_doi-cho-phan-nhom-va-danh-muc.md) |
| 153 | 2026-12-23 08:07 | **Điều chỉnh UI:** Chi tiêu — sắp lại 7 trường chi tiết giao dịch theo số thứ tự trong ảnh, bỏ cột `Mã giao dịch`, tất cả trên một hàng | [01](2026-12-23_01_chi-tiet-chi-tieu-mot-hang.md) |
| 154 | 2026-12-23 08:23 | **Điều chỉnh UI:** Chi tiêu — đổi cách hiển thị chi tiết giao dịch giống `Chi tiết sổ tiết kiệm` (nhãn trên, ô giá trị bo viền, nút đóng ×) | [02](2026-12-23_02_chi-tiet-chi-tieu-giong-so-tiet-kiem.md) |
| 155 | 2026-12-23 09:04 | **Điều chỉnh UI:** Chi tiêu — thêm lọc `Nhóm chi`, `Nguồn tiền` trước `Danh mục`; sắp xếp lại thứ tự cột theo ảnh | [03](2026-12-23_03_them-loc-nhom-va-nguon-tien-sap-xep-cot.md) |
| 156 | 2026-12-23 09:12 | **Điều chỉnh UI:** Chi tiêu — đưa lọc `Danh mục` trước `Nguồn tiền`; bỏ `Chuyển đầu tư` khỏi dropdown danh mục lọc | [04](2026-12-23_04_doi-thu-tu-loc-va-bo-chuyen-dau-tu.md) |
| 157 | 2026-12-23 09:22 | **Điều chỉnh UI:** Chi tiêu — bỏ `Đầu tư`, `Thu nhập` khỏi lọc nhóm chi; đổi `Phân nhóm` → `Nhóm chi` ở form thêm mới; tiêu đề in hoa; phụ đề theo tháng đang tra tìm | [05](2026-12-23_05_loc-nhom-nhan-nhom-va-phu-de-theo-thang.md) |
| 158 | 2026-12-23 09:29 | **Điều chỉnh UI:** Chi tiêu — bỏ mục `Tiền rút từ đầu tư` khỏi dropdown lọc Nguồn tiền | [06](2026-12-23_06_bo-tien-rut-tu-dau-tu-khoi-loc-nguon-tien.md) |
| 159 | 2026-12-23 09:44 | Kiểm tra Chi tiêu có khống chế số tiền rút vượt tiền mặt hiện có khi thêm mới hay không (kết quả: không khống chế) | [07](2026-12-23_07_kiem-tra-khong-che-rut-tien.md) |
| 160 | 2026-12-23 09:56 | Chặn lưu `Rút tiền về Nguồn tiền` vượt tiền mặt hiện có và đồng bộ sang Nguồn tiền | [08](2026-12-23_08_chan-rut-vuot-tien-mat-va-dong-bo-nguon-tien.md) |
| 161 | 2026-12-23 10:04 | Khởi động lại server để nạp mã đồng bộ `Rút tiền về Nguồn tiền` sang Nguồn tiền | [09](2026-12-23_09_kiem-tra-dong-bo-rut-tien-sang-nguon-tien.md) |
| 162 | 2026-12-23 10:27 | **Điều chỉnh UI:** Nguồn tiền — đổi `Nạp vốn mới` thành `Nạp tiền`, thêm nguồn gốc `Từ chi tiêu`, đổi tiêu đề cột thành `NGUỒN GỐC TIỀN` | [10](2026-12-23_10_dieu-chinh-nhan-va-nguon-goc-tien.md) |
| 163 | 2026-12-23 10:44 | **Điều chỉnh UI:** Nguồn tiền — bỏ cột Phân loại, chuyển Hành động vào vị trí Phân loại và tô màu theo loại dòng tiền | [11](2026-12-23_11_bo-cot-phan-loai-chuyen-hanh-dong.md) |
| 164 | 2026-12-23 10:47 | **Điều chỉnh UI:** Nguồn tiền — đổi nhãn `Rút ra` thành `Rút tiền` | [12](2026-12-23_12_doi-rut-ra-thanh-rut-tien.md) |
| 165 | 2026-12-23 10:53 | **Điều chỉnh UI:** Nguồn tiền — đổi nguồn gốc `Từ chi tiêu` thành `Từ Quản Lý Chi Tiêu`, bỏ phụ đề "Từ Quản lý chi tiêu", hiển thị nguồn gốc dòng đồng bộ là `Quản Lý Chi Tiêu` | [13](2026-12-23_13_doi-nguon-goc-tu-quan-ly-chi-tieu.md) |
| 166 | 2026-12-23 10:57 | **Điều chỉnh UI:** Nguồn tiền — thêm ghi chú `Đồng bộ từ chi tiêu` dưới Hành động và bộ lọc Nguồn gốc tiền sau Hành động | [14](2026-12-23_14_ghi-chu-dong-bo-va-loc-nguon-goc.md) |
| 167 | 2026-12-23 11:01 | **Điều chỉnh UI:** Nguồn tiền — bỏ lựa chọn trùng `Quản Lý Chi Tiêu`, đổi hiển thị thành `Từ Quản Lý Chi Tiêu` | [15](2026-12-23_15_bo-lua-chon-trung-nguon-goc.md) |
| 168 | 2026-12-23 11:03 | **Điều chỉnh UI:** Nguồn tiền — bỏ 2 icon Sửa/Xóa với các dòng dữ liệu đồng bộ từ nơi khác | [16](2026-12-23_16_bo-sua-xoa-dong-dong-bo.md) |
| 169 | 2026-12-23 11:07 | **Điều chỉnh UI:** Nguồn tiền — giữ vị trí icon mũi tên xổ xuống thẳng hàng với các dòng khác | [17](2026-12-23_17_can-vi-tri-icon-mui-ten-dong-dong-bo.md) |
| 170 | 2026-12-23 11:15 | **Điều chỉnh UI:** Chi tiêu — cùng ngày sắp dòng thêm sau lên trên theo `created_at` giảm dần | [18](2026-12-23_18_sap-xep-dong-cung-ngay-them-sau-len-tren.md) |
| 171 | 2026-12-23 11:27 | **Sửa lỗi:** Kiểm tra nguyên nhân số dư Nguồn tiền bị âm; chặn rút vượt số đã nạp khi thêm/sửa từ Sổ đầu tư | [19](2026-12-23_19_kiem-tra-so-du-nguon-tien-am.md) |
| 172 | 2026-12-23 11:29 | **Sửa dữ liệu:** Xóa dòng Rút tiền 500.000 ₫ vượt số đã nạp — Nguồn tiền còn lại 100.000 ₫ | [20](2026-12-23_20_xu-ly-du-lieu-so-du-nguon-tien-am.md) |
| 173 | 2026-12-23 11:43 | **Sửa lỗi:** Chặn mọi đường làm Nguồn tiền âm (giảm/xóa khoản Rút tiền về Nguồn tiền ở Chi tiêu, giảm Nạp tiền, sửa/xóa dòng đồng bộ); khôi phục dữ liệu về số dư 0 ₫ | [21](2026-12-23_21_chan-moi-duong-lam-am-nguon-tien.md) |

> Các mục 1–7 được ghi bổ sung vào ngày 2026-12-10; giờ là thời điểm ước lượng theo
> thời gian tạo/sửa tệp và log máy chủ, vì lúc đó chưa bật ghi nhận.
