# Quan hệ menu — tệp mã nguồn — bảng dữ liệu

**Ngày tạo:** 2026-12-23  
**Phạm vi:** 4 menu/kênh đang sử dụng trong hệ thống: Kênh đầu tư Cổ phiếu, Kênh đầu tư Tiết kiệm, Nguồn tiền và Chi tiêu.  
**Nguồn đối chiếu:** mã nguồn hiện tại `app.py`, `sodautu.py`, `kdt_cophieu.py`, `kdt_tietkiem.py`, `cash.py`, `chitieu.py`, `price_source.py`, `templates/*.html`, `static/*` và các tệp SQL trong `db/`.

## 1. Tổng hợp nhanh

| Menu | Đường dẫn | Template | JS/CSS riêng | Backend chính | Bảng dữ liệu chính |
|---|---|---|---|---|---|
| Kênh đầu tư **Cổ phiếu** | `/sodautu/` (chọn kênh `Cổ phiếu`) | `templates/sodautu.html` | `static/ledger.js`, `static/ledger.css` (dùng chung với kênh Tiết kiệm) | `sodautu.py` (route/CRUD dùng chung), `kdt_cophieu.py` (nghiệp vụ và route riêng Cổ phiếu), `price_source.py` | `investment_transactions`, `stock_market_prices`; ghi thêm `cash_flow_transactions` khi Rút tiền Cổ phiếu |
| Kênh đầu tư **Tiết kiệm** | `/sodautu/` (chọn kênh `Tiết kiệm`) | `templates/sodautu.html` | `static/ledger.js`, `static/ledger.css` (dùng chung với kênh Cổ phiếu) | `sodautu.py` (route/CRUD dùng chung), `kdt_tietkiem.py` (nghiệp vụ và route riêng Tiết kiệm) | `investment_transactions` |
| **Nguồn tiền** | `/sodautu/dong-tien/` (nhúng: `?embed=1`) | `templates/quanlydongtien.html` | `static/cashflow.js`, `static/cashflow.css` | `cash.py` | `investment_transactions`, `cash_flow_transactions`, `expense_transactions`, `expense_reference_data` |
| **Chi tiêu** | `/sodautu/chi-tieu/` (nhúng: `?embed=1`) | `templates/quanlychitieu.html` | `static/expense.js`, `static/expense.css` | `chitieu.py` | `expense_transactions`, `expense_reference_data`, `investment_transactions`, `cash_flow_transactions`, `cross_ledger_sync_dismissals`, `expense_monthly_budgets` (API cũ) |

### Tệp dùng chung cho cả 4 menu

| Tệp | Vai trò |
|---|---|
| `app.py` | Đăng ký blueprint: `/sodautu`, `/sodautu/chi-tieu`, `/sodautu/dong-tien`; chặn truy cập `/sodautu*` khi chưa đăng nhập; tắt cache cho template/static. |
| `auth.py`, `templates/login.html`, `db/bao_mat_dang_nhap.sql` | Đăng nhập, phiên làm việc; dùng bảng `users` (ngoài phạm vi 4 menu). |
| `db_connection.py` | Tạo kết nối Supabase dùng chung cho các blueprint. |
| `static/ledger.css` | CSS nền của Sổ đầu tư, Nguồn tiền và Chi tiêu. |
| `static/theme.js`, `static/theme.css` | Chuyển giao diện Sáng/Tối, lưu `localStorage['giao-dien']`, đồng bộ giữa trang cha và iframe. |
| `static/rail-nav.js` | Thu gọn/mở nhóm điều hướng bên trái trên các màn hình. |
| `static/number-input.js` | Định dạng số tiền khi nhập. |
| `static/vendor/flatpickr.min.js`, `static/vendor/flatpickr.min.css` | Lịch vạn niên cho các ô ngày. |
| `static/date-picker.js` | Dùng chung cho mọi lịch flatpickr: thay ô nhập năm bằng hộp chọn năm (1970 → năm hiện tại + 10, tôn trọng `minDate`/`maxDate`). |
| `static/favicon.svg` | Biểu tượng trang. |
| `templates/sodautu.html`, `static/ledger.js` | Trang Sổ đầu tư nhúng iframe Nguồn tiền và Chi tiêu; mở iframe bằng `data-src`, đồng bộ giao diện Sáng/Tối, gửi `refresh-source-money` / `refresh-expense` và nhận `source-money-changed`. |

