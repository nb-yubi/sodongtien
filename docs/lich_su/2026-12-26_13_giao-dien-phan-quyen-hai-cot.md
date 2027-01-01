# Điều chỉnh giao diện Phân quyền hệ thống theo bố cục 2 cột (ảnh mẫu)

- **Thời gian:** 2026-12-26 13:10
- **Loại:** Điều chỉnh UI
- **Tệp liên quan:** `templates/phanquyen.html`, `static/phanquyen.css`, `static/phanquyen.js`
- **Trạng thái:** Hoàn tất

## Yêu cầu (nguyên văn)

> menu phân quyền bạn điều chỉnh lại UI như hình này giúp tôi [ảnh mẫu: 4 thẻ thống kê; cột trái danh sách tài khoản; cột phải chi tiết tài khoản + ma trận quyền + nút Lưu phân quyền]

## 1. Trước khi sửa

Bố cục cũ xếp dọc: 4 thẻ KPI (`Tổng tài khoản`, `Đang hoạt động`, `Đang tạm ngưng`, `Menu & quyền thao tác`) → thanh tra tìm + lọc vai trò → bảng danh sách tài khoản đầy đủ cột → ma trận quyền nằm riêng bên dưới → nhật ký.

```html
    <section class="pq-stats" aria-label="Thống kê phân quyền">
      <article class="pq-stat">
        <span class="pq-stat__label">Tổng tài khoản</span>
        <strong class="pq-stat__value" id="kpi-total">—</strong>
        <span class="pq-stat__meta" id="kpi-total-meta">Tài khoản trong hệ thống</span>
      </article>
      ...
    </section>

    <section class="pq-toolbar" aria-label="Tra tìm tài khoản">...</section>

    <section class="pq-panel">
      <div class="pq-panel__head">...<h2>Danh sách tài khoản</h2>...</div>
      <div class="pq-table-wrap">
        <table class="pq-table" id="pq-users-table">
          <thead>
            <tr>
              <th>Tài khoản</th><th>Họ tên / Email</th><th>Vai trò</th><th>Trạng thái</th>
              <th>Đăng nhập cuối</th><th>Menu thấy</th><th class="ta-c">Thao tác</th>
            </tr>
          </thead>
          <tbody id="pq-users-body"></tbody>
        </table>
      </div>
    </section>

    <section class="pq-panel" id="pq-matrix-panel" hidden>...</section>
```

```css
.pq-stats { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 14px; }
.pq-stat {
  position: relative;
  display: flex;
  flex-direction: column;
  gap: 4px;
  padding: 16px 18px;
  ...
}
.pq-stat::before { content: ""; position: absolute; inset: 0 auto 0 0; width: 3px; background: var(--primary); }
```

## 2. Sau khi sửa

### Tầng thống kê (4 thẻ, icon bên phải)

`templates/phanquyen.html`:

```html
    <section class="pq-stats" aria-label="Thống kê phân quyền">
      <article class="pq-stat">
        <div class="pq-stat__info">
          <span class="pq-stat__label">Tổng tài khoản</span>
          <strong class="pq-stat__value" id="kpi-total">—</strong>
        </div>
        <span class="pq-stat__icon pq-stat__icon--primary" aria-hidden="true">...svg...</span>
      </article>
      <article class="pq-stat pq-stat--ok">
        <div class="pq-stat__info">
          <span class="pq-stat__label">Đang hoạt động</span>
          <strong class="pq-stat__value" id="kpi-active">—</strong>
        </div>
        <span class="pq-stat__icon pq-stat__icon--ok" aria-hidden="true">...svg...</span>
      </article>
      <article class="pq-stat pq-stat--warn">
        <div class="pq-stat__info">
          <span class="pq-stat__label">Đã ngừng dùng</span>
          <strong class="pq-stat__value" id="kpi-inactive">—</strong>
        </div>
        <span class="pq-stat__icon pq-stat__icon--danger" aria-hidden="true">...svg...</span>
      </article>
      <article class="pq-stat pq-stat--accent">
        <div class="pq-stat__info">
          <span class="pq-stat__label">Quản trị viên</span>
          <strong class="pq-stat__value" id="kpi-admin">—</strong>
        </div>
        <span class="pq-stat__icon pq-stat__icon--warn" aria-hidden="true">...svg...</span>
      </article>
    </section>
```

### Bố cục 2 cột: danh sách tài khoản | chi tiết + ma trận

