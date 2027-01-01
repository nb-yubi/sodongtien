# Phân quyền người dùng, menu theo quyền và cách ly dữ liệu theo tài khoản

- **Thời gian:** 2026-12-26 09:30
- **Loại:** UI mới + logic + dữ liệu
- **Tệp liên quan:** `phanquyen.py`, `app.py`, `sodautu.py`, `kdt_cophieu.py`, `kdt_tietkiem.py`, `cash.py`, `chitieu.py`, `bc_banggia.py`, `templates/phanquyen.html`, `templates/index.html`, `templates/sodautu.html`, `templates/quanlydongtien.html`, `templates/quanlychitieu.html`, `templates/baocaoloilocophieu.html`, `templates/bc_banggia.html`, `templates/khong_co_quyen.html`, `templates/doi_mat_khau.html`, `static/phanquyen.css`, `static/phanquyen.js`, `static/ledger.js`, `static/cashflow.js`, `static/expense.js`, `static/pnl-report.js`, `static/bc_banggia.js`, `db/them_cot_chu_so_huu_va_phan_quyen.sql`
- **Trạng thái:** Hoàn tất (chờ người dùng chạy SQL bổ sung cột `owner_username` để bật cách ly dữ liệu thật)

## Yêu cầu (nguyên văn)

> bạn đã đọc xong cấu trúc table thì tạo cho tôi một UI này và các menu dựa vào phân quyền này để thao tác và còn thêm chức năng, tài khoản nào tạo dữ liệu nào thì chỉ có tài khoản đó thấy được thôi, nếu table cần thêm cột thì báo cho tôi biết

## 1. Nội dung hiện tại (trước khi sửa)

- Chưa có màn hình Phân quyền người dùng; vào thẳng `/index` rồi `/sodautu/`, mọi tài khoản đăng nhập đều thấy toàn bộ menu và toàn bộ dữ liệu.
- `templates/index.html` chỉ là danh sách liên kết tĩnh không phụ thuộc quyền:

```html
  <main class="workspace">
    <span class="badge">Đã đăng nhập</span>
    <h1>Xin chào, Nguyễn ...</h1>
    <p class="workspace__lead">...</p>
    <div class="grid-3">
      <section class="card">... Sổ giao dịch ...</section>
      ...
    </div>
  </main>
```

- `templates/sodautu.html` — nhóm menu `Thu chi` và `Báo cáo` hiện cố định cho mọi tài khoản:

```html
      <div class="rail__nav" data-rail-nav>
        ...
        <div class="rail__children is-open" id="rail-con-thu-chi" data-rail-children>
          <button class="rail__item" type="button" data-view="nguon-tien"><span>Nguồn tiền</span></button>
          <button class="rail__item" type="button" data-view="chi-tieu"><span>Chi tiêu</span></button>
        </div>
      </div>
```

```html
    <div class="rail__group" aria-label="Báo cáo">
      ...
          <a class="rail__item" href="{{ url_for('sodautu.bao_cao_loi_lo') }}" data-report-view="stock"><span>Cổ phiếu</span></a>
          <a class="rail__item" href="{{ url_for('bc_banggia.trang_chu') }}"><span>Bảng giá</span></a>
    </div>
```

- Các bảng dữ liệu nghiệp vụ `investment_transactions`, `cash_flow_transactions`, `expense_transactions`, `expense_monthly_budgets` chưa có cột `owner_username`; mọi truy vấn đọc toàn bộ bảng, không lọc theo tài khoản tạo.
- API thêm/sửa/xóa của các module dữ liệu không kiểm tra quyền; nút thao tác trên giao diện luôn hiện.
- Bảng `system_menus`, `user_menu_permissions`, `user_audit_logs` đã tồn tại nhưng trống.

## 2. Nội dung sau khi sửa

### 2.1. Màn hình Phân quyền người dùng mới — `/phan-quyen/`

- `phanquyen.py`: blueprint `phanquyen` gồm:
  - `GET /phan-quyen/` (trang UI), `GET /phan-quyen/api/data`, `GET /phan-quyen/api/export` (CSV).
  - `POST /phan-quyen/api/users` tạo tài khoản; `PATCH/PUT /phan-quyen/api/users/<id>` sửa thông tin/trạng thái/vai trò; `PUT/POST /phan-quyen/api/users/<id>/permissions` lưu ma trận quyền; `POST /phan-quyen/api/users/<id>/reset-password` đặt lại mật khẩu.
  - Mỗi route được bảo vệ bằng `@yeu_cau_quyen("user-permissions", "view|create|edit|...")`.
  - Ghi `user_audit_logs` cho `CREATE_USER`, `UPDATE_PERMISSIONS`, `SUSPEND`, `REACTIVATE`, `RESET_PASSWORD`; ghi `LOGIN` khi đăng nhập.
  - `role_preset = 'admin'` được toàn quyền mọi menu; vai trò `viewer`/`editor`/`custom` dùng ma trận đã lưu hoặc mẫu vai trò khi chưa có dòng quyền.
  - Context processor cung cấp `quyen`, `menu_duoc_thay`, `nguoi_dung`, `nguoi_dung_ten`, `nguoi_dung_ho_ten` cho mọi template.
