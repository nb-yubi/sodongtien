# Tách nghiệp vụ kênh đầu tư Tiết kiệm sang kdt_tietkiem.py

- **Thời gian:** 2026-12-23 22:08
- **Loại:** Refactor mã nguồn (không thay đổi giao diện)
- **Tệp liên quan:** `kdt_tietkiem.py` (tạo mới), `sodautu.py`, `docs/quanhe__menu_table_file.md`
- **Trạng thái:** Hoàn tất

## Yêu cầu (nguyên văn)

> kênh đầu tư tiết kiệm cũng phân thành kdt_tietkiem

## Nội dung trước khi sửa

Đã tách kênh Cổ phiếu sang `kdt_cophieu.py`, nhưng nghiệp vụ riêng của kênh Tiết kiệm vẫn nằm trong `sodautu.py`:

- Dò các cột mở rộng `actual_interest`, `due_date`, `settlement_status`, `settlement_date` và cache biến `_co_*` trong `sodautu.py`.
- `HANH_DONG["Tiết kiệm"] = ["Gửi mới", "Rút gốc", "Nhận lãi"]`.
- `_tao_mo_ta()` xử lý mô tả giao dịch Tiết kiệm; `_tao_hieu_suat()` trả lãi suất/năm.
- `chuan_bi_ghi()` xử lý trực tiếp nhánh Tiết kiệm: lãi thực lãnh, ngân hàng, kỳ hạn, lãi suất, hình thức tái tục, ngày đáo hạn, trạng thái tất toán, ngày tất toán.
- `api_sua_lai_thuc_lanh()` trong `sodautu.py` kiểm tra và cập nhật `actual_interest`.

## Nội dung sau khi sửa

Tạo `kdt_tietkiem.py` chứa nghiệp vụ riêng kênh Tiết kiệm:

- Hằng số `BANG`, `KENH = "Tiết kiệm"`, `HANH_DONG = ["Gửi mới", "Rút gốc", "Nhận lãi"]`.
- `co_actual_interest()`, `co_due_date()`, `co_settlement_status()`, `co_settlement_date()`.
- `tao_mo_ta()`, `tao_hieu_suat()`.
- `gan_truong_tuy_chon_mac_dinh()` và `chuan_bi_ghi()` cho giao dịch Tiết kiệm.
- `cap_nhat_lai_thuc_lanh()` cập nhật lãi thực lãnh.

`sodautu.py` giữ nguyên route `/sodautu/...` và phần dùng chung; các phần Tiết kiệm gọi sang `kdt_tietkiem.py`:

```python
import kdt_cophieu
import kdt_tietkiem
from db_connection import supabase

HANH_DONG = {
    "Cổ phiếu": list(kdt_cophieu.HANH_DONG),
    "Tiết kiệm": list(kdt_tietkiem.HANH_DONG),
    ...
}
```

Các tên hàm cũ trong `sodautu.py` vẫn được giữ làm hàm bọc (wrapper) để tương thích:

```python
def co_actual_interest() -> bool:
    return kdt_tietkiem.co_actual_interest()

def _tao_mo_ta(row: dict) -> str:
    ...
    mo_ta_tiet_kiem = kdt_tietkiem.tao_mo_ta(row)
    if mo_ta_tiet_kiem is not None:
        return mo_ta_tiet_kiem
```

## Thay đổi theo hạng mục

| Hạng mục | Trước | Sau |
|---|---|---|
| Tệp nghiệp vụ Tiết kiệm | Nằm trong `sodautu.py` | Nằm trong `kdt_tietkiem.py` |
| `sodautu.py` | Còn nghiệp vụ riêng Tiết kiệm | Giữ route/CRUD dùng chung, Cổ phiếu, các kênh khác và hàm bọc tương thích |
| Route `/sodautu/...` | `sodautu.*` | Giữ nguyên đường dẫn và endpoint `sodautu.*` |
| Giao diện, template, JS/CSS | Dùng chung `sodautu.html`, `ledger.js`, `ledger.css` | Không thay đổi |
| Tài liệu `docs/quanhe__menu_table_file.md` | Backend Tiết kiệm ghi `sodautu.py` | Cập nhật thêm `kdt_tietkiem.py` |

## Kiểm chứng

- Chạy `python -m unittest discover -s tests -v`: 36/36 kiểm thử đạt.
- `python -m py_compile kdt_tietkiem.py kdt_cophieu.py sodautu.py app.py`: không lỗi cú pháp.
- Kiểm tra thủ công nhánh Tiết kiệm với dữ liệu mẫu (lãi thực lãnh, ngày đáo hạn, trạng thái tất toán, ngày tất toán, mô tả và hiệu suất): đúng như trước khi tách.
