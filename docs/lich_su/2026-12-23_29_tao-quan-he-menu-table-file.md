# Tạo bảng quan hệ menu — tệp — bảng dữ liệu

- **Thời gian:** 2026-12-23 21:48
- **Loại:** Tài liệu
- **Tệp liên quan:** `docs/quanhe__menu_table_file.md`, `app.py`, `sodautu.py`, `price_source.py`, `cash.py`, `chitieu.py`, `templates/sodautu.html`, `templates/quanlydongtien.html`, `templates/quanlychitieu.html`, `static/ledger.js`, `static/cashflow.js`, `static/expense.js`, `db/*.sql`
- **Trạng thái:** Hoàn tất

## Yêu cầu (nguyên văn)

> liệt kê menu kênh đầu tư cổ phiếu, tiết kiệm, nguồn tiền và chi tiêu sử dụng những file nào và table nào vào file quanhe__menu_table_file.md để trong thư mục docs giúp tôi

## Nội dung trước khi tạo

Trong `docs/` chưa có tệp `quanhe__menu_table_file.md` tổng hợp quan hệ giữa các menu, tệp mã nguồn và bảng dữ liệu.

## Nội dung sau khi tạo

Đã tạo `docs/quanhe__menu_table_file.md` gồm:

- Bảng tổng hợp nhanh 4 menu: đường dẫn, template, JS/CSS riêng, backend, bảng dữ liệu chính.
- Danh sách tệp dùng chung cho cả 4 menu.
- Chi tiết từng menu:
  - Kênh đầu tư Cổ phiếu: `investment_transactions`, `stock_market_prices`, `cash_flow_transactions` (khi Rút tiền Cổ phiếu).
  - Kênh đầu tư Tiết kiệm: `investment_transactions` và các cột mở rộng.
  - Nguồn tiền: `investment_transactions`, `cash_flow_transactions`, `expense_transactions`, `expense_reference_data`, tham chiếu `cross_ledger_sync_dismissals`.
  - Chi tiêu: `expense_transactions`, `expense_reference_data`, `investment_transactions`, `cash_flow_transactions`, `cross_ledger_sync_dismissals`, `expense_monthly_budgets` (API cũ).
- Ma trận bảng dữ liệu theo menu, các view SQL chưa được mã truy vấn trực tiếp.
- Danh sách tệp SQL/migration và các lưu ý khi chỉnh sửa.

## Thay đổi chi tiết

| Hạng mục | Trước | Sau |
|---|---|---|
| Tệp `docs/quanhe__menu_table_file.md` | Chưa tồn tại | Đã tạo mới với thông tin 4 menu, tệp và bảng dữ liệu |
| Mã nguồn ứng dụng | Không thay đổi | Không thay đổi |

## Kiểm chứng

- Đã đối chiếu đường dẫn route, tệp template/static trong `app.py`, `templates/*.html`.
- Đã đối chiếu các lời gọi bảng dữ liệu trong `sodautu.py`, `cash.py`, `chitieu.py`, `price_source.py`.
- Đã đối chiếu `docs/Cau_truc_table.md`, các tệp `db/*.sql` và danh sách view.
- Không thay đổi mã nguồn ứng dụng.