- UI 3 tầng theo `DESIGN.md` (`templates/phanquyen.html`, `static/phanquyen.css`, `static/phanquyen.js`):
  - **Tầng thống kê:** 4 thẻ KPI — Tổng tài khoản, Đang hoạt động, Đang tạm ngưng, Menu & quyền thao tác.
  - **Tầng tra tìm:** ô tìm theo tài khoản/họ tên/email/ghi chú; lọc trạng thái; lọc vai trò; nút Tải lại.
  - **Tầng thao tác:** bảng tài khoản (tài khoản, họ tên/email, vai trò, trạng thái, đăng nhập cuối, số menu thấy, thao tác); hộp thoại thêm/sửa tài khoản; hộp thoại đặt lại mật khẩu; ma trận 6 quyền × 5 menu (`Thấy menu`, `Xem`, `Thêm mới`, `Chỉnh sửa`, `Xóa`, `Xuất dữ liệu`); bảng nhật ký thao tác; nút Xuất CSV.
  - Nút `+ Thêm tài khoản` chỉ hiện khi có `can_create`; nút `Xuất CSV` chỉ hiện khi có `can_export`; nút Sửa/Mật khẩu/Tạm ngưng và Lưu quyền chỉ hiện khi có `can_edit`.

### 2.2. Menu và thao tác theo phân quyền

- `templates/index.html`: sau khi đăng nhập hiển thị các thẻ menu theo `menu_duoc_thay` (chỉ menu có `can_see_menu` và `can_view`), thêm nút `Đổi mật khẩu` và `Đăng xuất` có CSRF.

```html
    {% if menu_duoc_thay %}
    <div class="grid-3">
      {% for m in menu_duoc_thay %}
      <section class="card">
        <h2 class="card__title">{{ m.menu_name }}</h2>
        <p class="card__text">{{ m.mo_ta_ngan or m.description or '' }}</p>
        <p style="margin-top:14px"><a class="btn btn--primary" href="{{ m.href }}">Mở {{ m.menu_name }}</a></p>
      </section>
      {% endfor %}
    </div>
    {% else %}
    <section class="card">
      <h2 class="card__title">Chưa được cấp quyền</h2>
      <p class="card__text">Tài khoản của bạn chưa có menu nào được xem. Vui lòng liên hệ quản trị viên để được cấp quyền.</p>
    </section>
    {% endif %}
```

- `templates/sodautu.html`: nhóm `Thu chi` chỉ hiện khi có quyền `cash-flow` hoặc `expense-manager`; từng mục `Nguồn tiền` / `Chi tiêu` hiện theo quyền tương ứng; nhóm `Báo cáo` chỉ hiện khi có quyền `stock-pnl-report`; inject `window.LEDGER_QUYEN` và `window.LEDGER_QUYEN_BAO_CAO`.

```html
      {% if (q_cash.get('can_see_menu') and q_cash.get('can_view')) or (q_expense.get('can_see_menu') and q_expense.get('can_view')) %}
      ...
          {% if q_cash.get('can_see_menu') and q_cash.get('can_view') %}
          <button class="rail__item" type="button" data-view="nguon-tien"><span>Nguồn tiền</span></button>
          {% endif %}
          {% if q_expense.get('can_see_menu') and q_expense.get('can_view') %}
          <button class="rail__item" type="button" data-view="chi-tieu"><span>Chi tiêu</span></button>
          {% endif %}
      ...
      {% endif %}
```

- Các template độc lập `quanlydongtien.html`, `quanlychitieu.html`, `baocaoloilocophieu.html`, `bc_banggia.html`: ẩn/hiện liên kết thanh điều hướng theo quyền tương ứng và inject `CASH_QUYEN`, `EXPENSE_QUYEN`, `PNL_QUYEN`, `BC_QUYEN`.
- JS ẩn nút thao tác không có quyền (`can_create`/`can_edit`/`can_delete`):
  - `static/ledger.js`: ẩn `+ Thêm giao dịch`, `Rút tiền CP`, nút `Sửa`/`Xóa` từng dòng, nút `Làm mới giá` theo quyền `investment-ledger` và `stock-pnl-report`.
  - `static/cashflow.js`: ẩn nút `+ Thêm giao dịch`, nút `Sửa`/`Xóa` từng dòng không đồng bộ.
  - `static/expense.js`: ẩn nút `+ Thêm khoản chi`, nút `Sửa`/`Xóa` từng dòng.
  - `static/pnl-report.js`: ẩn `Làm mới giá`, chặn sửa giá thủ công khi không có `can_edit`.
  - `static/bc_banggia.js`: ẩn nút xóa mã khi không có `can_edit`.

### 2.3. Kiểm soát quyền phía máy chủ

