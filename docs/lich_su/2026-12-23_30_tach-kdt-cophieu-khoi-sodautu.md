# Tách nghiệp vụ kênh đầu tư Cổ phiếu sang kdt_cophieu.py

- **Thời gian:** 2026-12-23 22:03
- **Loại:** Refactor mã nguồn (không thay đổi giao diện)
- **Tệp liên quan:** `kdt_cophieu.py` (tạo mới), `sodautu.py`, `docs/quanhe__menu_table_file.md`
- **Trạng thái:** Hoàn tất

## Yêu cầu (nguyên văn)

> do kênh đầu tư cổ phiếu, tiết kiệm sử dùng chung sodautu.py, bạn có thể tách ra thành file kdt_cophieu

## Nội dung trước khi sửa

`kdt_cophieu.py` chưa tồn tại. Toàn bộ route và nghiệp vụ của cả 5 kênh đầu tư nằm trong `sodautu.py`, gồm riêng phần Cổ phiếu và phần dùng chung với Tiết kiệm:

- Hằng số và cấu hình Cổ phiếu nằm trực tiếp trong `sodautu.py`:
  - `BANG`, `BANG_GIA`, `BANG_DONG_TIEN`, `NGUON_GOC_TU_CO_PHIEU`
  - `HANH_DONG["Cổ phiếu"] = ["Mua", "Bán", "Cổ tức", "Rút tiền"]`
  - `PHI_MAC_DINH = {("Cổ phiếu", "Mua"): 0.15, ("Cổ phiếu", "Bán"): 0.25}`
  - `PHI_MAC_DINH_KHAC = 0.50`
- `_chuan_hoa_doc()` đổi `action = "Nhận lãi"` thành `"Cổ tức"` cho Cổ phiếu.
- `_tao_mo_ta()` và `_tao_hieu_suat()` xử lý riêng mô tả/hiệu suất Mua, Bán, Cổ tức, Rút tiền Cổ phiếu.
- `chuan_bi_ghi()` xử lý trực tiếp nhánh Cổ phiếu: phí mặc định, kiểm tra số dư kênh Cổ phiếu khi Rút tiền, cổ tức tiền mặt/cổ phiếu, kiểm tra số lượng đang nắm giữ khi Bán.
- `_tao_dong_nguon_tien_cho_rut_co_phieu()`, `_cap_nhat_dong_nguon_tien_cho_rut_co_phieu()`, `_xoa_dong_nguon_tien_cho_rut_co_phieu()`, `_la_dong_tien_mat_sinh_tu_rut_co_phieu()`, `_la_rut_tien_co_phieu()`, `loai_bo_giao_dich_dau_tu_dong_bo_hien_co()` xử lý đồng bộ/dọn dữ liệu Cổ phiếu.
- `doc_bang_gia()`, `api_lam_moi_gia()`, `api_gia_phien_truoc()`, `api_gia_thu_cong()` đọc/ghi `stock_market_prices` và gọi `price_source`.
- Route vẫn nằm trong `sodautu.py`:

```python
@bp.route("/")
def trang_chu():
    return render_template("sodautu.html")
```

## Nội dung sau khi sửa

Tạo `kdt_cophieu.py` chứa nghiệp vụ riêng kênh Cổ phiếu, gồm:

- Hằng số: `BANG`, `BANG_GIA`, `BANG_DONG_TIEN`, `KENH`, `HANH_DONG`, `PHI_MAC_DINH`, `PHI_MAC_DINH_KHAC`, `NGUON_GOC_TU_CO_PHIEU`.
- `la_rut_tien_co_phieu()`, `chuan_hoa_doc()`, `tao_mo_ta()`, `tao_hieu_suat()`.
- `chuan_bi_ghi()` (nhánh Cổ phiếu) và `kiem_tra_ton_co_phieu()`.
- `loai_bo_giao_dich_dau_tu_dong_bo_hien_co()` và nhóm hàm đồng bộ Rút tiền Cổ phiếu sang Nguồn tiền.
- Nhóm xử lý `stock_market_prices`: `doc_bang_gia()`, `danh_sach_ma_co_phieu()`, `lay_gia_chi_tiet()`, `thong_tin_nguon_gia()`, `luu_gia_thi_truong()`, `luu_gia_thu_cong()`.

`sodautu.py` giữ nguyên toàn bộ route `/sodautu/...` và nghiệp vụ dùng chung / Tiết kiệm; các phần Cổ phiếu gọi sang `kdt_cophieu.py`:

```python
import kdt_cophieu
from db_connection import supabase

BANG = kdt_cophieu.BANG
BANG_GIA = kdt_cophieu.BANG_GIA
HANH_DONG = {
    "Cổ phiếu": list(kdt_cophieu.HANH_DONG),
    ...
}
```

Các tên hàm cũ trong `sodautu.py` được giữ làm hàm bọc (wrapper) để mã bên ngoài và kiểm thử hiện tại không phải đổi cách gọi, ví dụ:

```python
def _tao_dong_nguon_tien_cho_rut_co_phieu(row_a: dict) -> str:
    return kdt_cophieu.tao_dong_nguon_tien_cho_rut_co_phieu(
        row_a, supabase, co_use_cash()
    )

def doc_bang_gia() -> dict:
    return kdt_cophieu.doc_bang_gia(supabase)
```

## Thay đổi theo hạng mục

| Hạng mục | Trước | Sau |
|---|---|---|
| Tệp nghiệp vụ Cổ phiếu | Nằm trong `sodautu.py` | Nằm trong `kdt_cophieu.py` |
| `sodautu.py` | Chứa nghiệp vụ tất cả kênh | Giữ route/CRUD dùng chung, Tiết kiệm và hàm bọc tương thích |
| Route `/sodautu/...` | `sodautu.*` | Giữ nguyên đường dẫn và endpoint `sodautu.*` |
| Giao diện, template, JS/CSS | Dùng chung `sodautu.html`, `ledger.js`, `ledger.css` | Không thay đổi |
| Tài liệu `docs/quanhe__menu_table_file.md` | Backend Cổ phiếu ghi `sodautu.py`, `price_source.py` | Cập nhật thêm `kdt_cophieu.py` |

## Kiểm chứng

- Chạy `python -m unittest discover -s tests -v`: 36/36 kiểm thử đạt.
- `python -m py_compile kdt_cophieu.py sodautu.py app.py`: không lỗi cú pháp.
- Kiểm tra danh sách route của Flask: các đường dẫn `/`, `/api/data`, `/api/records`, `/api/records/<ma>/actual-interest`, `/api/prices/*`, `/bao-cao-loi-lo` giữ nguyên.