> Ghi chú: `templates/sodautu.html`, `static/ledger.js` và `static/ledger.css` phục vụ cả kênh Cổ phiếu lẫn kênh Tiết kiệm vì hai kênh dùng chung một màn hình Sổ đầu tư; nghiệp vụ được phân biệt bằng giá trị `category` (`Cổ phiếu` / `Tiết kiệm`).

## 2. Chi tiết từng menu

### 2.1 Kênh đầu tư Cổ phiếu

**Lối vào và API**

- Giao diện: `GET /sodautu/` (`sodautu.trang_chu`), chọn mục `Kênh đầu tư > Cổ phiếu` (`data-cat="Cổ phiếu"`).
- Route dùng chung trong `sodautu.py` (`/api/data`, `/api/records`); nghiệp vụ Cổ phiếu xử lý tại `kdt_cophieu.py`. Các route riêng Cổ phiếu do `kdt_cophieu.py` khai báo vào blueprint `sodautu` qua `dang_ky_route()` để giữ nguyên URL/endpoint:
  - `GET /sodautu/api/data`
  - `POST /sodautu/api/records`
  - `PATCH`, `PUT /sodautu/api/records/<id>`
  - `DELETE /sodautu/api/records/<id>`
  - `POST /sodautu/api/prices/refresh` (khai báo tại `kdt_cophieu.py`)
  - `GET /sodautu/api/prices/previous` (khai báo tại `kdt_cophieu.py`)
  - `PUT`, `POST /sodautu/api/prices` (khai báo tại `kdt_cophieu.py`)
  - `GET /sodautu/bao-cao-loi-lo` (Báo cáo lời lỗ Cổ phiếu, khai báo tại `kdt_cophieu.py`, template `baocaoloilocophieu.html`)

**Tệp sử dụng**

| Nhóm | Tệp |
|---|---|
| Giao diện | `templates/sodautu.html` |
| JS/CSS nghiệp vụ | `static/ledger.js`, `static/ledger.css` |
| Báo cáo lỗ lãi CP | `templates/baocaoloilocophieu.html`, `static/pnl-report.js`, `static/pnl-report.css` |
| Backend | `sodautu.py` (route/CRUD dùng chung, các kênh khác), `kdt_cophieu.py` (nghiệp vụ và route riêng Cổ phiếu: chứng từ, số dư kênh, đồng bộ Rút tiền, bảng giá, báo cáo lỗ lãi), `price_source.py` (lấy giá từ SSI / VNDirect), `db_connection.py` |
| Dùng chung | `app.py`, `auth.py`, `static/theme.js`, `static/theme.css`, `static/rail-nav.js`, `static/number-input.js`, `static/vendor/flatpickr.min.js`, `static/date-picker.js`, `static/vendor/flatpickr.min.css`, `static/favicon.svg` |
| Kiểm thử liên quan | `tests/test_rut_tien_co_phieu.py`, `tests/test_price_source.py` |

**Bảng dữ liệu**

