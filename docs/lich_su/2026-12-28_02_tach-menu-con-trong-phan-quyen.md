# Tách mỗi menu con thành một mục quyền riêng trong ma trận Phân quyền

- **Thời gian:** 2026-12-28 12:05
- **Loại:** Điều chỉnh UI / phân quyền
- **Tệp liên quan:** `phanquyen.py`, `sodautu.py`, `kdt_cophieu.py`, `kdt_tietkiem.py`, `bc_banggia.py`, `thongketaisan.py`, `templates/sodautu.html`, `templates/baocaoloilocophieu.html`, `templates/bc_banggia.html`, `templates/quanlydongtien.html`, `templates/quanlychitieu.html`, `templates/thongketaisan.html`, `templates/phanquyen.html`, `static/phanquyen.js`, `static/ledger.js`, `db/them_cot_chu_so_huu_va_phan_quyen.sql`, bảng `system_menus` và `user_menu_permissions` trên Supabase
- **Trạng thái:** Hoàn tất

## Yêu cầu (nguyên văn)

> điều chỉnh lại mỗi menu con là mục, tên thì đặt theo tên của menu con

## 1. Nội dung hiện tại (trước khi sửa)

Ma trận Phân quyền chỉ có 5 dòng theo 5 mã gộp, tên dòng là tên nhóm kèm danh sách menu con:

```text
Kênh đầu tư — Cổ Phiếu, Tiết Kiệm, Chứng Chỉ Quỹ, Tự Động Sinh Lời   (investment-ledger)
Báo cáo — Cổ Phiếu, Bảng Giá, Thống Kê Tài Sản                        (stock-pnl-report)
Thu chi — Nguồn Tiền                                                  (cash-flow)
Thu chi — Chi Tiêu                                                    (expense-manager)
Dữ Liệu Hệ Thống — Phân Quyền Hệ Thống                                (user-permissions)
```

Mỗi mã gộp điều khiển nhiều menu con nên không thể phân quyền riêng từng menu con.

## 2. Nội dung sau khi sửa

Ma trận có 10 dòng, mỗi menu con là một mục riêng và tên dòng đặt đúng theo tên menu con trên thanh điều hướng:

```text
Cổ Phiếu              (invest-stocks)        — Kênh đầu tư
Tiết Kiệm             (invest-savings)       — Kênh đầu tư
Chứng Chỉ Quỹ         (invest-funds)         — Kênh đầu tư
Tự Động Sinh Lời      (invest-auto)          — Kênh đầu tư
Nguồn Tiền            (cash-flow)            — Thu chi
Chi Tiêu              (expense-manager)      — Thu chi
Cổ Phiếu              (report-stock-pnl)     — Báo cáo
Bảng Giá              (report-price-board)   — Báo cáo
Thống Kê Tài Sản      (report-asset-stats)   — Báo cáo
Phân Quyền Hệ Thống   (user-permissions)     — Dữ Liệu Hệ Thống
```

Mô tả nhóm được giữ ở `description` (tooltip khi rê chuột vào tên mục) để phân biệt hai mục cùng tên `Cổ Phiếu`.

Quyền thực tế được tách theo từng mục:

- `sodautu.py`: trang Sổ đầu tư cho phép vào khi có ít nhất 1 trong 4 quyền kênh đầu tư; API đọc dữ liệu lọc giao dịch theo kênh được xem; thêm/sửa/xóa kiểm tra quyền theo `category` của giao dịch (cả kênh cũ và kênh mới khi sửa).
- `kdt_tietkiem.py`: cập nhật lãi thực lãnh yêu cầu quyền `invest-savings`.
- `kdt_cophieu.py`: báo cáo lời lỗ Cổ phiếu dùng `report-stock-pnl`; các API giá dùng chung cho phép các quyền liên quan (`invest-stocks`, `report-stock-pnl`, `report-asset-stats`).
- `bc_banggia.py`: dùng `report-price-board`.
- `thongketaisan.py`: dùng `report-asset-stats`.
- 6 template sidebar và `ledger.js` ẩn/hiện từng menu con, từng kênh đầu tư và nút thao tác theo quyền của đúng mục/kênh đó; trang Sổ đầu tư mở sẵn kênh đầu tiên mà tài khoản được xem.
- `static/phanquyen.js`: cập nhật bộ icon cho 10 mã mới và thêm tooltip mô tả.
- SQL mẫu và Supabase: thêm 10 mã mới, chuyển quyền từ 2 mã gộp cũ sang các mã con tương ứng cho tài khoản hiện có, rồi xóa 2 mã gộp cũ. Tài khoản Admin vẫn tự động full quyền.

## 3. Thay đổi chi tiết

| Hạng mục | Trước | Sau |
|---|---|---|
| Số dòng ma trận | 5 dòng gộp | 10 dòng theo menu con |
| Tên dòng | Tên nhóm — danh sách menu con | Đúng tên menu con |
| Mã kênh đầu tư | `investment-ledger` | `invest-stocks`, `invest-savings`, `invest-funds`, `invest-auto` |
| Mã báo cáo | `stock-pnl-report` | `report-stock-pnl`, `report-price-board`, `report-asset-stats` |
| Mã Thu chi / Hệ thống | `cash-flow`, `expense-manager`, `user-permissions` | Giữ nguyên mã, đổi tên hiển thị thành `Nguồn Tiền`, `Chi Tiêu`, `Phân Quyền Hệ Thống` |
| Quyền kênh đầu tư | Một quyền chung cho cả 4 kênh | Mỗi kênh một quyền độc lập |
| Quyền báo cáo | Một quyền chung cho cả 3 mục | Mỗi mục một quyền độc lập |

## 4. Kiểm chứng

- `python -m py_compile phanquyen.py sodautu.py kdt_cophieu.py kdt_tietkiem.py bc_banggia.py thongketaisan.py app.py`: đạt.
- `git diff --check`: đạt.
- Import `app` thành công, 40 route được đăng ký.
- Supabase: `system_menus` có 10 dòng đúng tên; `user_menu_permissions` có 30 dòng (3 tài khoản × 10 mục), đã chuyển quyền từ 2 mã cũ sang 7 mã con mới.
- Không còn tham chiếu `investment-ledger` / `stock-pnl-report` trong mã nguồn, template và JS.

## 5. Ghi chú / việc còn lại

- Hai mục `Cổ Phiếu` (Kênh đầu tư và Báo cáo) có tên hiển thị giống nhau theo đúng tên menu con; phân biệt bằng thứ tự nhóm và tooltip mô tả.
- Các tài khoản hiện có được kế thừa nguyên mức quyền cũ sang từng mục con mới; Admin vẫn full quyền.