```html
    <div class="pq-layout">
      <aside class="pq-card pq-side" aria-label="Danh sách tài khoản">
        <div class="pq-side__head">
          <h2>Tài khoản đăng nhập</h2>
          <span class="pq-side__count" id="pq-user-count">—</span>
        </div>
        <div class="pq-side__filters">
          <div class="pq-search">
            <input type="search" id="pq-search" placeholder="Tìm @username hoặc tên..." autocomplete="off" aria-label="Tìm tài khoản">
          </div>
          <select id="pq-status-filter" aria-label="Lọc trạng thái">
            <option value="">Tất cả</option>
            <option value="active">Đang hoạt động</option>
            <option value="inactive">Ngừng dùng</option>
          </select>
        </div>
        <div class="pq-user-list" id="pq-user-list" role="listbox" aria-label="Tài khoản"></div>
        <div class="pq-side__actions">
          <button class="btn btn--primary btn--sm" id="pq-open-create" type="button" hidden>+ Thêm tài khoản</button>
          <button class="btn btn--ghost btn--sm" id="pq-export-btn" type="button" hidden>Xuất CSV</button>
          <button class="btn btn--ghost btn--sm" id="pq-reload-btn" type="button">Tải lại</button>
        </div>
      </aside>

      <section class="pq-card pq-detail" id="pq-detail" aria-label="Cấu hình phân quyền">
        <div class="pq-detail__empty" id="pq-detail-empty">Chọn một tài khoản ở danh sách bên trái để xem và cấu hình quyền.</div>
        <div id="pq-detail-body" hidden>
          <header class="pq-detail__head">
            <span class="pq-avatar" id="pq-detail-avatar" aria-hidden="true">—</span>
            <div class="pq-detail__who">
              <div class="pq-detail__name-row">
                <h2 id="pq-detail-name">—</h2>
                <span class="pq-detail__username" id="pq-detail-username">—</span>
              </div>
              <p class="pq-detail__meta">Last login: <span class="mono" id="pq-detail-lastlogin">—</span></p>
            </div>
            <div class="pq-detail__actions">
              <button class="btn btn--ghost btn--sm" id="pq-btn-status" type="button">Ngừng dùng</button>
              <button class="btn btn--ghost btn--sm" id="pq-btn-edit" type="button">Sửa thông tin</button>
              <button class="btn btn--ghost btn--sm" id="pq-btn-reset" type="button">Đặt lại mật khẩu</button>
            </div>
          </header>

          <div class="pq-detail__roles">
            <label class="pq-inline-field" for="pq-role-select">
              <span>Nhóm quyền:</span>
              <select id="pq-role-select">...</select>
            </label>
            <div class="pq-detail__roles-right">
              <select id="pq-copy-select" aria-label="Sao chép quyền từ tài khoản khác">
                <option value="">Sao chép quyền từ...</option>
              </select>
              <button class="btn btn--ghost btn--sm" id="pq-apply-btn" type="button">Áp dụng</button>
            </div>
          </div>

          <div class="pq-matrix-wrap">
            <table class="pq-matrix">
              <thead id="pq-matrix-head"></thead>
              <tbody id="pq-matrix-body"></tbody>
            </table>
          </div>

          <footer class="pq-detail__foot">
            <span class="pq-detail__status" id="pq-matrix-status">Sẵn sàng cấu hình phân quyền</span>
            <button class="btn btn--primary btn--sm" id="pq-matrix-save" type="button">Lưu phân quyền</button>
          </footer>
        </div>
      </section>
    </div>
```

CSS chính (`static/phanquyen.css`):

```css
.pq-stats { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 14px; }
.pq-stat {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 14px 18px;
  background: var(--surface-lowest);
  border: 1px solid var(--outline-variant);
  border-radius: var(--r);
}
.pq-stat--ok .pq-stat__value { color: var(--success); }
.pq-stat--warn .pq-stat__value { color: var(--error); }
.pq-stat--accent .pq-stat__value { color: var(--warning); }

.pq-layout {
  display: grid;
  grid-template-columns: 320px minmax(0, 1fr);
  gap: 16px;
  align-items: start;
}
.pq-card {
  background: var(--surface-lowest);
  border: 1px solid var(--outline-variant);
  border-radius: var(--r);
  overflow: hidden;
}
.pq-detail [hidden] { display: none !important; }
```

### Hành vi mới (`static/phanquyen.js`)

- Danh sách tài khoản dạng dòng chọn được (tên + `@username` + nhãn trạng thái `HOẠT ĐỘNG`/`NGỪNG DÙNG`), bấm để chọn; tự chọn tài khoản đầu tiên khi tải trang.
- Khối chi tiết hiển thị: chữ cái đầu tên, họ tên + `@username`, `Last login`, nút `Ngừng dùng`/`Kích hoạt`, `Sửa thông tin`, `Đặt lại mật khẩu` (ẩn khi không có quyền sửa; ẩn nút trạng thái với chính mình).
- `Nhóm quyền` (Quản trị viên (Full)/Biên tập/Chỉ xem/Tùy chỉnh) + `Sao chép quyền từ...` + `Áp dụng`:
  - Chọn tài khoản cần sao chép → bấm `Áp dụng` sẽ đổ quyền của tài khoản đó vào ma trận (chưa lưu), báo "bấm Lưu phân quyền để lưu".
  - Đổi nhóm quyền → bấm `Áp dụng` sẽ cập nhật `role_preset`; với Biên tập/Chỉ xem đồng thời áp mẫu quyền tương ứng.
- Ô tích thay đổi → đánh dấu dòng `is-dirty`, thanh trạng thái "Có thay đổi chưa lưu"; bấm `Lưu phân quyền` để lưu toàn bộ ma trận (giữ nguyên API cũ).
- Cột ma trận hiển thị theo đúng thứ tự: `Thấy menu`, `Xem`, `Thêm mới`, `Chỉnh sửa`, `Xóa`, `Xuất file`; mỗi menu có icon riêng.
- Nhật ký thao tác giữ nguyên bên dưới (bảng + nút Xem thêm).
- Tăng phiên bản cache: `phanquyen.css?v=202612260300`, `phanquyen.js?v=202612260300`.

## 3. Kiểm tra

- `node --check static/phanquyen.js`: đạt; `py_compile phanquyen.py app.py`: đạt.
- Flask test client (`pb.ngocbich`): `GET /phan-quyen/` 200 (có `.pq-layout`, `#pq-user-list`, `#kpi-admin`, `#pq-matrix-body`); `/phan-quyen/?embed=1` 200 có `page-embed`; `GET /phan-quyen/api/data` trả `ok: true` (2 tài khoản, 5 menu).
- Kiểm tra trình duyệt headless (giao diện tối, tài khoản `pb.ngocbich`): 4 thẻ thống kê (2/2/0/0), danh sách 2 tài khoản, ma trận 5 dòng, không tràn ngang, không lỗi console/network; mở từ thanh điều hướng thì `body.page-embed`, thanh trên cùng ẩn, thanh điều hướng trái vẫn hiển thị và mục `PHÂN QUYỀN HỆ THỐNG` được chọn.