| Bảng | Truy cập | Mục đích |
|---|---|---|
| `investment_transactions` | Đọc / ghi / sửa / xóa | Lưu giao dịch kênh Cổ phiếu (`category = 'Cổ phiếu'`): Mua, Bán, Cổ tức (lưu `action = 'Nhận lãi'`), Rút tiền; đọc lại để kiểm tra số lượng cổ phiếu đang nắm giữ khi Bán và số dư tiền mặt theo kênh. Khi tạo/sửa/xóa Rút tiền Cổ phiếu, đồng thời tạo/cập nhật/xóa dòng `category = 'Tiền mặt'`, `action = 'Nạp tiền'`, nguồn gốc `Từ Cổ Phiếu`. |
| `stock_market_prices` | Đọc / ghi | Đọc giá hiện tại theo `ticker` để hiển thị danh mục; ghi/upsert khi làm mới giá từ nguồn ngoài hoặc cập nhật giá thủ công. |
| `cash_flow_transactions` | Ghi / xóa (gián tiếp) | Lưu metadata đồng bộ cho dòng `Tiền mặt / Nạp tiền` sinh ra từ Rút tiền Cổ phiếu (`linked_investment_id`, nguồn gốc `Từ Cổ Phiếu`, `sync_to_expense = false`); Nguồn tiền đọc bảng này. |

**Ghi chú**

- Giá cổ phiếu không lưu lịch sử theo ngày; `stock_market_prices` chỉ giữ giá hiện tại/bản ghi theo mã.
- `api/data` luôn trả cả `prices` và `meta.nguon_gia` cho màn Sổ đầu tư dùng chung.
- Rút tiền Cổ phiếu được đồng bộ sang Nguồn tiền thông qua một dòng Tiền mặt mới trong `investment_transactions` + metadata trong `cash_flow_transactions`.

### 2.2 Kênh đầu tư Tiết kiệm

**Lối vào và API**

- Giao diện: `GET /sodautu/` (`sodautu.trang_chu`), chọn mục `Kênh đầu tư > Tiết kiệm` (`data-cat="Tiết kiệm"`).
- Route dùng chung trong `sodautu.py` (`/api/data`, `/api/records`); nghiệp vụ Tiết kiệm xử lý tại `kdt_tietkiem.py`. Route riêng Tiết kiệm do `kdt_tietkiem.py` khai báo vào blueprint `sodautu` qua `dang_ky_route()` để giữ nguyên URL/endpoint:
  - `PATCH /sodautu/api/records/<id>/actual-interest` (chỉ áp dụng cho `category = 'Tiết kiệm'`, khai báo tại `kdt_tietkiem.py`).

**Tệp sử dụng**

| Nhóm | Tệp |
|---|---|
| Giao diện | `templates/sodautu.html` |
| JS/CSS nghiệp vụ | `static/ledger.js`, `static/ledger.css` |
| Backend | `sodautu.py` (route/CRUD dùng chung, các kênh khác), `kdt_tietkiem.py` (nghiệp vụ và route riêng Tiết kiệm: cột mở rộng, lãi thực lãnh, mô tả, route cập nhật lãi thực lãnh), `db_connection.py` |
| Dùng chung | `app.py`, `auth.py`, `static/theme.js`, `static/theme.css`, `static/rail-nav.js`, `static/number-input.js`, `static/vendor/flatpickr.min.js`, `static/date-picker.js`, `static/vendor/flatpickr.min.css`, `static/favicon.svg` |
| Tệp SQL bổ sung cột | `db/them_cot_use_cash.sql`, `db/them_cot_actual_interest.sql`, `db/them_cot_due_date.sql`, `db/them_cot_settlement_status.sql`, `db/them_cot_settlement_date.sql` |

**Bảng dữ liệu**

| Bảng | Truy cập | Mục đích |
|---|---|---|
| `investment_transactions` | Đọc / ghi / sửa / xóa | Lưu giao dịch kênh Tiết kiệm (`category = 'Tiết kiệm'`): Gửi mới, Rút gốc, Nhận lãi; các cột nghiệp vụ `institution_name`, `term_months`, `interest_rate`, `renewal_type`, `total_amount`, `due_date`, `actual_interest`, `settlement_status`, `settlement_date`, `use_cash` (các cột mở rộng chỉ dùng khi đã chạy migration tương ứng). |