- `sodautu.py`: `/`, `/api/data` yêu cầu `investment-ledger` `view`; thêm giao dịch yêu cầu `create`; sửa `edit`; xóa `delete`.
- `kdt_cophieu.py`: báo cáo lời lỗ yêu cầu `stock-pnl-report` `view`; làm mới giá, nhập giá thủ công, đọc giá phiên trước yêu cầu `view`/`edit` tương ứng; API giá không có quyền trả 403.
- `kdt_tietkiem.py`: sửa lãi thực lãnh yêu cầu `investment-ledger` `edit`.
- `cash.py`: trang/API dữ liệu `cash-flow` `view`; thêm `create`; sửa `edit`; xóa `delete`.
- `chitieu.py`: trang/API dữ liệu `expense-manager` `view`; thêm `create`; sửa và ngân sách `edit`; xóa `delete`.
- `bc_banggia.py`: trang/API dữ liệu/tính giá `stock-pnl-report` `view`.
- `app.py`: chặn chưa đăng nhập ở `/sodautu`, `/phan-quyen`, `/index`, `/doi-mat-khau`; buộc đổi mật khẩu khi `must_change_password`; thêm `/doi-mat-khau`; ghi nhật ký `LOGIN`; `/logout` yêu cầu CSRF; thêm `/phan-quyen` vào no-cache.
- Không đủ quyền: API trả JSON `{"ok": false, "error": "Bạn không có quyền thực hiện thao tác này."}` (403); trang trả `templates/khong_co_quyen.html` (403).

### 2.4. Cách ly dữ liệu theo tài khoản tạo

- `phanquyen.py` cung cấp `co_cot_chu(bang)`, `chu_so_huu_hien_tai()`, `loc_chu(query, bang)`, `gan_chu(row, bang)`, `la_chu(row, bang)`:
  - Đọc dữ liệu: mọi truy vấn đọc trên `investment_transactions`, `cash_flow_transactions`, `expense_transactions`, `expense_monthly_budgets` đều lọc `owner_username = <tài khoản đang đăng nhập>` khi cột đã tồn tại.
  - Ghi dữ liệu mới: tự gán `owner_username` = tài khoản đang đăng nhập (khi cột đã tồn tại).
  - Sửa/xóa: kiểm tra bản ghi thuộc chính tài khoản đang đăng nhập; không thuộc thì trả 404 (API) hoặc `LookupError`.
  - Khi cột `owner_username` chưa tồn tại: các hàm bỏ qua lọc/gán an toàn để ứng dụng không lỗi; dữ liệu dùng chung như cũ cho tới khi chạy SQL.
- Bảng dùng chung không gắn chủ: `stock_market_prices`, `expense_reference_data`, `cross_ledger_sync_dismissals`, `users`, `system_menus`, `user_menu_permissions`, `user_audit_logs`.
- Dữ liệu đồng bộ chéo giữa các module (rút đầu tư → nguồn tiền → chi tiêu) được gán chủ theo tài khoản thực hiện thao tác.

## 3. Cột / bảng cần thêm vào CSDL

Chi tiết trong `db/them_cot_chu_so_huu_va_phan_quyen.sql` (chạy trong Supabase SQL Editor, an toàn chạy lại nhiều lần):

1. Thêm cột `owner_username VARCHAR(64)` (và index) vào 4 bảng:
   - `investment_transactions`
   - `cash_flow_transactions`
   - `expense_transactions`
   - `expense_monthly_budgets`
2. Đổi khóa chính `expense_monthly_budgets` từ `budget_month` sang `(budget_month, owner_username)` để mỗi tài khoản có hạn mức tháng riêng.
3. Gán dữ liệu cũ chưa có chủ về tài khoản đầu tiên.
4. Bổ sung/đồng bộ 5 menu vào `system_menus` với đường dẫn thật (`/sodautu/`, `/sodautu/bao-cao-loi-lo`, `/sodautu/dong-tien/`, `/sodautu/chi-tieu/`, `/phan-quyen/`); cấp toàn quyền cho tài khoản đầu tiên nếu chưa có dòng phân quyền.

## 4. Kiểm tra

- `py_compile`: `app.py`, `phanquyen.py`, `sodautu.py`, `kdt_cophieu.py`, `kdt_tietkiem.py`, `cash.py`, `chitieu.py`, `bc_banggia.py` — đạt.
- `node --check`: `ledger.js`, `cashflow.js`, `expense.js`, `pnl-report.js`, `bc_banggia.js`, `phanquyen.js` — đạt.
- Flask test client: chưa đăng nhập → 302 về `/login`; đăng nhập `pb.ngocbich` → 200 các trang, `/phan-quyen/api/data` 200, `/phan-quyen/api/export` trả CSV; tài khoản không tồn tại → 403 trang/API và JSON lỗi quyền.
- Đã seed qua Supabase client: 5 menu trong `system_menus` và toàn quyền cho `pb.ngocbich`.
