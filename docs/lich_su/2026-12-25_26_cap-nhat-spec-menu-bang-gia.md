# Cập nhật đặc tả `spec-menu-bang-gia.md`

- **Thời gian:** 2026-12-25 14:05
- **Loại:** Tài liệu
- **Tệp liên quan:** `specs/spec-menu-bang-gia.md`
- **Trạng thái:** Hoàn tất

## Yêu cầu (nguyên văn)

> bạn update nội dung này vào file spec-menu-bang-gia.md giúp tôi

## 1. Nội dung hiện tại (trước khi sửa)

`specs/spec-menu-bang-gia.md` (trước) chỉ là ghi chú ngắn 22 dòng, chưa có đầy đủ quy tắc tính, nguồn dữ liệu, API và chi tiết hiển thị ngày:

```markdown
# Đặc tả tính năng: Menu Bảng Giá
Menu Bảng Giá để menu Báo Cáo sau menu Cổ Phiếu
Source chương trình để ở file tên là bc_banggia, không để source chương trình chung với các chương trình khác
## Mục tiêu
Hiển thị bảng giá cao nhất trong vòng 6 tháng, 5 tháng, 4 tháng, 3 tháng, 2 tháng , 1 tháng gần nhất, giá trung bình của 6 tháng và giá hiện 
Mã cổ phiếu lấy từ nguồn cổ phiếu đang giao dịch hoặc là mã cổ phiếu user nhập vào

## Cấu trúc giao diện 
Gồm 2 tầng: Tầng tìm kiếm và Tầng thao tác

### Tầng tìm kiếm:
Cho phép tìm kiếm theo mã cổ phiếu

### Tầng thao tác:
1. Có chức năng thêm mới, xóa
2. Hiển thị bảng giá cao nhất trong vòng 6 tháng, 5 tháng, 4 tháng, 3 tháng, 2 tháng , 1 tháng gần nhất, giá trung bình của 6 tháng và giá hiện
3. Giá bạn lấy của ngày nào thì bên dưới giá trị giá bạn thêm ngày vô
3. Giá cổ phiếu lấy giống như menu Kênh Cổ phiếu 
4. Mã cổ phiếu lấy từ nguồn cổ phiếu đang giao dịch hoặc là mã cổ phiếu user nhập vào

## Có chức năng màn hình sáng tối
```

## 2. Nội dung sau khi sửa

`specs/spec-menu-bang-gia.md` (sau) được viết lại đầy đủ theo đúng hành vi đã triển khai:

- **Vị trí & source:** menu Bảng giá trong nhóm Báo cáo, sau Cổ phiếu; source riêng `bc_banggia.py`, `templates/bc_banggia.html`, `static/bc_banggia.js`, `static/bc_banggia.css`; blueprint `/sodautu/bang-gia`.
- **Mục tiêu:** giá cao nhất 6→1 tháng, giá TB 6 tháng, giá hiện tại; kèm ngày dưới từng giá trị.
- **Nguồn dữ liệu & quy tắc tính:**
  - Lịch sử `high`/`close` 6 tháng từ VNDirect (×1000 ra đồng).
  - Giá hiện tại SSI iBoard (`matchedPrice` → `lastMatchedPrice` → `closePrice` → `refPrice`), dự phòng `close` phiên gần nhất VNDirect.
  - Cao nhất N tháng = max `high` trong cửa sổ N tháng theo lịch; cùng mức cao lấy phiên mới hơn.
  - Giá TB 6 tháng = trung bình `close` các phiên trong 6 tháng.
  - Mã mặc định từ `investment_transactions` kênh `Cổ phiếu`, in hoa, sắp xếp A→Z; mã nhập tay `^[A-Z0-9]{2,12}$`, tối đa 100 mã/lần, loại trùng.
  - Cache ngắn 5 phút theo `(mã, ngày)`; `refresh` bỏ cache.
  - Không lưu DB/localStorage; tải lại trang về mặc định.
  - Lỗi từng mã cô lập; không có khuyến nghị mua/bán/giữ.
- **Tầng tìm kiếm:** lọc theo mã, không phân biệt hoa/thường, khớp một phần; hiển thị số lượng mã; trạng thái rỗng.
- **Tầng thao tác:** thêm mã, xóa mã, làm mới giá; bảng 10 cột đúng thứ tự; định dạng `vi-VN`; trạng thái tải/lỗi; ghi chú cuối bảng.
- **Ngày dưới từng giá trị:**
  - Cao nhất 6→1 tháng: `dd/mm/yyyy` của phiên đạt `high` cao nhất.
  - Giá TB 6 tháng: `dd/mm/yy–dd/mm/yy` (phiên đầu đến cuối), tooltip đầy đủ `dd/mm/yyyy`.
  - Giá hiện tại: `dd/mm/yyyy` của phiên gần nhất VNDirect, tooltip nguồn + ngày.
  - Ô không có số liệu thì không hiện ngày.
- **Giao diện sáng/tối:** bộ chọn Sáng/Tối, dùng `theme.css` + `theme.js`, khóa `localStorage: giao-dien`, `data-theme="dark"`.
- **Điều hướng:** thứ tự Cổ phiếu → Bảng giá → Dòng tiền; mục đang chọn có `is-active`, `aria-current="page"`.
- **Route/API:** mô tả chi tiết `/`, `/api/data`, `/api/tinh-gia` và cấu trúc từng trường trả về (`highs`, `high_dates`, `avg6`, `avg_from`, `avg_to`, `current`, `current_source`, `last_date`, `sessions`).
- **Kiểm thử:** liệt kê phạm vi `tests/test_bc_banggia.py`.

## 3. Thay đổi chi tiết

| Hạng mục | Trước | Sau |
|---|---|---|
| Độ dài / mức chi tiết | Ghi chú ngắn 22 dòng, thiếu quy tắc tính & API | Đặc tả đầy đủ theo hành vi thực tế |
| Ngày dưới giá | Chỉ ghi yêu cầu chung “thêm ngày vô” | Quy định rõ định dạng & ý nghĩa ngày cho từng cột |
| Nguồn giá | Ghi “giống menu Kênh Cổ phiếu” | Ghi rõ VNDirect + SSI iBoard và thứ tự ưu tiên/fallback |
| Lưu trữ | Chưa nêu | Ghi rõ không lưu DB/localStorage, reset khi tải lại trang |
| API | Chưa có | Mô tả 3 route và cấu trúc dữ liệu trả về |

## 4. Kiểm chứng

- Đối chiếu nội dung đặc tả với mã nguồn hiện tại: `bc_banggia.py`, `templates/bc_banggia.html`, `static/bc_banggia.js`, `static/bc_banggia.css`, `app.py`, `tests/test_bc_banggia.py`.
- Các thông số (route, cột, định dạng ngày, ngưỡng mã, cache 5 phút, tối đa 100 mã) khớp với mã đang chạy và kết quả kiểm thử 4/4.

## 5. Ghi chú / việc còn lại

- Chỉ cập nhật tài liệu, không thay đổi mã nguồn nên không cần khởi động lại server.