**Ghi chú**

- Kênh Tiết kiệm không có bảng nghiệp vụ riêng; không ghi `stock_market_prices`, không tạo dòng đồng bộ sang Nguồn tiền.
- Khi mở màn Sổ đầu tư, `/sodautu/api/data` vẫn đọc `stock_market_prices` chung cho toàn màn hình, nhưng phần nghiệp vụ Tiết kiệm không sử dụng giá cổ phiếu.
- Dữ liệu Tiết kiệm trong `investment_transactions` được Nguồn tiền đọc lại khi tổng hợp sự kiện dòng tiền (Bán/Rút gốc, Nhận lãi).

### 2.3 Nguồn tiền

**Lối vào và API**

- Trang đầy đủ: `GET /sodautu/dong-tien/` (`cash.trang_chu`).
- Nhúng trong Sổ đầu tư: `/sodautu/dong-tien/?embed=1` qua iframe `#nguon-tien-frame` (mục `Thu chi > Nguồn tiền`, `data-view="nguon-tien"`).
- API trong `cash.py`:
  - `GET /sodautu/dong-tien/api/data`
  - `POST /sodautu/dong-tien/api/records`
  - `PATCH`, `PUT /sodautu/dong-tien/api/records/<id>`
  - `DELETE /sodautu/dong-tien/api/records/<id>`

**Tệp sử dụng**

| Nhóm | Tệp |
|---|---|
| Giao diện | `templates/quanlydongtien.html` |
| JS/CSS nghiệp vụ | `static/cashflow.js`, `static/cashflow.css` |
| CSS dùng chung | `static/ledger.css` |
| Backend | `cash.py`, `db_connection.py` |
| Dùng chung | `app.py`, `auth.py`, `static/theme.js`, `static/theme.css`, `static/rail-nav.js`, `static/number-input.js`, `static/vendor/flatpickr.min.js`, `static/date-picker.js`, `static/vendor/flatpickr.min.css`, `static/favicon.svg` |
| Trang cha nhúng iframe | `templates/sodautu.html`, `static/ledger.js` |
| Kiểm thử liên quan | `tests/test_expense_reference_data.py`, `tests/test_rut_tien_co_phieu.py` |

**Bảng dữ liệu**

| Bảng | Truy cập | Mục đích |
|---|---|---|
| `investment_transactions` | Đọc / ghi / sửa / xóa | Đọc toàn bộ giao dịch để tổng hợp sự kiện dòng tiền (gồm các kênh đầu tư và dòng Tiền mặt); ghi/sửa/xóa dòng `category = 'Tiền mặt'` với `action` `Nạp tiền` hoặc `Rút tiền`; với dòng `Nạp tiền` lưu `cash_source` = Nguồn gốc tiền và `cash_purpose` = Nạp vào (`Tài khoản ngân hàng` / `Thẻ tín dụng` / `Tiền mặt`); xóa dòng đồng bộ liên kết khi cần; dọn dòng đầu tư giả đã tạo trước đây. |
| `cash_flow_transactions` | Đọc / ghi / sửa / xóa | Lưu metadata đồng bộ theo cùng `id` với dòng Tiền mặt (`flow_type`, `source_category`, `source_account`, `action_label`, `amount`, `sync_to_expense`, `linked_investment_id`); đọc `sync_to_expense` khi tổng hợp sự kiện. |
| `expense_transactions` | Ghi / xóa (gián tiếp) | Khi tạo Rút tiền Tiền mặt có mục đích `Chi tiêu - Tiền Mặt` hoặc `Chi Tiêu - Tài Khoản NH` (tương thích `Chi tiêu` cũ), tự chèn bản ghi thu nhập vào Chi tiêu (`record_type = 'income'`, `category = 'Nạp tiền'`, `tx_group = 'Nạp tiền'`, `payment_source = 'Ví tiền mặt'` hoặc `'Tài khoản ngân hàng'` theo mục đích rút, `title = 'Rút tiền cho Chi tiêu'`, `linked_cash_flow_id = id dòng Nguồn tiền`); xóa bản ghi Chi tiêu liên kết khi sửa/xóa giao dịch Nguồn tiền. |
| `expense_reference_data` | Đọc | Đọc danh sách `fund_source` và `withdraw_purpose` để hiển thị lựa chọn Nguồn gốc tiền / Mục đích rút; danh sách Nạp vào (`Tài khoản ngân hàng`, `Thẻ tín dụng`, `Tiền mặt`) lấy từ hằng số `cash.NAP_VAO` và trả trong `meta.nap_vao`. |
| `cross_ledger_sync_dismissals` | Có tham chiếu trong mã | Có hàm đọc và nhánh ghi nhận bỏ qua đồng bộ dự phòng trong `cash.py`; luồng thực tế chủ yếu do Chi tiêu đọc/ghi. |

