# Rà soát sodautu.py còn liên quan kênh Cổ phiếu và Tiết kiệm

- **Thời gian:** 2026-12-23 22:27
- **Loại:** Rà soát mã nguồn (không thay đổi mã)
- **Tệp liên quan:** `sodautu.py`, `kdt_cophieu.py`, `kdt_tietkiem.py`
- **Trạng thái:** Hoàn tất

## Yêu cầu (nguyên văn)

> vậy sodautu.py có còn liên quan đến kênh cổ phiếu, kênh tiết kiệm

## Kết quả rà soát

`sodautu.py` **vẫn còn liên quan** đến hai kênh Cổ phiếu và Tiết kiệm, nhưng chỉ ở vai trò dùng chung/điều phối; nghiệp vụ và route riêng đã nằm ở `kdt_cophieu.py` và `kdt_tietkiem.py`.

Phần còn lại trong `sodautu.py`:

- Khai báo blueprint `sodautu`, hằng dùng chung (`BANG`, `BANG_GIA`, `KENH`, `HANH_DONG`, `PHI_MAC_DINH`, `BANG_DONG_TIEN`, `NGUON_GOC_TU_CO_PHIEU`), lấy một phần từ `kdt_cophieu`/`kdt_tietkiem`.
- Route/CRUD dùng chung cho màn Sổ đầu tư: `/`, `/api/data`, `/api/records` (POST/PATCH/PUT/DELETE).
- `api_data`: trả `records`, `prices`, `meta.phi_mac_dinh` (Cổ phiếu lấy từ `kdt_cophieu`), các cờ cột mở rộng Tiết kiệm, số dư tiền mặt theo kênh, nguồn giá.
- `chuan_bi_ghi`: chuẩn hoá phần chung rồi gọi `kdt_cophieu.chuan_bi_ghi`/`kdt_tietkiem.chuan_bi_ghi`; gọi kiểm tra tồn cổ phiếu khi Bán; gán trường mặc định Tiết kiệm qua `kdt_tietkiem.gan_truong_tuy_chon_mac_dinh`.
- `api_them`/`api_sua`/`api_xoa`: gọi helper đồng bộ Rút tiền Cổ phiếu của `kdt_cophieu`; chặn sửa/xóa dòng sinh từ Rút tiền Cổ phiếu.
- Các hàm bọc tương thích: `co_actual_interest`, `co_due_date`, `co_settlement_status`, `co_settlement_date`, `doc_bang_gia`, `_tao_mo_ta`, `_tao_hieu_suat`, `_la_rut_tien_co_phieu`, các hàm `_..._cho_rut_co_phieu`.
- Đăng ký route riêng của hai kênh vào blueprint `sodautu` qua `kdt_cophieu.dang_ky_route()` và `kdt_tietkiem.dang_ky_route()` để giữ nguyên URL/endpoint `/sodautu/...`.

Phần không còn trong `sodautu.py` (đã nằm ở module kênh):

- Route `/bao-cao-loi-lo`, `/api/prices/refresh`, `/api/prices/previous`, `/api/prices`, `PATCH /api/records/<ma>/actual-interest`.
- Logic tính phí/tổng tiền/mô tả/hiệu suất, kiểm tra tồn cổ phiếu, đồng bộ Nguồn tiền, đọc/ghi bảng giá, báo cáo lỗ lãi Cổ phiếu, dò cột mở rộng và xử lý lãi thực lãnh Tiết kiệm.

## Kiểm chứng

- Không sửa mã nguồn trong lượt này; 36/36 kiểm thử vẫn đạt ở lượt chuyển kênh Tiết kiệm ngay trước đó.
