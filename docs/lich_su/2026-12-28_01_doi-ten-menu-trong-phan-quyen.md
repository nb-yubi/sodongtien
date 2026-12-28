# Đổi tên menu chức năng trong ma trận Phân quyền cho giống tên menu thật

- **Thời gian:** 2026-12-28 07:55
- **Loại:** Điều chỉnh UI / menu (dữ liệu tên menu)
- **Tệp liên quan:** `phanquyen.py`, `db/them_cot_chu_so_huu_va_phan_quyen.sql`, bảng `system_menus` trên Supabase
- **Trạng thái:** Hoàn tất

## Yêu cầu (nguyên văn)

> tên menu chức năng trong phần phân quyền, bạn điều chỉnh lại tên sao cho giống tên của menu để dể biết

## 1. Nội dung hiện tại (trước khi sửa)

Ma trận quyền lấy tên từ `system_menus` (Supabase), dự phòng từ `MENU_MAC_DINH` trong `phanquyen.py`:

```python
"menu_name": "Sổ giao dịch",
"menu_name": "Báo cáo lời lỗ CP",
"menu_name": "Quản lý dòng tiền",
"menu_name": "Quản lý chi tiêu",
"menu_name": "Phân Quyền Hệ Thống",
```

SQL mẫu:

```sql
('investment-ledger', 'Sổ giao dịch',          'Quản lý danh mục đầu tư & giao dịch',                'receipt_long',           '/sodautu/',                1, TRUE),
('stock-pnl-report',  'Báo cáo lời lỗ CP',     'Thống kê lãi lỗ thực nhận & tạm tính (gồm Bảng giá)', 'analytics',              '/sodautu/bao-cao-loi-lo',  2, TRUE),
('cash-flow',         'Quản lý dòng tiền',     'Theo dõi quỹ tiền mặt & tái đầu tư',                  'payments',               '/sodautu/dong-tien/',      3, TRUE),
('expense-manager',   'Quản lý chi tiêu',      'Sổ thu chi gia đình & hạn mức tháng',                 'shopping_bag',           '/sodautu/chi-tieu/',       4, TRUE),
('user-permissions',  'Phân Quyền Hệ Thống',   'Quản trị tài khoản & ma trận quyền',                  'admin_panel_settings',   '/phan-quyen/',             5, TRUE)
```

Trong khi thanh điều hướng hiển thị các nhóm/menu: `Kênh đầu tư` (Cổ Phiếu, Tiết Kiệm, Chứng Chỉ Quỹ, Tự Động Sinh Lời), `Thu chi` (Nguồn Tiền, Chi Tiêu), `Báo cáo` (Cổ Phiếu, Bảng Giá, Thống Kê Tài Sản), `Dữ Liệu Hệ Thống` (Phân Quyền Hệ Thống).

## 2. Nội dung sau khi sửa

`phanquyen.py`:

```python
"menu_name": "Kênh đầu tư — Cổ Phiếu, Tiết Kiệm, Chứng Chỉ Quỹ, Tự Động Sinh Lời",
"menu_name": "Báo cáo — Cổ Phiếu, Bảng Giá, Thống Kê Tài Sản",
"menu_name": "Thu chi — Nguồn Tiền",
"menu_name": "Thu chi — Chi Tiêu",
"menu_name": "Dữ Liệu Hệ Thống — Phân Quyền Hệ Thống",
```

SQL mẫu:

```sql
('investment-ledger', 'Kênh đầu tư — Cổ Phiếu, Tiết Kiệm, Chứng Chỉ Quỹ, Tự Động Sinh Lời', 'Quản lý danh mục đầu tư & giao dịch', 'receipt_long',         '/sodautu/',               1, TRUE),
('stock-pnl-report',  'Báo cáo — Cổ Phiếu, Bảng Giá, Thống Kê Tài Sản', 'Thống kê lãi lỗ thực nhận & tạm tính (gồm Bảng giá)', 'analytics',     '/sodautu/bao-cao-loi-lo', 2, TRUE),
('cash-flow',         'Thu chi — Nguồn Tiền',  'Theo dõi quỹ tiền mặt & tái đầu tư',                  'payments',               '/sodautu/dong-tien/',     3, TRUE),
('expense-manager',   'Thu chi — Chi Tiêu',    'Sổ thu chi gia đình & hạn mức tháng',                 'shopping_bag',           '/sodautu/chi-tieu/',      4, TRUE),
('user-permissions',  'Dữ Liệu Hệ Thống — Phân Quyền Hệ Thống', 'Quản trị tài khoản & ma trận quyền', 'admin_panel_settings',  '/phan-quyen/',            5, TRUE)
```

Bảng `system_menus` trên Supabase đã cập nhật `menu_name` cho cả 5 dòng tương ứng.

## 3. Thay đổi chi tiết

| Mã menu | Trước | Sau |
|---|---|---|
| `investment-ledger` | `Sổ giao dịch` | `Kênh đầu tư — Cổ Phiếu, Tiết Kiệm, Chứng Chỉ Quỹ, Tự Động Sinh Lời` |
| `stock-pnl-report` | `Báo cáo lời lỗ CP` | `Báo cáo — Cổ Phiếu, Bảng Giá, Thống Kê Tài Sản` |
| `cash-flow` | `Quản lý dòng tiền` | `Thu chi — Nguồn Tiền` |
| `expense-manager` | `Quản lý chi tiêu` | `Thu chi — Chi Tiêu` |
| `user-permissions` | `Phân Quyền Hệ Thống` | `Dữ Liệu Hệ Thống — Phân Quyền Hệ Thống` |

Không đổi `menu_code`, đường dẫn, quyền hay mã giao diện; `phanquyen.js` vẫn hiển thị `m.menu_name` từ API nên không cần sửa JS/template hay tăng cache.

## 4. Kiểm chứng

- `python -m py_compile phanquyen.py`: đạt; `git diff --check`: đạt.
- Đọc lại bảng `system_menus` trên Supabase: cả 5 `menu_name` khớp đúng chuỗi mới (giữ nguyên dấu tiếng Việt và ký tự `—`).
- API `/phan-quyen/api/data` trả `menus` từ `lay_danh_sach_menu()` nên ma trận quyền hiển thị tên mới ngay khi tải lại trang (không cần khởi động lại server).

## 5. Ghi chú / việc còn lại

- Mỗi dòng ma trận ứng với một `menu_code` có thể mở nhiều mục con trên thanh điều hướng; tên mới ghi rõ nhóm cha và toàn bộ mục con mà quyền đó điều khiển.