**Ghi chú**

- Bảng/view `v_cash_pool_summary` được định nghĩa trong `docs/Cau_truc_table.md` nhưng mã ứng dụng hiện tại không truy vấn trực tiếp.
- Nguồn tiền cũng là nơi khởi tạo bản ghi thu nhập sang Chi tiêu khi rút tiền mục đích `Chi tiêu` (đồng bộ một chiều qua `linked_cash_flow_id`, và Chi tiêu có kiểm tra ngược số dư Nguồn tiền khi sửa/xóa).

### 2.4 Chi tiêu

**Lối vào và API**

- Trang đầy đủ: `GET /sodautu/chi-tieu/` (`chitieu.trang_chu`).
- Nhúng trong Sổ đầu tư: `/sodautu/chi-tieu/?embed=1` qua iframe `#chitieu-frame` (mục `Thu chi > Chi tiêu`, `data-view="chi-tieu"`).
- API trong `chitieu.py`:
  - `GET /sodautu/chi-tieu/api/data`
  - `POST /sodautu/chi-tieu/api/records`
  - `PATCH`, `PUT /sodautu/chi-tieu/api/records/<id>`
  - `DELETE /sodautu/chi-tieu/api/records/<id>`
  - `PUT`, `POST /sodautu/chi-tieu/api/budget` (API cũ, giao diện hiện tại không gọi)

**Tệp sử dụng**

| Nhóm | Tệp |
|---|---|
| Giao diện | `templates/quanlychitieu.html` |
| JS/CSS nghiệp vụ | `static/expense.js`, `static/expense.css` |
| CSS dùng chung | `static/ledger.css` |
| Backend | `chitieu.py`, `db_connection.py` |
| Dùng chung | `app.py`, `auth.py`, `static/theme.js`, `static/theme.css`, `static/rail-nav.js`, `static/number-input.js`, `static/vendor/flatpickr.min.js`, `static/date-picker.js`, `static/vendor/flatpickr.min.css`, `static/favicon.svg` |
| Trang cha nhúng iframe | `templates/sodautu.html`, `static/ledger.js` |
| Dữ liệu tham chiếu | `db/expense_reference_data.sql` |
| Kiểm thử liên quan | `tests/test_expense_reference_data.py` |

**Bảng dữ liệu**

