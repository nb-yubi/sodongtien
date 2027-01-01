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
| 174 | 2026-12-23 20:20 | **Sửa lỗi:** Quản lý chi tiêu không tải được dữ liệu do selector KPI tiền mặt trong JS trỏ sai id (`#kpi-total-spent` thay vì `#kpi-cash-spent`) | [22](2026-12-23_22_sua-loi-null-kpi-chi-tieu-tien-mat.md) |
| 175 | 2026-12-23 20:32 | **Điều chỉnh UI + dữ liệu:** Chi tiêu — đổi nhóm chi `Thu nhập` thành `Nạp tiền`; bộ lọc nhóm chi có điều kiện `Nạp tiền` | [23](2026-12-23_23_doi-nhom-nap-tien-va-loc-nhom-chi.md) |
| 176 | 2026-12-23 21:03 | **Điều chỉnh UI:** Chi tiêu — đổi vị trí thẻ KPI 2 và 3, nền thẻ 2 giống thẻ 1, tiêu đề các thẻ 3-4-5 màu đỏ | [24](2026-12-23_24_sap-xep-kpi-va-mau-tieu-de.md) |
| 177 | 2026-12-23 21:22 | **Điều chỉnh UI:** Chi tiêu — thêm mới khoản chi, chọn danh mục không tự động chọn/đổi nhóm chi | [25](2026-12-23_25_them-moi-khong-tu-dong-chon-nhom-chi.md) |
| 178 | 2026-12-23 21:30 | **Điều chỉnh UI:** Chi tiêu — hiển thị chức năng Sáng/Tối khi xem nhúng trong Sổ đầu tư; đồng bộ giao diện cha ↔ iframe | [26](2026-12-23_26_them-sang-toi-khi-nhung-chi-tieu.md) |
| 179 | 2026-12-23 21:32 | **Điều chỉnh UI:** Nguồn tiền — bỏ nút `Về sổ giao dịch` ở đầu trang | [27](2026-12-23_27_xoa-nut-ve-so-giao-dich-o-nguon-tien.md) |
| 180 | 2026-12-23 21:35 | **Tài liệu:** Tạo đặc tả menu Chi tiêu trong `specs/spec-menu-chi-tieu.md` | [28](2026-12-23_28_tao-spec-menu-chi-tieu.md) |
| 181 | 2026-12-23 21:48 | **Tài liệu:** Tạo bảng quan hệ menu — tệp — bảng dữ liệu cho Cổ phiếu, Tiết kiệm, Nguồn tiền, Chi tiêu tại `docs/quanhe__menu_table_file.md` | [29](2026-12-23_29_tao-quan-he-menu-table-file.md) |
| 182 | 2026-12-23 22:03 | **Refactor mã nguồn:** Tách nghiệp vụ kênh đầu tư Cổ phiếu từ `sodautu.py` sang `kdt_cophieu.py`, giữ nguyên route và giao diện | [30](2026-12-23_30_tach-kdt-cophieu-khoi-sodautu.md) |
| 183 | 2026-12-23 22:08 | **Refactor mã nguồn:** Tách nghiệp vụ kênh đầu tư Tiết kiệm từ `sodautu.py` sang `kdt_tietkiem.py`, giữ nguyên route và giao diện | [31](2026-12-23_31_tach-kdt-tietkiem-khoi-sodautu.md) |
| 184 | 2026-12-23 22:18 | **Refactor mã nguồn:** Chuyển nốt route bảng giá, báo cáo lỗ lãi và đồng bộ Rút tiền Cổ phiếu từ `sodautu.py` sang `kdt_cophieu.py`, giữ nguyên URL/endpoint và giao diện | [32](2026-12-23_32_chuyen-kenh-co-phieu-sang-kdt-cophieu.md) |
| 185 | 2026-12-23 22:25 | **Refactor mã nguồn:** Chuyển nốt route cập nhật lãi thực lãnh và logic dò cột mở rộng Tiết kiệm từ `sodautu.py` sang `kdt_tietkiem.py`, giữ nguyên URL/endpoint và giao diện | [33](2026-12-23_33_chuyen-kenh-tiet-kiem-sang-kdt-tietkiem.md) |
| 186 | 2026-12-23 22:27 | **Rà soát mã nguồn:** Xác nhận `sodautu.py` chỉ còn liên quan các kênh Cổ phiếu/Tiết kiệm ở vai trò route/CRUD dùng chung và điều phối sang `kdt_cophieu.py`/`kdt_tietkiem.py` | [34](2026-12-23_34_kiem-tra-sodautu-con-lien-quan-kenh-cp-tk.md) |
| 187 | 2026-12-23 22:29 | **Hỏi đáp:** Không có công cụ gửi email tích hợp sẵn; có thể bổ sung qua SMTP/API trong mã nguồn hoặc automation | [35](2026-12-23_35_hoi-ve-chuc-nang-gui-email.md) |