| Bảng | Truy cập | Mục đích |
|---|---|---|
| `expense_transactions` | Đọc / ghi / sửa / xóa | Lưu và hiển thị toàn bộ giao dịch Chi tiêu (`income`, `expense`, `transfer_invest`): ngày, nhóm chi, danh mục, nguồn tiền, nội dung, số tiền, ghi chú, `linked_cash_flow_id`. |
| `expense_reference_data` | Đọc | Đọc danh mục, nhóm, nguồn tiền và `default_group` / `record_type` / thứ tự hiển thị cho bộ lọc, form thêm/sửa và kiểm tra hợp lệ. |
| `investment_transactions` | Đọc / ghi / xóa | Đọc các khoản `Rút tiền` kênh `Tiền mặt` có `cash_purpose` là `Chi tiêu - Tiền Mặt` hoặc `Chi Tiêu - Tài Khoản NH` (tương thích `Chi tiêu` cũ) để tính ngân sách chi tiêu; đọc dòng Tiền mặt để kiểm tra số dư Nguồn tiền khi sửa/xóa danh mục `Rút tiền về Nguồn tiền`; ghi/upsert/xóa dòng Tiền mặt `action = 'Nạp tiền'` có `linked_expense_id` cho các khoản `Chuyển đầu tư` hoặc `Rút tiền về Nguồn tiền`. |
| `cash_flow_transactions` | Đọc / xóa | Đọc các dòng có `sync_to_expense = false` để không tạo lại bản ghi Chi tiêu tương ứng; xóa metadata liên kết khi xóa bản ghi Chi tiêu có `linked_cash_flow_id`. |
| `cross_ledger_sync_dismissals` | Đọc / ghi | Đọc các mã đã đánh dấu bỏ qua (`source_ledger = 'cash_flow'` hoặc `'expense'`) để tránh tạo lại bản ghi đồng bộ đã xóa; ghi `source_ledger = 'cash_flow'` khi xóa bản ghi đồng bộ từ Nguồn tiền. |
| `expense_monthly_budgets` | Đọc / ghi (API cũ) | Đọc trong `/api/data` (`budgets`) và ghi qua `/api/budget`; giao diện hiện tại tính chỉ báo ngân sách từ các khoản Rút tiền mục đích `Chi tiêu` của `investment_transactions`, không dùng bảng này để hiển thị. |

**Ghi chú**

- `expense_transactions` là bảng nghiệp vụ chính; mọi thao tác thêm/sửa/xóa đều thực hiện qua `chitieu.py`.
- View `v_expense_monthly_summary` có trong tài liệu cấu trúc bảng nhưng mã hiện tại không truy vấn trực tiếp.
- Khi lưu/xóa giao dịch trong iframe, `expense.js` gửi `expense-changed` và `source-money-changed` cho trang cha; trang cha nạp lại dữ liệu và làm mới iframe Nguồn tiền.

## 3. Ma trận bảng dữ liệu theo menu

| Bảng | Cổ phiếu | Tiết kiệm | Nguồn tiền | Chi tiêu | Ghi chú |
|---|---|---|---|---|---|
| `investment_transactions` | Có (đọc/ghi) | Có (đọc/ghi) | Có (đọc/ghi) | Có (đọc/ghi) | Bảng giao dịch đa kênh; `category` phân biệt Cổ phiếu, Tiết kiệm, Tiền mặt... |
| `stock_market_prices` | Có (đọc/ghi) | Không dùng cho nghiệp vụ | Không | Không | Riêng kênh Cổ phiếu; `/sodautu/api/data` vẫn trả kèm khi mở màn Sổ đầu tư. |
| `cash_flow_transactions` | Có (ghi/xóa metadata khi Rút tiền CP) | Không | Có (đọc/ghi) | Có (đọc/xóa metadata liên kết) | Metadata đồng bộ dòng tiền. |
| `expense_transactions` | Không | Không | Có (ghi/xóa đồng bộ) | Có (đọc/ghi) | Bảng chính của Chi tiêu. |
| `expense_reference_data` | Không | Không | Có (đọc `fund_source`, `withdraw_purpose`) | Có (đọc) | Danh mục dùng chung cho Nguồn tiền và Chi tiêu. |
| `expense_monthly_budgets` | Không | Không | Không | Có (API cũ) | UI hiện không dùng để tính ngân sách. |
| `cross_ledger_sync_dismissals` | Không | Không | Có tham chiếu dự phòng | Có (đọc/ghi) | Chống tạo lại bản ghi đồng bộ đã xóa. |
| `users` | Gián tiếp | Gián tiếp | Gián tiếp | Gián tiếp | Đăng nhập/phiên (`app.py`, `auth.py`): cột `username`, `password_hash`, `status`, `last_login_at`; ngoài phạm vi 4 menu. |

### View định nghĩa trong SQL nhưng chưa được mã truy vấn trực tiếp

- `v_stock_pnl_report`: phục vụ báo cáo lời lỗ cổ phiếu theo hướng SQL; mã hiện tại dùng `/api/data` và tính toán phía giao diện/tài liệu.
- `v_cash_pool_summary`: tổng hợp dòng tiền; `cash.py` tự tính toán từ dữ liệu đọc được.
- `v_expense_monthly_summary`: tổng hợp chi tiêu theo tháng; `chitieu.py` tự tính toán.

## 4. Tệp SQL và tài liệu cấu trúc liên quan

| Tệp | Nội dung liên quan |
|---|---|
| `docs/Cau_truc_table.md` | Mô tả cấu trúc các bảng gốc: `investment_transactions`, `stock_market_prices`, `cash_flow_transactions`, `expense_transactions`, `expense_reference_data`, `expense_monthly_budgets`, `cross_ledger_sync_dismissals` và các view. Lưu ý tài liệu này chưa cập nhật một số cột bổ sung trong `db/*.sql`. |
| `db/expense_reference_data.sql` | Tạo/chuẩn hóa `expense_reference_data` và dữ liệu mẫu; thêm `investment_transactions.linked_cash_flow_id`; bỏ CHECK cũ của `expense_transactions`; đổi nhóm `Thu nhập` thành `Nạp tiền`. |
| `db/them_cot_use_cash.sql` | Thêm cột `investment_transactions.use_cash`. |
| `db/them_cot_actual_interest.sql` | Thêm cột `investment_transactions.actual_interest`. |
| `db/them_cot_due_date.sql` | Thêm cột `investment_transactions.due_date`. |
| `db/them_cot_settlement_status.sql` | Thêm cột `investment_transactions.settlement_status`. |
| `db/them_cot_settlement_date.sql` | Thêm cột `investment_transactions.settlement_date`. |
| `db/bao_mat_dang_nhap.sql` | Liên quan bảng `users` và bảo mật đăng nhập (không thuộc 4 menu). |
| `specs/spec-menu-chi-tieu.md` | Đặc tả chức năng menu Chi tiêu. |

## 5. Điểm cần lưu ý khi chỉnh sửa

1. **Cổ phiếu và Tiết kiệm dùng chung giao diện/màn Sổ đầu tư** (`sodautu.py`, `sodautu.html`, `ledger.js`): backend nghiệp vụ và route riêng đã tách sang `kdt_cophieu.py` (Cổ phiếu) và `kdt_tietkiem.py` (Tiết kiệm), `sodautu.py` giữ route/CRUD dùng chung; mọi thay đổi phải kiểm tra điều kiện `category` để không ảnh hưởng kênh còn lại.
2. **Nguồn tiền và Chi tiêu vừa là trang độc lập, vừa là iframe trong Sổ đầu tư**: cần kiểm tra cả chế độ thường và `?embed=1`, đồng bộ giao diện Sáng/Tối và thông báo `postMessage`.
3. **Đồng bộ hai chiều** tập trung ở `chitieu.py` (`dong_bo_hai_chieu`) và các hàm đồng bộ trong `cash.py`, `kdt_cophieu.py`, `sodautu.py`; thay đổi dữ liệu ở một menu có thể ảnh hưởng bảng của menu khác.
4. **Bảng cũ / dự phòng**: `expense_monthly_budgets`, `/api/budget`, các view SQL và `cross_ledger_sync_dismissals` trong Nguồn tiền không phải luồng chính hiện tại nhưng vẫn tồn tại trong mã/dữ liệu.