> Các mục 1–7 được ghi bổ sung vào ngày 2026-12-10; giờ là thời điểm ước lượng theo
> thời gian tạo/sửa tệp và log máy chủ, vì lúc đó chưa bật ghi nhận.
| 188 | 2026-12-24 08:47 | **Hỏi đáp:** Giải thích chênh lệch giữa thẻ Lãi/Lỗ chưa chốt (gồm phí mua) và dòng Tổng chênh lệch của bảng (chưa trừ phí mua) | [01](2026-12-24_01_giai-thich-lech-lai-lo-chua-chot.md) |
| 189 | 2026-12-24 08:52 | **Sửa lỗi:** Trừ phí giao dịch vào cột Chênh lệch / Tổng chênh lệch cổ phiếu và dòng Tổng để khớp thẻ Lãi/Lỗ chưa chốt | [02](2026-12-24_02_tru-phi-vao-tong-chenh-lech-co-phieu.md) |
| 190 | 2026-12-24 11:08 | **Điều chỉnh UI:** Bảng Cổ phiếu đổi thứ tự cột như ảnh, đổi cột 2 thành Mã CP, thêm Trạng thái/Khối lượng/Giá/Phí và xóa cột Lãi / Kỳ vọng | [03](2026-12-24_03_sap-xep-cot-bang-co-phieu.md) |
| 191 | 2026-12-24 11:13 | **Điều chỉnh UI:** Bảng Cổ phiếu thêm cột Hành động có màu nền, bỏ Trạng thái và chữ · Mua/Bán ở Mã CP, chia đều bề rộng các cột | [04](2026-12-24_04_them-cot-hanh-dong-bo-trang-thai.md) |
| 192 | 2026-12-24 11:41 | **Điều chỉnh UI:** Bổ sung Phí: 0,15% ở dòng gợi ý dưới bảng Cổ phiếu; xóa dòng nguồn giá dưới ô Giá hiện tại | [05](2026-12-24_05_bo-sung-phi-o-dong-goi-y-xoa-nguon-gia-duoi-o-gia.md) |
| 193 | 2026-12-24 13:06 | **Điều chỉnh UI:** Sắp xếp lại cột bảng Cổ phiếu: đưa Phí lên trước Giá (Khối lượng → Phí → Giá) theo thứ tự ảnh | [06](2026-12-24_06_sap-xep-lai-cot-phi-truoc-gia.md) |
| 194 | 2026-12-24 13:33 | **Điều chỉnh UI:** Xóa dòng % phí dưới tiền phí ở cột Phí bảng Cổ phiếu | [07](2026-12-24_07_xoa-phan-tram-phi-duoi-cot-phi.md) |
| 195 | 2026-12-24 13:46 | **Điều chỉnh UI:** Thêm ghi chú công thức Chênh lệch, % chênh lệch, Tổng chênh lệch vào dòng gợi ý dưới bảng Cổ phiếu | [08](2026-12-24_08_ghi-chu-cong-thuc-chenh-lech-duoi-bang.md) |
| 196 | 2026-12-24 13:51 | **Điều chỉnh UI:** Sắp ghi chú công thức dưới bảng Cổ phiếu thành một hàng ngang, cách nhau bằng  ·  | [09](2026-12-24_09_sap-ghi-chu-cong-thuc-hang-ngang.md) |
| 197 | 2026-12-24 14:00 | **Sửa lỗi giao diện:** Chuyển focus menu sang đúng mục Báo cáo Cổ phiếu/Dòng tiền khi mở báo cáo tại chỗ, bỏ highlight menu Chi tiêu cũ | [10](2026-12-24_10_sua-focus-menu-khi-mo-bao-cao.md) |
| 198 | 2026-12-24 14:49 | **Sửa lỗi tính toán:** Trừ phí giao dịch vào cột Tổng chênh lệch (từng mã và dòng tổng) của Báo cáo lời lỗ cổ phiếu để khớp Sổ Đầu Tư | [11](2026-12-24_11_bao-cao-tru-phi-khoi-chenh-lech.md) |
| 199 | 2026-12-24 15:01 | **Điều chỉnh UI:** Xóa mục menu Tiền mặt khỏi nhóm Thu chi ở thanh điều hướng Sổ Đầu Tư | [12](2026-12-24_12_xoa-menu-tien-mat-khoi-so-dau-tu.md) |
| 200 | 2026-12-24 15:03 | **Điều chỉnh UI:** Tách ghi chú dưới bảng Cổ phiếu thành 2 dòng: nguồn giá + phí và tóm tắt công thức | [13](2026-12-24_13_tach-ghi-chu-cong-thuc-hai-dong.md) |
| 201 | 2026-12-24 19:26 | **Điều chỉnh UI:** Báo cáo lời lỗ CP — thêm `%` chênh lệch giá hiện tại so với giá vốn TB dưới cột Giá hiện tại (dương xanh lá, âm đỏ) | [14](2026-12-24_14_them-phan-tram-chenh-gia-hien-tai-so-gia-von-tb.md) |
| 202 | 2026-12-24 19:36 | **Hỏi đáp:** Giải thích `Phí: 0,25% / 0,15%` cuối bảng Cổ phiếu là tỷ lệ Phí & thuế của lệnh Bán/Mua đang hiển thị (không tách riêng phí mua – thuế bán) | [15](2026-12-24_15_hoi-ve-phi-025-015-trong-dong-goi-y.md) |
| 203 | 2026-12-24 19:37 | **Điều chỉnh UI:** Dòng gợi ý bảng Cổ phiếu đổi thành `Phí mua 0,15% · Phí & thuế bán 0,25%` (tách nhãn theo lệnh Mua/Bán) | [16](2026-12-24_16_doi-nhan-phi-mua-va-phi-thue-ban-dong-goi-y.md) |
| 204 | 2026-12-24 19:41 | **Điều chỉnh UI:** Báo cáo lời lỗ CP — chuyển cột `Tổng chênh lệch` lên trước cột `Giá hiện tại` (kèm cập nhật `tfoot` và bề rộng cột) | [17](2026-12-24_17_doi-vi-tri-cot-tong-chenh-lech-truoc-gia-hien-tai.md) |
| 205 | 2026-12-24 19:42 | **Điều chỉnh UI:** Hoàn lại vị trí cột `Tổng chênh lệch` về sau cột `Giá hiện tại` (thứ tự gốc) | [18](2026-12-24_18_hoan-lai-vi-tri-cot-tong-chenh-lech-sau-gia-hien-tai.md) |
| 206 | 2026-12-24 19:45 | **Điều chỉnh UI:** Sắp xếp cột bảng Báo cáo lời lỗ CP theo số thứ tự trong ảnh — `Tổng chênh lệch` đứng ngay sau `Giá hiện tại`, trước `Giá bán / MT` | [19](2026-12-24_19_sap-xep-cot-tong-chenh-lech-ngay-sau-gia-hien-tai.md) |
| 207 | 2026-12-24 19:52 | **Điều chỉnh UI:** Báo cáo lời lỗ CP — bỏ dòng phụ `% · …/CP` dưới cột `Tổng chênh lệch`; cột `Giá bán / MT` hiển thị giá bán bình quân ngay khi đã có lệnh Bán (kể cả bán một phần) | [20](2026-12-24_20_xoa-dong-phu-tong-chenh-lech-va-hien-thi-gia-ban.md) |
| 208 | 2026-12-24 19:58 | **Điều chỉnh UI:** Phục hồi dòng phụ chênh lệch mỗi CP (`… ₫/CP`) dưới cột `Tổng chênh lệch` (giữ bỏ phần `%`) | [21](2026-12-24_21_phuc-hoi-dong-chenh-lech-moi-co-phieu.md) |
| 209 | 2026-12-24 20:52 | **Điều chỉnh UI:** Đổi tên cột `Tổng chênh lệch` thành `Tổng chênh lệch (MUA)` ở bảng Báo cáo lời lỗ cổ phiếu | [22](2026-12-24_22_doi-ten-cot-tong-chenh-lech-thanh-tong-chenh-lech-mua.md) |
| 210 | 2026-12-24 20:56 | **Điều chỉnh UI:** Thêm cột `Tổng chênh lệch (BÁN)` sau cột `Giá bán / MT` (tính chênh lệch giá bán bình quân so với giá vốn TB, trừ phí lệnh Bán, kèm `/CP` và tổng ở `tfoot`) | [23](2026-12-24_23_them-cot-tong-chenh-lech-ban.md) |
| 211 | 2026-12-24 21:03 | **Điều chỉnh UI:** Đổi tiêu đề hai cột thành `TỔNG C.LỆCH (MUA)` và `TỔNG C.LỆCH (BÁN)` | [24](2026-12-24_24_doi-ten-tieu-de-cot-tong-c-lech-mua-ban.md) |
| 212 | 2026-12-24 21:07 | **Điều chỉnh UI:** Tiêu đề cột 6 đổi thành `TỔNG C.LỆCH` và đưa chữ `(MUA)` xuống dòng dưới | [25](2026-12-24_25_dua-chu-mua-xuong-dong-tieu-de-tong-c-lech.md) |
| 213 | 2026-12-24 21:09 | **Điều chỉnh UI:** Tiêu đề cột 8 đổi thành `TỔNG C.LỆCH` và đưa chữ `(BÁN)` xuống dòng dưới | [26](2026-12-24_26_dua-chu-ban-xuong-dong-tieu-de-tong-c-lech.md) |
| 214 | 2026-12-24 21:13 | **Điều chỉnh UI:** Thu gọn 11 cột bảng Báo cáo lời lỗ CP dùng bề rộng `%`, `min-width` 940px, đệm ngang 6px để hiển thị đủ cột trên một trang | [27](2026-12-24_27_thu-gon-cac-cot-bang-bao-cao-mot-trang.md) |
| 215 | 2026-12-24 21:22 | **Điều chỉnh UI:** Đổi 4 thẻ thống kê báo cáo lời lỗ CP thành 6 thẻ KPI giống kênh Cổ phiếu (Tổng vốn đầu tư, Giá trị thị trường, Lãi/Lỗ chưa chốt, Lãi/Lỗ đã chốt, Tổng lãi/lỗ, Tiền mặt) | [28](2026-12-24_28_doi-thong-ke-bao-cao-cp-giong-kenh-co-phieu.md) |
| 216 | 2026-12-24 21:30 | **Kiểm tra:** Đối chiếu biểu đồ Lời/Lỗ và Chỉ số hiệu suất với DB — ảnh đúng với code hiện tại nhưng mọi mã `0 ₫` vì cả 8 lệnh thiếu `ref_price`; đã tính số liệu thực tế theo giá hiện tại/tiền bán và đề xuất hướng sửa | [29](2026-12-24_29_kiem-tra-bieu-do-chi-so-hieu-suat-bao-cao-cp.md) |
| 217 | 2026-12-24 21:36 | **Sửa lỗi:** Công thức lời/lỗ báo cáo CP — thiếu `ref_price` thì tính theo giá hiện tại (phần đang giữ) và dòng tiền thực (phần đã bán); KPI dùng `holdingCost`/`holdingQty`; thẻ hiệu suất chỉ chọn mã có lãi/lỗ, còn lại `—` | [30](2026-12-24_30_sua-cong-thuc-lai-lo-bieu-do-bao-cao-cp.md) |
| 218 | 2026-12-24 21:39 | **Kiểm tra:** Chênh lệch KPI kênh Cổ phiếu (`—`) và Báo cáo (`+2.202.760 ₫`, `−5.615.353 ₫`) do `ledger.js` vẫn yêu cầu `ref_price` khi bán, còn báo cáo đã có phương án dự phòng dòng tiền thực | [31](2026-12-24_31_kiem-tra-chenh-lech-thong-ke-kenh-co-phieu-va-bao-cao.md) |
| 219 | 2026-12-24 21:41 | **Sửa lỗi:** Đồng bộ `thongKeCoPhieu()` kênh Cổ phiếu (`ledger.js`) dùng phương án dự phòng dòng tiền thực khi thiếu `ref_price`, cộng tiền cổ tức/nhận lãi — KPI trùng báo cáo: `+2.202.760 ₫` / `−5.615.353 ₫` | [32](2026-12-24_32_dong-bo-thong-ke-kenh-co-phieu-voi-bao-cao.md) |
| 220 | 2026-12-24 21:48 | **Kiểm tra:** Giao dịch "Tiền cho người bồi thường mặt bằng" đã lưu trong `expense_transactions` — 2 dòng ngày 15/07 và 16/07/2026, mỗi dòng 5.000.000 ₫, nhóm Cố Định / 39 đường số 3; không hiện ở tháng 2026/12 vì lọc tháng | [33](2026-12-24_33_kiem-tra-giao-dich-tien-boi-thuong-mat-bang-co-luu-khong.md) |
| 221 | 2026-12-25 08:42 | **Điều chỉnh UI:** Báo cáo lời lỗ CP — chuyển dòng phụ chênh lệch mỗi CP (`… ₫/CP`) từ cột `TỔNG C.LỆCH (MUA)` sang dưới cột `Giá hiện tại` (sau dòng `%`) | [01](2026-12-25_01_chuyen-dong-cp-sang-cot-gia-hien-tai.md) |
| 222 | 2026-12-25 08:44 | **Điều chỉnh UI:** Thêm cột `TỔNG TIỀN MUA` (`buyCost`) ngay sau cột `Giá hiện tại` ở bảng Báo cáo lời lỗ CP; bảng còn 12 cột, `min-width` 1000px, cập nhật `tfoot` và dòng chi tiết | [02](2026-12-25_02_them-cot-tong-tien-mua.md) |
| 223 | 2026-12-25 08:58 | **Điều chỉnh UI:** Thêm cột `TỔNG TIỀN BÁN` (`sellCost`) ngay sau cột `Giá bán / MT` ở bảng Báo cáo lời lỗ CP; bảng còn 13 cột, `min-width` 1080px, cập nhật `tfoot` và dòng chi tiết | [03](2026-12-25_03_them-cot-tong-tien-ban.md) |
| 224 | 2026-12-25 09:05 | **Hỏi đáp:** Giải thích `TỔNG TIỀN MUA` của TCB = 4.374.552 ₫ là `300 × 14.560 + phí mua 0,15% (6.552 ₫)` (lấy từ `total_amount` lệnh Mua) | [04](2026-12-25_04_giai-thich-cong-thuc-tong-tien-mua-tcb.md) |
| 225 | 2026-12-25 09:10 | **Hỏi đáp:** Giải thích `PHÍ & THUẾ` của TCB = 29.052 ₫ là tổng phí mua `6.552 ₫` + phí & thuế bán `22.500 ₫`; cột này chỉ để theo dõi, tiền mua/bán đã tính phí tương ứng | [05](2026-12-25_05_giai-thich-cot-phi-thue-tcb.md) |
| 226 | 2026-12-25 09:15 | **Điều chỉnh UI:** Thêm dòng phụ `Phí … ₫` dưới cột `Giá vốn TB` và `Phí + Thuế … ₫` dưới cột `Giá bán / MT` ở bảng Báo cáo lời lỗ CP; giữ nguyên cột `PHÍ & THUẾ` | [06](2026-12-25_06_them-dong-phu-phi-mua-va-phi-thue-ban.md) |
| 227 | 2026-12-25 09:30 | **Điều chỉnh UI:** Bỏ dòng phụ phí trong ô dữ liệu; tiêu đề cột thành `Giá vốn TB (Phí)` và `Giá bán TB (Phí + Thuế)` (đổi `Giá bán / MT` → `Giá bán TB`) | [07](2026-12-25_07_bo-dong-phu-phi-doi-tieu-de-gia-ban-tb.md) |
| 228 | 2026-12-25 09:45 | **Điều chỉnh UI:** Thêm lại dòng phụ `Phí … ₫` dưới cột `Giá vốn TB` và `Phí + Thuế … ₫` dưới cột `Giá bán TB` (giữ nguyên nhãn ở tiêu đề cột) | [08](2026-12-25_08_them-lai-dong-phu-phi-va-phi-thue.md) |
| 229 | 2026-12-25 09:55 | **Điều chỉnh UI:** Bỏ chữ `Phí` và `Phí + Thuế` cạnh dòng phụ số tiền trong ô dữ liệu; dòng phụ chỉ còn `6.552 ₫` / `22.500 ₫` | [09](2026-12-25_09_bo-chu-phi-can-dong-phu.md) |
| 230 | 2026-12-25 10:10 | **Điều chỉnh UI:** Dòng phụ phí dưới `Giá vốn TB` và `Phí + Thuế` dưới `Giá bán TB` tính trên mỗi cổ phiếu (`buyFees/buyQty`, `sellFees/sellQty`) dạng `… ₫/CP` | [10](2026-12-25_10_tinh-phi-tren-mot-co-phieu.md) |
| 231 | 2026-12-25 10:30 | **Điều chỉnh UI:** Ô `Giá hiện tại` đổi thứ tự dòng phụ thành Giá → `/CP` → `%` | [11](2026-12-25_11_doi-thu-tu-dong-phu-gia-hien-tai.md) |
| 232 | 2026-12-25 10:35 | **Hỏi đáp:** Giải thích `%` dưới `Giá hiện tại` = `(giá hiện tại − giá vốn TB) / giá vốn TB × 100` (giá vốn TB chưa gồm phí mua); HCM `(22.100 − 19.440) / 19.440 = +13,7%` | [12](2026-12-25_12_giai-thich-phan-tram-gia-hien-tai.md) |
| 233 | 2026-12-25 10:40 | **Hỏi đáp:** `TỔNG TIỀN MUA` **có bao gồm phí mua** (`buyCost` = tổng `total_amount` lệnh Mua = `quantity × unit_price + fee`) | [13](2026-12-25_13_tong-tien-mua-co-gom-phi-khong.md) |
| 234 | 2026-12-25 10:45 | **Hỏi đáp:** `TỔNG TIỀN BÁN` **đã trừ phí + thuế bán** (`sellCost` = tổng `total_amount` lệnh Bán = `quantity × unit_price − fee`) | [14](2026-12-25_14_tong-tien-ban-co-tru-phi-thue-khong.md) |
| 235 | 2026-12-25 10:50 | **Điều chỉnh UI:** Đổi tiêu đề thành `TỔNG TIỀN MUA (GỒM PHÍ)` và `TỔNG TIỀN BÁN (TRỪ PHÍ+THUẾ)`, phần trong ngoặc xuống dòng | [15](2026-12-25_15_doi-tieu-de-tong-tien-mua-ban-kem-chu-thich.md) |
| 236 | 2026-12-25 10:55 | **Kiểm tra:** Có thể lấy giá cao nhất 6 tháng qua bằng API VNDirect (`stock_prices`, trường `high`); thử TCB = 35.200 ₫ ngày 2026-08-27 | [16](2026-12-25_16_kiem-tra-gia-cao-nhat-6-thang.md) |
| 237 | 2026-12-25 11:00 | **Điều chỉnh UI:** Bỏ dòng phụ phí (`… ₫/CP`) dưới `Giá vốn TB` và `Giá bán TB`; phí từng lệnh đã hiển thị ở dòng chi tiết mở rộng | [17](2026-12-25_17_bo-dong-phu-phi-doi-xuong-dong-chi-tiet.md) |
| 238 | 2026-12-25 11:15 | **Điều chỉnh UI:** Bỏ nhãn `(Phí)` / `(Phí + Thuế)` trên tiêu đề cột; dòng chi tiết mở rộng thêm phí mỗi CP `(… ₫/CP)` sau phí từng lệnh | [18](2026-12-25_18_bo-nhan-phi-tieu-de-them-phi-cp-vao-chi-tiet.md) |
| 239 | 2026-12-25 11:30 | **Điều chỉnh UI:** Bỏ `(GỒM PHÍ)` / `(TRỪ PHÍ+THUẾ)` trên tiêu đề; thêm ghi chú cuối bảng bên phải: `TỔNG TIỀN MUA: đã GỒM PHÍ · TỔNG TIỀN BÁN: đã TRỪ PHÍ VÀ THUẾ` | [19](2026-12-25_19_bo-chu-thich-tieu-de-them-ghi-chu-cuoi-bang.md) |
| 240 | 2026-12-25 11:45 | **Điều chỉnh UI:** Bỏ cột `Phí & Thuế` khỏi bảng Báo cáo lời lỗ CP; bảng còn 12 cột, cập nhật bề rộng cột, `tfoot`, dòng chi tiết và `min-width: 1020px` | [20](2026-12-25_20_bo-cot-phi-va-thue.md) |
| 241 | 2026-12-25 12:00 | **Điều chỉnh logic:** Tách giao dịch mã CP thành từng đợt — bán hết (khối lượng về 0) rồi mua lại thì mở đợt mới, tính lại giá vốn TB / chênh lệch / lời lỗ riêng; mỗi đợt 1 dòng, chú thích `Đợt N` khi mã có nhiều đợt | [21](2026-12-25_21_tach-dot-mua-ban-theo-tung-dot.md) |
| 242 | 2026-12-25 12:10 | **Điều chỉnh UI / logic sắp xếp:** Mặc định bảng Báo cáo lời lỗ CP sắp theo `recent-desc` (dữ liệu cập nhật mới nhất lên trên, cùng mã thì đợt mới hơn lên trên); thêm lựa chọn `Mới cập nhật nhất` vào select sắp xếp | [22](2026-12-25_22_sap-xep-theo-dot-va-thoi-gian-cap-nhat-moi-nhat.md) |
| 243 | 2026-12-25 13:50 | **UI mới:** Menu **Bảng giá** trong nhóm Báo cáo (sau `Cổ phiếu`) — source riêng `bc_banggia.py`; 2 tầng tìm kiếm mã + thao tác thêm/xóa/làm mới; bảng cao nhất 6→1 tháng, giá TB 6 tháng, giá hiện tại (SSI iBoard + VNDirect); sáng/tối; không lưu danh sách | [23](2026-12-25_23_menu-bang-gia.md) |
| 244 | 2026-12-25 13:55 | **Kiểm tra / Sửa lỗi:** `BuildError 'bc_banggia.trang_chu'` khi mở `/sodautu/` do tiến trình server (chạy từ 08:11) chưa nạp blueprint mới thêm lúc 13:43; mã nguồn đúng, cần khởi động lại server | [24](2026-12-25_24_loi-builderror-bc-banggia-do-server-cu.md) |
| 245 | 2026-12-25 14:00 | **Điều chỉnh UI:** Thêm ngày dưới từng giá trị bảng Bảng giá — ngày đạt giá cao nhất 6→1 tháng, khoảng phiên `dd/mm/yy–dd/mm/yy` cho Giá TB 6 tháng, ngày phiên gần nhất cho Giá hiện tại | [25](2026-12-25_25_them-ngay-duoi-gia-tri-bang-gia.md) |
| 246 | 2026-12-25 14:05 | **Tài liệu:** Cập nhật `specs/spec-menu-bang-gia.md` đầy đủ theo triển khai thực tế (vị trí/source, nguồn giá, quy tắc tính, 2 tầng giao diện, ngày dưới từng giá trị, sáng/tối, route/API, không lưu danh sách) | [26](2026-12-25_26_cap-nhat-spec-menu-bang-gia.md) |
| 247 | 2026-12-25 14:10 | **Kiểm tra / Sửa lỗi:** Chỉ cột Giá hiện tại có ngày, các cột khác không có — do server khởi động 13:52:34 trước khi `bc_banggia.py` được sửa 13:55:43 (API cũ thiếu `high_dates`, `avg_from`, `avg_to`); mã đúng, cần khởi động lại server | [27](2026-12-25_27_khong-thay-ngay-duoi-gia-do-server-cu.md) |
| 248 | 2026-12-25 14:15 | **Điều chỉnh UI / logic:** Thêm cột `Giá mua trung bình` sau `Mã CP` trong Bảng giá — tính bình quân giá mua phần cổ phiếu còn nắm giữ từ `investment_transactions` (bán hết thì reset đợt mới); mã không còn nắm giữ/không có lệnh mua hiển thị `-`; cập nhật spec & test | [28](2026-12-25_28_them-cot-gia-mua-trung-binh-bang-gia.md) |
| 249 | 2026-12-25 14:20 | **Điều chỉnh UI:** Tô màu cột `Giá mua trung bình`: cao hơn giá hiện tại → đỏ (`--error`), thấp hơn giá hiện tại → xanh lá (`--success`); hỗ trợ sáng/tối, cập nhật spec | [29](2026-12-25_29_to-mau-gia-mua-trung-binh-theo-gia-hien-tai.md) |
| 250 | 2026-12-26 08:38 | **Sửa lỗi / Dữ liệu:** Đổi kiểm tra đăng nhập từ bảng `login` (`account`/`pass`) sang bảng `users` (`username`/`password_hash`), chỉ cho `status = 'active'`, cập nhật `last_login_at`; cập nhật chữ trên form, `.env.example`, SQL bảo mật và tài liệu quan hệ | [01](2026-12-26_01_doi-dang-nhap-sang-bang-users.md) |
| 251 | 2026-12-26 08:51 | **Điều chỉnh UI:** Xóa menu `Tất cả tài sản` ở Sổ đầu tư (mặc định chọn `Cổ phiếu`, tiêu đề `CỔ PHIẾU`) và xóa menu `Dòng tiền` khỏi nhóm Báo cáo ở các trang; bỏ liên kết `Quản lý dòng tiền →`; giữ nguyên route trang dòng tiền cho menu Nguồn tiền | [02](2026-12-26_02_xoa-menu-dong-tien-va-tat-ca-tai-san.md) |
| 252 | 2026-12-26 09:30 | **UI mới + logic + dữ liệu:** Thêm màn hình **Phân quyền người dùng** (`/phan-quyen/`) 3 tầng thống kê – tra tìm – thao tác (tài khoản, ma trận 6 quyền × 5 menu, nhật ký, xuất CSV); menu và nút thao tác ẩn/hiện theo quyền; kiểm tra quyền ở toàn bộ API; thêm cách ly dữ liệu theo `owner_username` (kèm SQL bổ sung cột, đổi khóa chính ngân sách tháng); khóa đổi mật khẩu lần đầu | [03](2026-12-26_03_phan-quyen-nguoi-dung-va-cach-ly-du-lieu.md) |
| 253 | 2026-12-26 09:50 | **Điều chỉnh UI / menu:** Thêm menu mẹ `DỮ LIỆU HỆ THỐNG` bên dưới `Báo cáo` ở thanh điều hướng 5 trang; đưa màn hình phân quyền thành menu con `PHÂN QUYỀN HỆ THỐNG` (chỉ hiện khi có quyền `user-permissions`); đổi tên menu `user-permissions` trong mã, SQL và Supabase | [04](2026-12-26_04_them-menu-me-du-lieu-he-thong.md) |
| 254 | 2026-12-26 10:05 | **Khống chế dữ liệu:** Khóa chặt mọi truy vấn đọc/ghi/xóa/đồng bộ trên 4 bảng dữ liệu nghiệp vụ theo `owner_username`; tài khoản chỉ thấy dữ liệu do mình tạo, sửa/xóa dữ liệu người khác nhận 404; đã kiểm thử cách ly với tài khoản tạm và dọn sạch dữ liệu test | [05](2026-12-26_05_khong-che-du-lieu-theo-tai-khoan-tao.md) |
| 255 | 2026-12-26 10:20 | **Sửa lỗi điều hướng:** Bỏ tự động mở form `Thêm giao dịch` khi tài khoản chưa có dữ liệu (gây kẹt cảnh báo “đang thao tác”, không chọn được menu khác ở tài khoản mới như `pb.lehue`); tăng cache-busting `ledger.js` | [06](2026-12-26_06_khong-tu-mo-form-them-khi-chua-co-du-lieu.md) |
| 256 | 2026-12-26 10:55 | **UI + logic:** Thêm khối đổi mật khẩu ngay dưới nút Đăng nhập (route công khai `/doi-mat-khau-cong-khai`, giới hạn nhập sai theo IP); xóa trang menu trung gian `templates/index.html`, đăng nhập vào thẳng menu chính; đổi tiêu đề thanh điều hướng Sổ đầu tư thành `Quản Lý Dòng Tiền` | [07](2026-12-26_07_doi-mat-khau-trang-dang-nhap-bo-index.md) |
| 257 | 2026-12-26 11:15 | **Điều chỉnh UI:** Thêm tên đăng nhập và nút `Đăng xuất` (form POST có CSRF) ngay dưới tiêu đề thanh điều hướng trái ở cả 5 trang; bổ sung `csrf_token` toàn cục trong context processor | [08](2026-12-26_08_ten-dang-nhap-va-dang-xuat-thanh-dieu-huong.md) |
| 258 | 2026-12-26 11:35 | **Sửa lỗi:** `POST /logout` luôn xóa phiên (không phụ thuộc CSRF token) để chuyển hẳn về trang đăng nhập; thêm chống cache cho `/login`, `/logout`, `/doi-mat-khau`, `/doi-mat-khau-cong-khai` | [09](2026-12-26_09_sua-loi-dang-xuat-khong-ra-trang-dang-nhap.md) |
| 259 | 2026-12-26 11:55 | **Điều chỉnh UI:** Mục `Bảng giá` mở tại chỗ bằng iframe (`data-report-view="price"`, `?embed=1`) như báo cáo Cổ phiếu để giữ nguyên thanh điều hướng; ẩn nút `Về sổ giao dịch` khi nhúng | [10](2026-12-26_10_giu-menu-khi-mo-bang-gia.md) |
| 260 | 2026-12-26 12:05 | **Điều chỉnh UI:** Mục `PHÂN QUYỀN HỆ THỐNG` mở tại chỗ bằng iframe (`data-report-view="phanquyen"`, `?embed=1`), ẩn thanh trên cùng riêng của trang Phân quyền để giữ nguyên thanh điều hướng; bấm lại mục đang chọn không rời khung | [11](2026-12-26_11_giu-menu-khi-mo-phan-quyen.md) |
| 261 | 2026-12-26 12:35 | **Sửa lỗi UI:** Trang Phân quyền tự thêm `page-embed` khi bị nhúng iframe để ẩn hẳn thanh trên cùng (giống UI Cổ phiếu); `rail-nav.js` tự nhận diện liên kết `/phan-quyen/` trong thanh điều hướng | [12](2026-12-26_12_bo-thanh-tren-phan-quyen-khi-nhung.md) |
| 262 | 2026-12-26 13:10 | **Điều chỉnh UI:** Làm lại màn hình Phân quyền theo bố cục 2 cột (4 thẻ thống kê có icon; trái: danh sách tài khoản + tìm/lọc; phải: chi tiết tài khoản, nhóm quyền, sao chép quyền, ma trận quyền có icon, nút Lưu phân quyền); giữ nguyên API và nhật ký | [13](2026-12-26_13_giao-dien-phan-quyen-hai-cot.md) |
| 263 | 2026-12-26 13:40 | **Điều chỉnh UI:** Bỏ khối `Nhật ký thao tác` khỏi màn hình Phân quyền; chuyển biểu mẫu thêm/sửa tài khoản từ hộp thoại giữa màn hình sang panel nội tuyến `.panel` + `.form-grid` + `.form-actions` giống biểu mẫu Thêm giao dịch của menu Cổ phiếu | [14](2026-12-26_14_bo-nhat-ky-form-tao-tai-khoan-kieu-co-phieu.md) |
| 264 | 2026-12-26 20:45 | **Điều chỉnh UI:** Màn hình Phân quyền còn 2 tầng (giữ 4 thẻ KPI; bỏ cột trái "Tài khoản đăng nhập"), tầng 2 full width gồm bảng tài khoản 8 cột + form thêm 6 cột/dòng (thiếu chỗ tự xuống dòng), mũi tên xổ xuống mở chi tiết chỉ đọc và bút chì sửa inline kiểu menu Cổ phiếu; chi tiết + ma trận quyền chuyển xuống dưới, chặn thao tác khi chưa lưu | [15](2026-12-26_15_giao-dien-phan-quyen-2-tang-bang-tai-khoan-kieu-co-phieu.md) |
| 265 | 2026-12-26 20:59 | **Điều chỉnh UI:** Bỏ khối đầu thẻ chi tiết (avatar, họ tên, `@username`, `Last login`, nút `Ngừng dùng`, nút `Đặt lại mật khẩu`) và modal đặt lại mật khẩu; thêm cột `Mật khẩu mới` (cột 6 hàng 1) vào hàng sửa inline, lưu qua `reset-password` khi có nhập | [16](2026-12-26_16_bo-header-chi-tiet-them-cot-mat-khau.md) |
| 266 | 2026-12-26 21:12 | **Điều chỉnh UI:** Xóa cột `Đăng nhập cuối` khỏi bảng tài khoản (còn 7 cột, `colspan` 7, `min-width` 880px) và trường `Đăng nhập cuối` khỏi hàng chi tiết; bỏ hàm/hạng mục hiển thị thời gian đăng nhập cuối | [17](2026-12-26_17_xoa-cot-dang-nhap-cuoi.md) |
| 267 | 2026-12-26 21:19 | **Sửa lỗi UI:** Thông báo chặn thao tác khi đang sửa/thêm không còn xếp chồng nhiều toast giống nhau (lọc trùng trong `toast()`); ghi rõ tên tài khoản đang sửa (`@username`) và in đậm nghĩa bằng dấu ngoặc kép tên nút cần bấm | [18](2026-12-26_18_sua-thong-bao-chua-luu-khong-lap-toast.md) |
| 268 | 2026-12-26 21:26 | **Điều chỉnh UI:** Bỏ chức năng xổ xuống chi tiết trong bảng tài khoản (cột `Thao tác` chỉ còn bút chì sửa); nhấn sửa mở ngăn kéo bên phải giống `Sửa giao dịch` của menu Chi tiêu (lưới 2 cột, `Lưu thay đổi`/`Hủy bỏ`, đóng bằng ×/nền mờ/Escape), sửa lỗi API lưu sửa không còn bị báo nhầm thành công | [19](2026-12-26_19_bo-xo-xuong-sua-tai-khoan-drawer.md) |
| 269 | 2026-12-26 21:36 | **Điều chỉnh UI / menu:** Đổi tên menu `PHÂN QUYỀN HỆ THỐNG` thành `Phân Quyền Hệ Thống` ở thanh điều hướng 5 trang, tiêu đề trang Phân quyền, nhãn iframe/aria (`rail-nav.js`), tên dự phòng trong `phanquyen.py`, SQL mẫu và bản ghi `system_menus` trên Supabase | [20](2026-12-26_20_doi-ten-menu-phan-quyen-he-thong.md) |
| 270 | 2026-12-26 21:42 | **Điều chỉnh UI:** Đồng bộ kích thước mọi nút chức năng — bỏ ghi đè 34px/chữ 13px của `.btn--ghost` trong `app.css` để nút ghost bằng nút primary (42px), bỏ thu nhỏ `.btn--sm` (30px → 36px) trong `ledger.css`, giới hạn `margin-top: 4px` của nút primary trong `.form`; tăng cache CSS lên `?v=202612262141` | [21](2026-12-26_21_cac-nut-chuc-nang-cung-kich-thuoc.md) |
| 271 | 2026-12-26 22:02 | **Điều chỉnh UI:** Chuyển `Nhóm quyền` lên thanh công cụ bảng tài khoản (giữa `Tất cả trạng thái` và `+ Thêm tài khoản`), chuyển `Sao chép quyền từ...` + `Áp dụng` sang trái hàng đầu ma trận, chuyển nút `Lưu phân quyền` từ chân ma trận lên bên phải cùng hàng; tăng cache `phanquyen.css`/`phanquyen.js` lên `?v=202612262201` | [22](2026-12-26_22_dieu-chinh-vi-tri-nhom-quyen-va-nut.md) |
| 272 | 2026-12-27 19:45 | **Điều chỉnh UI:** Phân quyền — bộ lọc `Nhóm quyền` bỏ nhãn, mặc định `Tất cả nhóm quyền` và lọc bảng; thêm nút `Hủy bỏ` cạnh `Lưu phân quyền` để khôi phục thay đổi chưa lưu; chuyển `+ Thêm tài khoản` từ panel nội tuyến sang ngăn kéo popup dùng chung với sửa tài khoản; tăng cache lên `?v=202612271945` | [01](2026-12-27_01_dieu-chinh-nhom-quyen-huy-bo-va-drawer-them-tai-khoan.md) |
| 273 | 2026-12-27 20:00 | **Điều chỉnh UI:** Báo cáo lời lỗ cổ phiếu — nới cột nhãn biểu đồ `Lời / Lỗ theo từng mã` thành `minmax(62px, max-content)` (mobile `minmax(52px, max-content)`), bỏ `text-overflow: ellipsis` để hiện đủ `TCB (đợt 1)`, `TCB (đợt 2)`; tăng cache `pnl-report.css` lên `?v=202612272000` | [02](2026-12-27_02_hien-thi-day-du-nhan-dot-tren-bieu-do-loi-lo.md) |
| 274 | 2026-12-27 20:02 | **Điều chỉnh UI:** Viết hoa chữ đầu mỗi từ cho tên menu con ở thanh điều hướng (`Cổ Phiếu`, `Tiết Kiệm`, `Chứng Chỉ Quỹ`, `Tự Động Sinh Lời`, `Nguồn Tiền`, `Chi Tiêu`, `Bảng Giá`) giống `Phân Quyền Hệ Thống` trên 5 template; giữ nguyên giá trị `data-*` | [03](2026-12-27_03_viet-hoa-dau-tu-menu-con.md) |
| 275 | 2026-12-27 20:03 | **Điều chỉnh UI:** Canh đều thanh trạng thái biểu đồ `Lời / Lỗ theo từng mã` — cố định cột nhãn bằng biến `--chart-ticker-w` (desktop `100px`, mobile `92px`) cho mọi dòng nên track và cột giá trị thẳng cột, nhãn vẫn hiện đủ; tăng cache `pnl-report.css` lên `?v=202612272003` | [04](2026-12-27_04_can-le-thanh-bieu-do-loi-lo.md) |
| 276 | 2026-12-27 20:12 | **Điều chỉnh UI:** Đổi logo chữ `SĐ` thành biểu tượng sách mở + mũi tên tăng trưởng (include dùng chung `_logo_mark.html`) ở thanh điều hướng, thanh trên cùng, trang đăng nhập/đổi mật khẩu/không có quyền; thêm CSS kích thước SVG, tăng cache `app.css`/`ledger.css` lên `?v=202612272010` | [05](2026-12-27_05_doi-bieu-tuong-so-dau-tu.md) |
| 277 | 2026-12-27 20:17 | **Điều chỉnh UI:** Tiêu đề Sổ Đầu Tư theo đúng kênh đang chọn (`CHỨNG CHỈ QUỸ`, `TỰ ĐỘNG SINH LỜI` thay vì `SỔ TIẾT KIỆM`); màn hình Nguồn tiền đổi tiêu đề thành `NGUỒN TIỀN`, nút `+ Thêm giao dịch` → `+ Thêm nguồn tiền` và tiêu đề biểu mẫu `Thêm nguồn tiền`; tăng cache `ledger.js`/iframe lên `?v=202612272018` | [06](2026-12-27_06_sua-tieu-de-kenh-va-nut-them-nguon-tien.md) |
| 278 | 2026-12-27 20:24 | **Điều chỉnh UI:** Phân Quyền Hệ Thống — thêm tiêu đề đầu trang `PHÂN QUYỀN HỆ THỐNG` và nút chuyển đổi nền Sáng/Tối trong đầu trang (hoạt động cả khi nhúng iframe); bỏ nút `Xuất CSV`, `Tải lại` và sự kiện/xử lý liên quan; chỉnh kích thước icon chuyển đổi nền; tăng cache `phanquyen.css`/`phanquyen.js` lên `?v=202612272023` | [07](2026-12-27_07_sua-dau-trang-phan-quyen-va-bo-nut-thua.md) |
| 279 | 2026-12-27 20:52 | **Điều chỉnh UI:** Đồng bộ kích thước layout các menu theo Phân Quyền Hệ Thống — menu nhúng iframe tràn đầy (`max-width: none`, padding `20px 24px 28px`), trang đứng riêng padding `32px 24px` (≤480px `24px 16px`), bỏ rule padding riêng của Chi tiêu; tăng cache `ledger.css`/`expense.css` lên `?v=202612272047` | [08](2026-12-27_08_dong-bo-kich-thuoc-layout-cac-menu.md) |
| 280 | 2026-12-27 20:55 | **Điều chỉnh UI:** Đồng bộ kích thước layout 4 kênh đầu tư trong Sổ Đầu Tư (`Cổ Phiếu`, `Tiết Kiệm`, `Chứng Chỉ Quỹ`, `Tự Động Sinh Lời`) theo Phân Quyền Hệ Thống — thêm rule `#ledger-main { max-width: none; padding: 20px 24px 28px; }`; tăng cache `ledger.css` lên `?v=202612272055` | [09](2026-12-27_09_dong-bo-layout-4-kenh-dau-tu.md) |
| 281 | 2026-12-27 21:07 | **Điều chỉnh UI:** Cân đều khoảng cách 4 nhóm menu trái (`Kênh đầu tư`, `Thu chi`, `Báo cáo`, `Dữ liệu hệ thống`) — đặt `#rail-categories { gap: 20px; }` và bỏ `margin-bottom` của `.rail__children` để mọi khoảng cách đều `20px` ở mọi trạng thái mở/thu gọn; tăng cache `ledger.css` lên `?v=202612272106` | [10](2026-12-27_10_cach-deu-khoang-cach-nhom-menu-trai.md) |
| 282 | 2026-12-27 21:12 | **Điều chỉnh UI:** Báo cáo lời lỗ cổ phiếu — bỏ nút `Về sổ giao dịch` (và symbol `#i-back` không còn dùng) ở đầu trang; giữ nút chuyển đổi nền Sáng/Tối và các nội dung khác | [11](2026-12-27_11_bo-nut-ve-so-giao-dich-bao-cao-loi-lo.md) |
| 283 | 2026-12-28 07:55 | **Điều chỉnh UI / menu:** Đổi tên 5 menu chức năng trong ma trận Phân quyền cho giống tên menu trên thanh điều hướng — `Kênh đầu tư — Cổ Phiếu, Tiết Kiệm, Chứng Chỉ Quỹ, Tự Động Sinh Lời`, `Báo cáo — Cổ Phiếu, Bảng Giá, Thống Kê Tài Sản`, `Thu chi — Nguồn Tiền`, `Thu chi — Chi Tiêu`, `Dữ Liệu Hệ Thống — Phân Quyền Hệ Thống`; cập nhật `phanquyen.py`, SQL mẫu và bảng `system_menus` trên Supabase | [01](2026-12-28_01_doi-ten-menu-trong-phan-quyen.md) |
| 284 | 2026-12-28 12:05 | **Điều chỉnh UI / phân quyền:** Ma trận Phân quyền tách mỗi menu con thành một mục riêng, tên đặt theo tên menu con (Cổ Phiếu, Tiết Kiệm, Chứng Chỉ Quỹ, Tự Động Sinh Lời, Nguồn Tiền, Chi Tiêu, Cổ Phiếu, Bảng Giá, Thống Kê Tài Sản, Phân Quyền Hệ Thống); tách mã quyền cho từng kênh đầu tư và từng báo cáo, cập nhật route/API/template/JS/SQL và dữ liệu Supabase | [02](2026-12-28_02_tach-menu-con-trong-phan-quyen.md) |
| 285 | 2026-12-28 12:25 | **Kiểm tra / Sửa lỗi / Điều chỉnh UI:** Xác nhận tài khoản `pb.ngocbich` đã đủ 10 quyền trên Supabase nhưng máy chủ chưa khởi động lại nên còn dùng mã quyền cũ; đã khởi động lại `app.py`; đổi tên thanh trên cùng từ `Sổ Đầu Tư` thành `Quản Lý Dòng Tiền` ở `sodautu.html`, `phanquyen.html`, `khong_co_quyen.html` | [03](2026-12-28_03_fix-quyen-va-doi-ten-topbar.md) |
| 286 | 2026-12-28 12:40 | **Điều chỉnh UI:** Báo cáo lời lỗ Cổ phiếu — khối `Chỉ số hiệu suất` thêm 2 dòng bên dưới: `Tổng phí giao dịch` (tổng phí các giao dịch đang lọc) và `Vị thế` (`X đang giữ · Y đã chốt`); tăng cache `pnl-report.js` | [04](2026-12-28_04_them-2-dong-chi-so-hieu-suat.md) |
| 287 | 2026-12-28 13:00 | **Điều chỉnh UI:** Báo cáo lời lỗ Cổ phiếu — biểu đồ `Lời / Lỗ theo từng mã` chia gốc 0 ở giữa (lời sang phải, lỗ sang trái); thêm 2 khối `Cơ cấu tài sản` và `Dòng tiền giao dịch theo tháng`; tăng cache CSS/JS | [05](2026-12-28_05_dieu-chinh-bieu-do-loi-lo-va-them-co-cau-tai-san.md) |
| 288 | 2026-12-28 13:30 | **Điều chỉnh UI:** Báo cáo lời lỗ Cổ phiếu — khối `Cơ cấu tài sản` đổi sang biểu đồ vòng SVG có tổng tài sản rút gọn và số phần ở giữa, danh sách chấm màu + mã + giá trị + % bên phải; tăng cache CSS/JS | [06](2026-12-28_06_dieu-chinh-co-cau-tai-san-thanh-bieu-do-vong.md) |
| 289 | 2026-12-28 13:45 | **Điều chỉnh UI:** Báo cáo lời lỗ Cổ phiếu — gộp 4 khối phân tích thành lưới 2 cột: cột trái `Lời / Lỗ theo từng mã` + `Cơ cấu tài sản`, cột phải `Chỉ số hiệu suất` + `Dòng tiền giao dịch theo tháng`; tăng cache CSS | [07](2026-12-28_07_sap-xep-lai-vi-tri-4-khoi-phan-tich.md) |
| 290 | 2026-12-28 14:05 | **Kiểm tra / Sửa lỗi:** Xác nhận giao diện mới đã được phục vụ đúng bằng trình duyệt headless (2 cột thẳng hàng, CSS mới), khởi động lại `app.py` và kiểm tra lại; hướng dẫn tải lại cứng trang/iframe nếu trình duyệt còn bản cũ | [08](2026-12-28_08_kiem-tra-lai-vi-tri-4-khoi-phan-tich.md) |
| 291 | 2026-12-28 14:20 | **Điều chỉnh UI:** Báo cáo lời lỗ Cổ phiếu — sắp xếp 4 khối phân tích thành lưới 2 cột đều theo đúng số thứ tự: (1) Cơ cấu tài sản, (2) Lời / Lỗ theo từng mã ở hàng trên; (3) Chỉ số hiệu suất, (4) Dòng tiền giao dịch theo tháng ở hàng dưới; tăng cache CSS | [09](2026-12-28_09_sap-xep-4-khoi-theo-so-thu-tu.md) |
| 292 | 2026-12-28 14:55 | **Điều chỉnh UI:** Thống Kê Tài Sản tổng hợp tài sản của 4 kênh đầu tư (Cổ phiếu, Tiết kiệm, Chứng chỉ quỹ, Tự động sinh lời): KPI, cơ cấu tài sản, lời/lỗ theo tài sản, dòng tiền theo tháng, bộ lọc kênh, bảng chi tiết 9 cột; API lọc theo quyền kênh; tăng cache CSS/JS | [10](2026-12-28_10_thong-ke-tai-san-4-kenh-dau-tu.md) |
| 293 | 2026-12-28 15:20 | **Điều chỉnh UI:** Thống Kê Tài Sản — bỏ khối Bộ lọc và khối Bảng thống kê chi tiết theo yêu cầu, trang chỉ còn 6 thẻ KPI và 4 khối phân tích; dọn JS sự kiện/render liên quan; tăng cache CSS/JS lên ?v=202612281520 | [11](2026-12-28_11_bo-bo-loc-va-bang-chi-tiet-thong-ke-tai-san.md) |
| 294 | 2026-12-28 19:50 | **Điều chỉnh UI / logic:** Thống Kê Tài Sản — gộp toàn bộ cổ phiếu thành một tài sản `Cổ phiếu` (không tách theo mã), gộp toàn bộ sổ tiết kiệm thành `Tiền gửi` (không tách theo mã sổ); tiền mặt kênh Cổ phiếu cộng vào `Cổ phiếu`; cập nhật donut, biểu đồ lời/lỗ, chỉ số hiệu suất; tăng cache `thongketaisan.js?v=202612281950` | [12](2026-12-28_12_thong-ke-tai-san-nhom-co-phieu-tien-gui.md) |
| 295 | 2026-12-28 20:12 | **Sửa lỗi:** Quản Lý Chi Tiêu — chặn lưu trùng khi bấm Save/Enter lần nữa (khóa `state.dangLuu`, giữ khóa tới khi drawer đóng, UUID cố định cho lần thêm mới); backend `api_them` trả bản ghi cũ nếu `id` đã tồn tại (`trung: true`); tăng cache `expense.js?v=202612282010` | [13](2026-12-28_13_chong-luu-trung-quan-ly-chi-tieu.md) |
| 296 | 2026-12-28 20:45 | **Điều chỉnh UI:** Bảng Giá Cổ Phiếu — chuyển cột `Giá mua trung bình` từ sau `Mã CP` ra sau `Giá hiện tại` (trước cột `Xóa`); cập nhật lại thứ tự cột/ô và độ rộng cột; tăng cache `bc_banggia.js?v=202612282043` | [14](2026-12-28_14_chuyen-cot-gia-mua-tb-sau-gia-hien-tai.md) |
| 297 | 2026-12-28 20:46 | **Điều chỉnh UI:** Bảng Giá Cổ Phiếu — chuyển cột `Giá mua trung bình` về trước cột `Giá hiện tại` (sau `Giá TB 6 tháng`); cập nhật lại thứ tự cột/ô và độ rộng cột; tăng cache `bc_banggia.js?v=202612282046` | [15](2026-12-28_15_cot-gia-mua-tb-truoc-gia-hien-tai.md) |
| 298 | 2026-12-28 20:57 | **Điều chỉnh UI / logic:** Thống Kê Tài Sản — 2 biểu đồ `Cơ cấu tài sản` và `Lời/Lỗ theo từng tài sản` hiển thị đủ 5 nhóm như Phân bổ vốn (`Cổ phiếu`, `Tiết kiệm`, `Chứng chỉ quỹ`, `Tự động sinh lời`, `Tiền mặt`), kể cả nhóm 0%; nhóm tiết kiệm đổi nhãn `Tiền gửi` → `Tiết kiệm`; Tiền mặt của donut tính theo công thức Phân bổ vốn; màu theo token `--cat-*`; tăng cache CSS/JS `?v=202612282056` | [16](2026-12-28_16_thong-ke-tai-san-du-5-nhom-tai-san-tren-bieu-do.md) |
| 299 | 2026-12-28 21:02 | **Điều chỉnh UI / logic:** Thống Kê Tài Sản — bỏ dòng `Tiền mặt` khỏi biểu đồ `Lời/Lỗ theo từng tài sản` (chỉ còn 4 kênh đầu tư); biểu đồ `Cơ cấu tài sản` vẫn giữ đủ 5 nhóm; tăng cache `thongketaisan.js?v=202612282102` | [17](2026-12-28_17_loi-lo-khong-bao-gom-tien-mat.md) |
| 300 | 2026-12-28 21:10 | **Hỏi đáp:** Giải thích chênh lệch Tiết kiệm giữa Cơ cấu tài sản (378.833.373 ₫) và Tổng vốn đang gửi ở Sổ tiết kiệm (356.000.000 ₫) — số ở Cơ cấu tài sản cộng thêm lãi chưa tất toán 22.833.373 ₫; không sửa mã | [18](2026-12-28_18_giai-thich-chenh-lech-tien-tiet-kiem-co-cau-tai-san.md) |
| 301 | 2026-12-28 21:06 | **Điều chỉnh UI / logic:** Thống Kê Tài Sản — Tiết kiệm chỉ tính tiền gốc đang gửi (356.000.000 ₫) ở Cơ cấu tài sản và Giá trị hiện tại (664.354.250 ₫); lãi tiết kiệm 22.833.373 ₫ tính riêng ở Lời/Lỗ theo từng tài sản và Lãi/Lỗ chưa chốt (+7.587.710 ₫ giữ nguyên); cập nhật chú thích/tooltip; tăng cache `thongketaisan.js?v=202612282106` | [19](2026-12-28_19_tiet-kiem-tinh-goc-lai-tinh-rieng.md) |
| 302 | 2026-12-28 21:16 | **Điều chỉnh UI:** Thống Kê Tài Sản - rê chuột dòng ở Cơ cấu tài sản hiển thị rõ màu nhóm (nền pha màu, vạch trái, chữ màu, chấm phóng to có quầng) và tô sáng cung donut tương ứng, làm mờ các cung khác; thêm `data-cat` cho dòng; tăng cache CSS/JS `?v=202612282116` | [20](2026-12-28_20_hover-dong-co-cau-tai-san-hien-mau-ro.md) |
| 303 | 2027-01-01 09:26 | **Điều chỉnh UI / dữ liệu:** Nguồn tiền - tách mục đích rút `Chi tiêu` thành `Chi tiêu - Tiền Mặt` và `Chi Tiêu - Tài Khoản NH`; đồng bộ cả hai sang Chi tiêu theo đúng nguồn `Ví tiền mặt` / `Tài khoản ngân hàng`; cập nhật danh mục CSDL, KPI tiền mặt, tài liệu và test | [01](2027-01-01_01_tach-muc-dich-rut-chi-tieu.md) |
| 304 | 2027-01-01 09:40 | **Điều chỉnh UI:** Chi tiêu - thêm cột `Số tiền nạp (VNĐ)` (chỉ điền cho bản ghi `Nạp tiền`) và tổng `Số tiền nạp` ở chân bảng theo bộ lọc; bảng 8 cột, tăng cache `expense.css/js` | [02](2027-01-01_02_them-cot-so-tien-nap.md) |
| 305 | 2027-01-01 09:42 | **Điều chỉnh UI:** Chi tiêu - dòng `Nạp tiền` chỉ hiển thị số tiền ở cột `Số tiền nạp`, để trống cột `Số tiền`; tăng cache `expense.js` | [03](2027-01-01_03_bo-so-tien-o-cot-so-tien-dong-nap-tien.md) |
| 306 | 2027-01-01 09:48 | **Điều chỉnh UI:** Chi tiêu - tách cột `Số tiền nạp` thành `Nạp tiền mặt` và `Nạp tiền TKNH`, đổi cột `Số tiền (VNĐ)` thành `Số tiền chi`; chân bảng có 3 tổng theo bộ lọc; bảng 9 cột, tăng cache `expense.css/js` | [04](2027-01-01_04_tach-cot-nap-tien-va-doi-cot-so-tien-chi.md) |
| 307 | 2027-01-01 09:51 | **Điều chỉnh UI:** Chi tiêu - thêm thẻ KPI `TIỀN TKNH ĐÃ NẠP` (tổng nạp nguồn `Tài khoản ngân hàng` trong tháng); hàng KPI còn 7 thẻ, bố cục 7→4→3→2→1 cột; tăng cache `expense.css/js` | [05](2027-01-01_05_them-the-kpi-tien-tknh-da-nap.md) |
| 308 | 2027-01-01 09:53 | **Điều chỉnh UI:** Chi tiêu - gom 7 thẻ KPI về một hàng (giữ 7 cột từ 1024px, thu gọn cỡ chữ giá trị, gap 10px); tăng cache `expense.css` | [06](2027-01-01_06_gom-7-the-kpi-mot-hang.md) |
| 309 | 2027-01-01 09:58 | **Điều chỉnh UI:** Chi tiêu - bỏ icon và dòng chú thích ở 7 thẻ KPI; sắp xếp lại thứ tự: Tiền mặt đã nạp, Chi tiêu tiền mặt, Tiền mặt còn lại, Tiền TKNH đã nạp, Chi tiêu TKNH, Chi tiêu thẻ tín dụng, Tổng chi tiêu; tăng cache `expense.js` | [07](2027-01-01_07_bo-icon-chu-thich-va-sap-xep-the-kpi.md) |
| 310 | 2027-01-01 10:01 | **Điều chỉnh UI:** Chi tiêu - đổi nhãn thẻ KPI `CHI TIÊU TK NGÂN HÀNG` thành `CHI TIÊU TKNH`; cập nhật spec tổng quan (7 thẻ KPI, bảng 9 cột) | [08](2027-01-01_08_doi-nhan-chi-tieu-tknh.md) |
| 311 | 2027-01-01 10:04 | **Điều chỉnh UI:** Chi tiêu - đổi nhãn `CHI TIÊU THẺ TÍN DỤNG` thành `CHI TIÊU THẺ TD`; thêm thẻ KPI `TKNH CÒN LẠI` sau `CHI TIÊU TKNH` (= tiền TKNH đã nạp − chi tiêu TKNH); hàng KPI còn 8 thẻ một hàng; tăng cache `expense.css/js` | [09](2027-01-01_09_them-the-tknh-con-lai-va-doi-nhan-the-td.md) |
| 312 | 2027-01-01 10:05 | **Điều chỉnh UI:** Chi tiêu - đổi nhãn hai thẻ `TIỀN MẶT CÒN LẠI` và `TKNH CÒN LẠI` sang màu xanh lá như số tiền; tăng cache `expense.css` | [10](2027-01-01_10_doi-mau-nhan-hai-the-con-lai.md) |
| 313 | 2027-01-01 10:43 | **Kiểm tra:** Chi tiêu - thẻ `TKNH CÒN LẠI` = −11.300 ₫ do chi TKNH 6.011.300 ₫ vượt nạp TKNH 6.000.000 ₫ (phát sinh từ bản ghi 2026-12-31 `abc` 600.000 ₫); phép tính đúng, chưa sửa code/dữ liệu | [11](2027-01-01_11_kiem-tra-tknh-con-lai-am.md) |
| 314 | 2027-01-01 10:48 | **Chức năng:** Chi tiêu - khống chế không cho chi vượt số dư tiền mặt và TKNH (cả giao diện và máy chủ; khi sửa loại trừ bản ghi); chặn giảm/xóa khoản nạp làm số dư âm thêm; thêm 5 test; tăng cache `expense.js` | [12](2027-01-01_12_khong-che-chi-vuot-so-du-tknh-va-tien-mat.md) |
| 315 | 2027-01-01 11:04 | **Điều chỉnh UI:** Lịch vạn niên - thêm hộp chọn năm cho tất cả lịch flatpickr (Chi tiêu, Nguồn tiền, Sổ đầu tư, Báo cáo lời lỗ CP) bằng `static/date-picker.js` dùng chung; cập nhật tài liệu/spec | [13](2027-01-01_13_chon-nam-trong-lich-van-nien.md) |
| 316 | 2027-01-01 11:37 | **Sửa lỗi:** Chi tiêu - khống chế số dư tiền mặt/TKNH tính theo tháng giao dịch (khớp thẻ KPI tháng thay vì cộng dồn toàn bộ lịch sử); thông báo lỗi nêu rõ tháng; thêm 2 test; tăng cache `expense.js` | [14](2027-01-01_14_kiem-tra-khong-che-so-du-theo-thang.md) |
| 317 | 2027-01-01 11:58 | **Điều chỉnh UI / dữ liệu:** Nguồn tiền - thêm lựa chọn Nguồn gốc tiền `Từ Tự Động Sinh Lời` (sau `Từ Tiết Kiệm`, trước `Từ Nguồn khác`); cập nhật CSDL Supabase, `db/expense_reference_data.sql`, spec | [15](2027-01-01_15_them-nguon-goc-tu-tu-dong-sinh-loi.md) |
| 318 | 2027-01-01 12:00 | **Điều chỉnh UI / dữ liệu:** Nguồn tiền - thêm 2 lựa chọn Nguồn gốc tiền `Hoàn tiền thẻ tín dụng` và `Đổi điểm hoàn tiền`; cập nhật CSDL Supabase, `db/expense_reference_data.sql`, spec | [16](2027-01-01_16_them-nguon-goc-hoan-tien-the-tin-dung.md) |
| 319 | 2027-01-01 12:15 | **Điều chỉnh UI / logic:** Nguồn tiền - thêm cột `NẠP VÀO` giữa `NGUỒN GỐC TIỀN` và `SỐ TIỀN (VNĐ)` (bảng 7 cột); thêm trường `Nạp vào` (Tài khoản ngân hàng / Thẻ tín dụng / Tiền mặt) bắt buộc khi Nạp tiền, lưu ở `cash_purpose`; cập nhật form thêm/sửa, chi tiết, tìm kiếm, spec, tài liệu, test | [17](2027-01-01_17_them-cot-nap-vao.md) |
| 320 | 2027-01-01 12:42 | **Kiểm tra:** Nguồn tiền - ô `Nạp vào` chỉ có `Chọn nơi nạp` do tiến trình Flask chạy từ 09:32 giữ mã `cash.py` cũ chưa trả `meta.nap_vao`; đã khởi động lại `app.py` | [18](2027-01-01_18_vi-sao-thieu-option-nap-vao.md) |
| 321 | 2027-01-01 12:57 | **Điều chỉnh UI / logic / dữ liệu:** Nguồn tiền - khi Rút tiền cho chọn Nguồn gốc tiền (không bắt buộc), lưu `cash_source` = Nguồn gốc tiền (nếu chọn) và `cash_purpose` = Mục đích rút; thêm lựa chọn Nguồn gốc tiền `Từ Tài Khoản NH` vào Supabase + SQL; cập nhật bảng/chi tiết/tìm kiếm/lọc, spec, tài liệu, test | [19](2027-01-01_19_cho-chon-nguon-goc-khi-rut-tien.md) |
