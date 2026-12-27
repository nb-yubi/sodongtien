# Giao diện Phân quyền 2 tầng: bỏ cột trái, bảng tài khoản + thêm/sửa/xem chi tiết kiểu menu Cổ phiếu

- **Thời gian:** 2026-12-26 20:45
- **Loại:** Điều chỉnh UI
- **Tệp liên quan:** `templates/phanquyen.html`, `static/phanquyen.css`, `static/phanquyen.js`
- **Trạng thái:** Hoàn tất

## Yêu cầu (nguyên văn)

> UI tạo phân quyền điều chỉnh, sẽ có 2 tầng / tầng 1 giữ như hiện tại / tầng 2 sẽ hiển thị tạo dữ liệu tài khoản, hiển thị tất cả các cột cần điền dữ liệu, mỗi dòng có 6 cột, nếu 1 dòng không đủ thì hiển thị xuống dòng.Chức năng thêm , sửa hoặc mũi tên xổ xuống làm giống UI kênh cổ phiếu
>
> (Kèm ảnh chụp màn hình Phân quyền hiện tại, vẽ dấu X đỏ gạch chéo toàn bộ cột trái `Tài khoản đăng nhập` gồm danh sách tài khoản, ô tìm/lọc và nút `+ Thêm tài khoản` / `Xuất CSV` / `Tải lại`; 4 thẻ thống kê phía trên và thẻ chi tiết + ma trận quyền bên phải không bị gạch.)

## 1. Nội dung hiện tại (trước khi sửa)

### `templates/phanquyen.html`

Tầng 1 (4 thẻ thống kê `.pq-stats`) giữ nguyên. Bên dưới là panel thêm/sửa tài khoản dạng tĩnh 4 cột (ô form cũ `#pq-f-*`), sau đó là bố cục 2 cột `.pq-layout`: cột trái `.pq-side` là danh sách tài khoản kiểu `role="listbox"` + tìm/lọc + 3 nút; cột phải `#pq-detail` là chi tiết tài khoản + ma trận quyền (có nút `Sửa thông tin` trên đầu thẻ):

```html
    <!-- Biểu mẫu thêm / sửa tài khoản (cùng thiết kế với biểu mẫu Thêm giao dịch của menu Cổ phiếu) -->
    <section class="panel pq-user-panel" id="pq-user-panel" hidden>
      <div class="panel__head">
        <h2 class="panel__title" id="pq-user-modal-title">Thêm tài khoản</h2>
        <button class="icon-btn" type="button" id="pq-user-panel-close" aria-label="Đóng biểu mẫu">×</button>
      </div>
      <div class="panel__body">
        <form id="pq-user-form" autocomplete="off" novalidate>
          <input type="hidden" id="pq-user-id">
          <div class="form-grid">
            <div class="field">
              <label for="pq-f-username">Tài khoản</label>
              <input id="pq-f-username" type="text" maxlength="64" placeholder="vd: nguyen.van.a" required>
            </div>
            <div class="field">
              <label for="pq-f-fullname">Họ tên</label>
              <input id="pq-f-fullname" type="text" maxlength="120" placeholder="Nguyễn Văn A" required>
            </div>
            <div class="field">
              <label for="pq-f-email">Email (không bắt buộc)</label>
              <input id="pq-f-email" type="email" maxlength="160" placeholder="email@example.com">
            </div>
            <div class="field">
              <label for="pq-f-role">Nhóm quyền</label>
              <select id="pq-f-role">
                <option value="viewer">Chỉ xem — thấy menu, chỉ xem dữ liệu</option>
                <option value="editor">Biên tập — thêm &amp; sửa dữ liệu</option>
                <option value="admin">Quản trị viên — toàn quyền</option>
                <option value="custom">Tùy chỉnh — tự cấp quyền bên dưới</option>
              </select>
            </div>
            <div class="field">
              <label for="pq-f-status">Trạng thái</label>
              <select id="pq-f-status">
                <option value="active">Đang hoạt động</option>
                <option value="inactive">Ngừng dùng</option>
              </select>
            </div>
            <div class="field" id="pq-password-field">
              <label for="pq-f-password">Mật khẩu ban đầu</label>
              <input id="pq-f-password" type="password" minlength="6" placeholder="Tối thiểu 6 ký tự">
            </div>
            <div class="field field--span2">
              <label for="pq-f-note">Ghi chú</label>
              <input id="pq-f-note" type="text" maxlength="255" placeholder="Ghi chú nội bộ (không bắt buộc)">
            </div>
            <div class="field field--span4" id="pq-must-change-wrap">
              <label class="pq-check">
                <input type="checkbox" id="pq-f-must-change">
                <span>Yêu cầu đổi mật khẩu ở lần đăng nhập tới</span>
              </label>
            </div>
          </div>
          <div class="form-actions">
            <button class="btn btn--primary" type="submit" id="pq-user-submit">Lưu tài khoản</button>
            <button class="btn btn--ghost" type="button" data-pq-close-user>Hủy bỏ</button>
            <span class="form-hint" id="pq-user-hint">Tài khoản 3–64 ký tự: chữ, số, dấu chấm, gạch dưới, gạch nối.</span>
          </div>
        </form>
      </div>
    </section>

    <div class="pq-layout">
      <!-- Tầng tra tìm + chọn tài khoản -->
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

      <!-- Tầng thao tác: chi tiết + ma trận quyền -->
      <section class="pq-card pq-detail" id="pq-detail" aria-label="Cấu hình phân quyền">
        <div class="pq-detail__empty" id="pq-detail-empty">Chọn một tài khoản ở danh sách bên trái để xem và cấu hình quyền.</div>
        <div id="pq-detail-body" hidden>
          <header class="pq-detail__head">
            ...
            <div class="pq-detail__actions">
              <button class="btn btn--ghost btn--sm" id="pq-btn-status" type="button">Ngừng dùng</button>
              <button class="btn btn--ghost btn--sm" id="pq-btn-edit" type="button">Sửa thông tin</button>
              <button class="btn btn--ghost btn--sm" id="pq-btn-reset" type="button">Đặt lại mật khẩu</button>
            </div>
          </header>
          ...
        </div>
      </section>
    </div>
```

### `static/phanquyen.css`

```css
/* ==========================================================================
   Bố cục 2 cột: danh sách tài khoản | chi tiết + ma trận quyền
   ========================================================================== */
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

/* ---------------------------- Cột trái: tài khoản ---------------------------- */
.pq-side {
  display: flex;
  flex-direction: column;
}

.pq-side__head { ... }
.pq-side__count { ... }
.pq-side__filters { ... }
.pq-side__filters select,
.pq-inline-field select,
.pq-detail__roles-right select { ... }
.pq-user-list {
  display: flex;
  flex-direction: column;
  border-top: 1px solid var(--outline-variant);
  max-height: 520px;
  overflow-y: auto;
}
.pq-user-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  width: 100%;
  padding: 11px 16px;
  border: 0;
  border-bottom: 1px solid var(--outline-variant);
  border-left: 3px solid transparent;
  background: transparent;
  text-align: left;
  font-family: var(--font-body);
  cursor: pointer;
  transition: background var(--t-fast), border-color var(--t-fast);
}
.pq-side__actions {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  padding: 12px 16px;
  border-top: 1px solid var(--outline-variant);
}

.form-grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 12px;
}
.field--span2 { grid-column: span 2; }
.field--span4 { grid-column: 1 / -1; }
```

### `static/phanquyen.js`

```javascript
  function veDanhSach() {
    var d = state.data || {};
    var ds = nguoiDungSauLoc();
    var box = $('#pq-user-list');
    $('#pq-user-count').textContent = ds.length + '/' + ((d.users || []).length);

    if (!ds.length) {
      box.innerHTML = '<div class="pq-side__empty">Không có tài khoản phù hợp bộ lọc.</div>';
      return;
    }

    box.innerHTML = ds.map(function (u) {
      var id = String(u.id);
      var trangThai = u.status || 'active';
      var active = String(state.nguoiDangChon) === id;
      return '<button type="button" class="pq-user-item' + (active ? ' is-active' : '') + '" data-user-id="' + esc(id) + '"' +
        ' role="option" aria-selected="' + (active ? 'true' : 'false') + '">' +
        '<span class="pq-user-item__info">' +
          '<span class="pq-user-item__name">' + esc(tenDayDu(u)) + '</span>' +
          '<span class="pq-user-item__username">@' + esc(u.username || '') + '</span>' +
        '</span>' +
        '<span class="pq-status pq-status--' + esc(trangThai) + '">' + esc(TRANG_THAI[trangThai] || trangThai) + '</span>' +
        '</button>';
    }).join('');
  }

  function moTaoMoi() {
    if (!coQuyenThaoTac('can_create')) return;
    state.dangSuaId = null;
    $('#pq-user-modal-title').textContent = 'Thêm tài khoản';
    $('#pq-user-submit').textContent = 'Tạo tài khoản';
    $('#pq-user-id').value = '';
    $('#pq-f-username').value = '';
    $('#pq-f-username').disabled = false;
    $('#pq-f-fullname').value = '';
    $('#pq-f-email').value = '';
    $('#pq-f-role').value = 'viewer';
    $('#pq-f-status').value = 'active';
    $('#pq-f-password').value = '';
    $('#pq-password-field').hidden = false;
    $('#pq-f-note').value = '';
    $('#pq-f-must-change').checked = true;
    $('#pq-must-change-wrap').hidden = false;
    hienThiGoiY('');
    moPanelNguoiDung();
    setTimeout(function () { $('#pq-f-username').focus(); }, 20);
  }

  // Sự kiện danh sách cũ: chỉ chọn tài khoản, chưa có mũi tên xem chi tiết / bút chì sửa trong hàng
  $('#pq-user-list').addEventListener('click', function (e) {
    var nut = e.target.closest('[data-user-id]');
    if (!nut) return;
    var id = nut.getAttribute('data-user-id');
    if (String(state.nguoiDangChon) === String(id)) return;
    if (state.dirty && !window.confirm('Có thay đổi chưa lưu. Chuyển sang tài khoản khác?')) return;
    state.dirty = false;
    state.nguoiDangChon = String(id);
    veDanhSach();
    veChiTiet();
  });
```

## 2. Nội dung sau khi sửa

### Bố cục mới (2 tầng)

- **Tầng 1 — Thống kê:** giữ nguyên 4 thẻ KPI `.pq-stats` (`Tổng tài khoản`, `Đang hoạt động`, `Đã ngừng dùng`, `Quản trị viên`).
- **Tầng 2 — Thao tác:** bỏ hẳn cột trái `.pq-side` và bố cục 2 cột `.pq-layout`; dùng toàn bộ chiều ngang:
  1. Panel nội tuyến `#pq-user-panel` để thêm tài khoản (form 6 cột/dòng, thiếu chỗ tự xuống dòng).
  2. Panel bảng tài khoản `.pq-users-panel` full width: thanh tìm kiếm/lọc + `+ Thêm tài khoản`, `Xuất CSV`, `Tải lại`; bảng `#pq-users-table` đủ 8 cột `Tài khoản, Họ tên, Email, Nhóm quyền, Trạng thái, Ghi chú, Đăng nhập cuối, Thao tác`; dưới bảng là dòng đếm `#pq-user-count`.
  3. Thẻ chi tiết + ma trận quyền `#pq-detail` full width phía dưới (giữ nhóm quyền, sao chép quyền, ma trận 5 menu × 6 quyền, lưu phân quyền, đặt lại mật khẩu, ngừng dùng/kích hoạt). Bỏ nút trùng lặp `Sửa thông tin` trên đầu thẻ vì sửa đã chuyển vào bút chì trên từng hàng.
- **Mỗi hàng tài khoản:** nút mũi tên xổ xuống `▼/▲` (`[data-mo-chi-tiet]`) mở hàng `tr.edit-row.detail-row` chỉ đọc (mọi ô `disabled`); nút bút chì (`[data-sua]`) mở hàng `tr.edit-row` sửa nội tuyến với form 6 cột + `Lưu thay đổi`/`Hủy bỏ` (tài khoản bị khóa, không sửa username). Đúng mẫu menu Cổ phiếu.

### `templates/phanquyen.html` (sau khi sửa)

```html
    <!-- Biểu mẫu thêm tài khoản (cùng thiết kế với biểu mẫu Thêm giao dịch của menu Cổ phiếu) -->
    <section class="panel pq-user-panel" id="pq-user-panel" hidden>
      <div class="panel__head">
        <h2 class="panel__title" id="pq-user-modal-title">Thêm tài khoản</h2>
        <button class="icon-btn" type="button" id="pq-user-panel-close" aria-label="Đóng biểu mẫu">×</button>
      </div>
      <div class="panel__body">
        <form id="pq-user-form" autocomplete="off" novalidate>
          <input type="hidden" id="pq-user-id">
          <div id="pq-user-form-fields"></div>
          <div class="form-actions">
            <button class="btn btn--primary" type="submit" id="pq-user-submit">Tạo tài khoản</button>
            <button class="btn btn--ghost" type="button" data-pq-close-user>Hủy bỏ</button>
            <span class="form-hint" id="pq-user-hint">Tài khoản 3–64 ký tự: chữ, số, dấu chấm, gạch dưới, gạch nối.</span>
          </div>
        </form>
      </div>
    </section>

    <!-- Tầng thao tác: thanh tìm kiếm + bảng tài khoản (thêm/sửa/xem chi tiết kiểu menu Cổ phiếu) -->
    <section class="panel pq-users-panel" aria-label="Danh sách tài khoản">
      <div class="pq-toolbar">
        <div class="pq-search">
          <input type="search" id="pq-search" placeholder="Tìm @username, họ tên, email, ghi chú…" autocomplete="off" aria-label="Tìm tài khoản">
        </div>
        <div class="pq-toolbar__filters">
          <select id="pq-status-filter" aria-label="Lọc trạng thái">
            <option value="">Tất cả trạng thái</option>
            <option value="active">Đang hoạt động</option>
            <option value="inactive">Ngừng dùng</option>
          </select>
          <button class="btn btn--primary btn--sm" id="pq-open-create" type="button" hidden>+ Thêm tài khoản</button>
          <button class="btn btn--ghost btn--sm" id="pq-export-btn" type="button" hidden>Xuất CSV</button>
          <button class="btn btn--ghost btn--sm" id="pq-reload-btn" type="button">Tải lại</button>
        </div>
      </div>
      <div class="pq-table-wrap">
        <table class="pq-table pq-users-table" id="pq-users-table">
          <thead>
            <tr>
              <th>Tài khoản</th>
              <th>Họ tên</th>
              <th>Email</th>
              <th>Nhóm quyền</th>
              <th>Trạng thái</th>
              <th>Ghi chú</th>
              <th>Đăng nhập cuối</th>
              <th class="ta-c">Thao tác</th>
            </tr>
          </thead>
          <tbody id="pq-user-list"></tbody>
        </table>
      </div>
      <div class="pq-table-foot"><span id="pq-user-count">—</span></div>
    </section>

    <!-- Tầng thao tác: chi tiết + ma trận quyền của tài khoản đang chọn -->
    <section class="pq-card pq-detail" id="pq-detail" aria-label="Cấu hình phân quyền">
      <div class="pq-detail__empty" id="pq-detail-empty">Chọn một tài khoản trong bảng để xem và cấu hình quyền.</div>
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
            <button class="btn btn--ghost btn--sm" id="pq-btn-reset" type="button">Đặt lại mật khẩu</button>
          </div>
        </header>
        ...
      </div>
    </section>
```

Cache-busting: `phanquyen.css` và `phanquyen.js` đổi từ `?v=202612260330` lên `?v=202612262043`.

### `static/phanquyen.css` (sau khi sửa)

```css
/* ==========================================================================
   Tầng thao tác: thanh tìm kiếm + bảng tài khoản (kiểu menu Cổ phiếu)
   ========================================================================== */
.pq-card {
  background: var(--surface-lowest);
  border: 1px solid var(--outline-variant);
  border-radius: var(--r);
  overflow: hidden;
}

.pq-users-panel { overflow: hidden; }

.pq-toolbar {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 10px;
  padding: 14px 16px;
  border-bottom: 1px solid var(--outline-variant);
}

.pq-search { ... }          /* giữ kiểu ô tìm kiếm cũ */
.pq-search:focus-within { ... }
.pq-search input { ... }

.pq-toolbar__filters {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: flex-end;
  gap: 8px;
  margin-left: auto;
}

.pq-toolbar__filters select,
.pq-inline-field select,
.pq-detail__roles-right select { ... }

.pq-table-foot {
  padding: 10px 16px;
  border-top: 1px solid var(--outline-variant);
  font-size: 12px;
  color: var(--on-surface-variant);
}

.pq-users-table { min-width: 980px; }
.pq-users-table th:last-child,
.pq-users-table td:last-child { text-align: center; }
.pq-users-table tbody tr.pq-user-row { cursor: pointer; }
.pq-users-table tbody tr.pq-user-row.is-active td { background: var(--surface-low); }
.pq-users-table tbody tr.pq-user-row.is-active td:first-child { box-shadow: inset 3px 0 0 var(--primary); }
.pq-users-table tbody tr.pq-user-row.is-editing td { background: rgba(0, 50, 75, 0.04); }
.pq-note-cell { max-width: 220px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.pq-lastlogin { font-size: 12px; white-space: nowrap; }
.pq-users-table .muted { color: var(--on-surface-variant); }

.actions {
  display: flex;
  flex-wrap: nowrap;
  gap: 2px;
  justify-content: center;
  align-items: center;
  white-space: nowrap;
}

.pq-expand-btn { color: var(--primary); }
.icon-btn--sm { width: 24px; height: 24px; font-size: 15px; }
.icon-btn--sm .icon { width: 14px; height: 14px; }

/* --- Sửa / xem chi tiết nội tuyến trong bảng --- */
.edit-row td {
  padding: 0 !important;
  border-bottom: 1px solid var(--outline-variant);
  background: transparent !important;
  text-align: left !important;
}
.edit-card {
  padding: 16px;
  background: var(--surface-low);
  border-left: 3px solid var(--primary);
}
.edit-card__head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 12px;
  font-size: 12px;
  font-weight: 600;
  color: var(--primary);
}
.detail-card { border-left-color: var(--outline); }

/* Biểu mẫu tài khoản: mỗi dòng 6 cột, thiếu chỗ thì tự xuống dòng. */
.form-grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 12px;
}
.form-grid.pq-form-grid {
  grid-template-columns: repeat(6, minmax(0, 1fr));
  gap: 10px 8px;
}
.form-grid.pq-form-grid .field input,
.form-grid.pq-form-grid .field select {
  padding-left: 8px;
  padding-right: 8px;
}
.field--span2 { grid-column: span 2; }
.field--span3 { grid-column: span 3; }
.field--span4 { grid-column: span 4; }
.field--span5 { grid-column: span 5; }
.field--full { grid-column: 1 / -1; }
.form-grid .pq-check-field { justify-content: flex-end; }
.form-grid .field input:disabled,
.form-grid .field select:disabled {
  background: var(--surface-low);
  color: var(--on-surface-variant);
  cursor: not-allowed;
}

/* --- Responsive --- */
@media (max-width: 900px) {
  .pq-stats { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  .form-grid { grid-template-columns: repeat(3, minmax(0, 1fr)); }
  .form-grid.pq-form-grid { grid-template-columns: repeat(3, minmax(0, 1fr)); }
  /* Tránh trường span 4/5 tạo thêm cột ảo khi lưới chỉ còn 3 cột. */
  .field--span4, .field--span5 { grid-column: 1 / -1; }
}

@media (max-width: 720px) {
  .pq-stats { grid-template-columns: 1fr; }
  .pq-form__grid { grid-template-columns: 1fr; }
  .form-grid,
  .form-grid.pq-form-grid { grid-template-columns: 1fr; }
  .field--span2, .field--span4, .field--span5 { grid-column: auto; }
  .field--full, .pq-check-field { grid-column: 1 / -1; }
  .pq-topnav { display: none; }
  .pq-detail__actions { margin-left: 0; }
  .pq-detail__roles-right { margin-left: 0; }
  .pq-toolbar__filters { width: 100%; justify-content: flex-start; margin-left: 0; }
  .pq-toolbar__filters .btn { flex: 1 1 auto; }
}
```

Đã xóa các khối CSS không còn dùng cho cột trái: `.pq-layout`, `.pq-side*`, `.pq-user-list`, `.pq-user-item*`, `.pq-side__empty`.

### `static/phanquyen.js` (sau khi sửa)

Form thêm/sửa/xem chi tiết dùng chung `formNguoiDungHTML()` với lưới `.form-grid.pq-form-grid` 6 cột:

```javascript
  function formNguoiDungHTML(u, prefix, cheDo) {
    var r = u || {};
    var laXem = cheDo === 'view';
    var laSua = cheDo === 'edit';
    var laThem = cheDo === 'add';
    var html = '<div class="form-grid pq-form-grid" data-form="' + prefix + '">';

    html += truongInput(prefix, 'username', 'Tài khoản', r.username || '', {
      maxlength: 64, placeholder: 'vd: nguyen.van.a',
      disabled: laXem || laSua, required: laThem
    });
    html += truongInput(prefix, 'full_name', 'Họ tên', r.full_name || '', {
      maxlength: 120, placeholder: 'Nguyễn Văn A',
      disabled: laXem, required: !laXem
    });
    html += truongInput(prefix, 'email', 'Email (không bắt buộc)', r.email || '', {
      type: 'email', maxlength: 160, placeholder: 'email@example.com', disabled: laXem
    });
    html += truongChon(prefix, 'role_preset', 'Nhóm quyền', OPTION_VAI_TRO,
      r.role_preset || (laThem ? 'viewer' : 'custom'), laXem);
    html += truongChon(prefix, 'status', 'Trạng thái', OPTION_TRANG_THAI,
      r.status || 'active', laXem);

    if (laThem) {
      html += truongInput(prefix, 'password', 'Mật khẩu ban đầu', '', {
        type: 'password', placeholder: 'Tối thiểu 6 ký tự', required: true
      });
      html += truongInput(prefix, 'note', 'Ghi chú', r.note || '', {
        maxlength: 255, placeholder: 'Ghi chú nội bộ (không bắt buộc)', cls: 'field--span2'
      });
      html += truongDoiMatKhau(prefix, true, false, 'field--span4');
    } else if (laSua) {
      html += truongInput(prefix, 'note', 'Ghi chú', r.note || '', {
        maxlength: 255, placeholder: 'Ghi chú nội bộ (không bắt buộc)'
      });
      html += truongDoiMatKhau(prefix, !!r.must_change_password, false, 'field--span5');
    } else {
      html += truongInput(prefix, 'note', 'Ghi chú', r.note || '', { disabled: true });
      html += truongDoiMatKhau(prefix, !!r.must_change_password, true, 'field--span2');
      html += truongInput(prefix, 'last_login_at', 'Đăng nhập cuối', dinhDangThoiGian(r.last_login_at), {
        disabled: true, cls: 'field--span4'
      });
    }

    html += '</div>';
    return html;
  }
```

Vẽ bảng và hàng mở rộng trong `veDanhSach()`:

```javascript
  function veDanhSach() {
    var d = state.data || {};
    var ds = nguoiDungSauLoc();
    var box = $('#pq-user-list');
    if (!box) return;
    var count = $('#pq-user-count');
    if (count) count.textContent = 'Hiển thị ' + ds.length + '/' + ((d.users || []).length) + ' tài khoản';

    if (!ds.length) {
      box.innerHTML = '<tr><td colspan="' + COT_BANG + '" class="pq-empty">Không có tài khoản phù hợp bộ lọc.</td></tr>';
      return;
    }

    var coSua = coQuyenThaoTac('can_edit');
    box.innerHTML = ds.map(function (u) {
      var id = String(u.id);
      var active = String(state.nguoiDangChon) === id;
      var moRong = String(state.moRongId) === id;
      var dangSua = String(state.dangSuaId) === id;
      var trangThai = u.status || 'active';

      var html = '<tr class="pq-user-row' + (active ? ' is-active' : '') + (dangSua ? ' is-editing' : '') +
        '" data-user-id="' + esc(id) + '">';
      html += '<td class="mono">' + esc(u.username || '—') + '</td>';
      html += '<td>' + esc(u.full_name || '—') + '</td>';
      html += '<td>' + (u.email ? esc(u.email) : '<span class="muted">—</span>') + '</td>';
      html += '<td>' + esc(TEN_VAI_TRO[u.role_preset] || u.role_preset || '—') + '</td>';
      html += '<td><span class="pq-status pq-status--' + esc(trangThai) + '">' +
        esc(TRANG_THAI[trangThai] || trangThai) + '</span></td>';
      html += '<td class="pq-note-cell">' + (u.note ? esc(u.note) : '<span class="muted">—</span>') + '</td>';
      html += '<td class="mono pq-lastlogin">' + esc(dinhDangThoiGian(u.last_login_at)) + '</td>';
      html += '<td><div class="actions">' +
        '<button class="icon-btn icon-btn--sm pq-expand-btn" type="button" data-mo-chi-tiet="' + esc(id) + '" ' +
        'title="' + (moRong ? 'Thu gọn chi tiết' : 'Hiển thị chi tiết') + '">' +
        '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
        (moRong ? '<path d="m18 15-6-6-6 6"/>' : '<path d="m6 9 6 6 6-6"/>') +
        '</svg></button>' +
        (coSua ? '<button class="icon-btn icon-btn--sm" type="button" data-sua="' + esc(id) + '" title="Sửa tài khoản">' +
          ICON_EDIT + '</button>' : '') +
        '</div></td></tr>';

      if (moRong) {
        html += '<tr class="edit-row detail-row"><td colspan="' + COT_BANG + '">' +
          chiTietNguoiDungHTML(u) + '</td></tr>';
      } else if (dangSua) {
        html += '<tr class="edit-row"><td colspan="' + COT_BANG + '">' +
          suaNguoiDungHTML(u) + '</td></tr>';
      }
      return html;
    }).join('');
  }
```

- Hàng chi tiết `chiTietNguoiDungHTML(u)` là `.edit-card.detail-card` chỉ đọc (mọi input/select/checkbox đều `disabled`, có nút `×` `[data-huy-chi-tiet]`).
- Hàng sửa `suaNguoiDungHTML(u)` là `.edit-card` với form `cheDo='edit'` (username bị khóa) + `.form-actions` gồm `Lưu thay đổi` (`[data-luu-sua]`) và `Hủy bỏ` (`[data-huy-sua]`).
- `OPTION_VAI_TRO` rút gọn nhãn để không bị cắt trong cột 6 ô: `Chỉ xem`, `Biên tập`, `Quản trị viên`, `Tùy chỉnh`.

Chặn thao tác khi đang thêm/sửa chưa lưu (theo quy tắc `AGENTS.md`) và tránh mất dữ liệu:

```javascript
  function dangThemMoi() {
    var panel = $('#pq-user-panel');
    return !!(panel && !panel.hidden);
  }

  function chanViChuaLuu() {
    if (dangThemMoi()) {
      toast('Bạn đang thêm tài khoản. Hãy bấm Tạo tài khoản hoặc Hủy bỏ trước khi thực hiện thao tác khác.', 'error');
      return true;
    }
    if (state.dangSuaId) {
      toast('Bạn đang sửa tài khoản. Hãy bấm Lưu thay đổi hoặc Hủy bỏ trước khi thực hiện thao tác khác.', 'error');
      return true;
    }
    return false;
  }
```

- Mở form thêm khi đang sửa dòng khác: hỏi xác nhận bỏ thay đổi; đang thêm mà bấm sửa/mũi tên/tìm kiếm/lọc/tải lại/xuất CSV/ma trận: bị chặn kèm toast lỗi.
- Mở mũi tên chi tiết khi đang sửa: hỏi `Đang sửa tài khoản. Bỏ thay đổi và xem chi tiết tài khoản này?`; huỷ thì giữ nguyên hàng sửa.
- `chonNguoiDung()` kiểm tra đủ cả 2 xác nhận (đang sửa + ma trận chưa lưu) trước khi đổi trạng thái, không xóa `dangSuaId` khi người dùng bấm Huỷ ở hộp thoại sau.
- `beforeunload` vẫn cảnh báo khi rời trang lúc đang mở form thêm hoặc hàng sửa.

## 3. Thay đổi chi tiết

| Hạng mục | Trước | Sau |
|---|---|---|
| Tầng 1 | 4 thẻ KPI `.pq-stats` | Giữ nguyên 4 thẻ KPI, không đổi |
| Cột trái "Tài khoản đăng nhập" | `.pq-layout` 2 cột, `aside.pq-side` chứa listbox `.pq-user-item` + tìm/lọc + nút | Xóa hoàn toàn; thay bằng panel bảng full width `.pq-users-panel` |
| Ô tìm/lọc & nút thao tác | Nằm trong `aside.pq-side`: `#pq-search`, `#pq-status-filter`, `#pq-open-create`, `#pq-export-btn`, `#pq-reload-btn` | Chuyển lên `.pq-toolbar` của panel bảng, giữ nguyên các ID |
| Hiển thị tài khoản | Button listbox chỉ có tên + `@username` + trạng thái | Bảng `#pq-users-table` 8 cột: Tài khoản, Họ tên, Email, Nhóm quyền, Trạng thái, Ghi chú, Đăng nhập cuối, Thao tác |
| Thêm tài khoản | Panel tĩnh 4 cột, mở/điền bằng 8 ô cố định `#pq-f-*` | Panel nội tuyến `#pq-user-panel`, render động `.form-grid.pq-form-grid` 6 cột (6 trường dòng 1; Ghi chú + checkbox yêu cầu đổi mật khẩu dòng 2) |
| Sửa tài khoản | Nút `Sửa thông tin` ở đầu thẻ chi tiết, sửa bằng panel thêm/sửa phía trên | Bút chì `[data-sua]` trên từng hàng mở hàng `tr.edit-row` sửa inline 6 cột (username khóa) + `Lưu thay đổi` / `Hủy bỏ` |
| Xem chi tiết | Chỉ có thẻ chi tiết + ma trận bên phải | Mũi tên xổ xuống `[data-mo-chi-tiet]` mở hàng `tr.detail-row` chỉ đọc (8 trường, tất cả disabled) kiểu menu Cổ phiếu |
| Chi tiết + ma trận quyền | Cột phải `#pq-detail` | Full width dưới bảng; giữ đủ chức năng nhóm quyền, sao chép, áp dụng, ma trận, lưu, reset mật khẩu, đổi trạng thái; bỏ nút `Sửa thông tin` trùng lặp |
| Lưới biểu mẫu | `.form-grid` 4 cột, `field--span4 { grid-column: 1 / -1 }` | `.form-grid.pq-form-grid` 6 cột; `< 900px` còn 3 cột (span4/span5 thành full dòng tránh cột ảo); `< 720px` 1 cột |
| Chặn chuyển thao tác khi chưa lưu | Chỉ kiểm tra ma trận `state.dirty`; list click chưa chặn khi đang thêm | `chanViChuaLuu()` chặn tìm/lọc/tải lại/xuất CSV/ma trận/đổi trạng thái/reset; mũi tên chi tiết/đổi dòng/chuyển thêm-sửa đều hỏi xác nhận hoặc báo lỗi |
| Cache-busting | `?v=202612260330` | `?v=202612262043` cho cả CSS và JS |

## 4. Kiểm chứng

- `node --check static/phanquyen.js`: đạt.
- `WPy64-3.13.12.0\python\python.exe -m py_compile phanquyen.py`: đạt; backend không đổi API.
- `git diff --check`: đạt (không lỗi khoảng trắng).
- Kiểm tra trình duyệt headless (đăng nhập `pb.ngocbich`, `/phan-quyen/`, viewport 1440/860/640):
  - `phanquyen.css?v=202612262043` và `phanquyen.js?v=202612262043` được nạp; 4 thẻ KPI đủ; không còn `.pq-side` / `.pq-layout`.
  - Bảng hiển thị 3 tài khoản, đủ 8 cột, toolbar đủ 3 nút; chi tiết + ma trận 5 menu hiển thị full width dưới bảng; không còn `#pq-btn-edit`.
  - Bấm `+ Thêm tài khoản`: panel mở; lưới đúng 6 cột; 8 trường (Tài khoản, Họ tên, Email, Nhóm quyền, Trạng thái, Mật khẩu ban đầu dòng 1; Ghi chú, checkbox dòng 2); nhãn nhóm quyền không bị cắt.
  - Đang thêm mà bấm sửa ở bảng: bị chặn, toast `Bạn đang thêm tài khoản. Hãy bấm Tạo tài khoản hoặc Hủy bỏ trước khi thực hiện thao tác khác.`, không mở hàng sửa.
  - Bấm mũi tên xổ xuống: mở `tr.detail-row`, 8 input/select đều không chỉnh sửa được (`editable: 0`); bấm nút đóng thì thu gọn.
  - Bấm bút chì: mở `tr.edit-row` 6 cột, 6 ô nhập được + `username` bị khóa; bấm mũi tên chi tiết lúc đang sửa hiện hộp thoại xác nhận; bấm `Hủy bỏ` đóng hàng sửa.
  - Responsive: ở 860px lưới còn 3 cột thật (`254px 254px 254px`), không tràn ngang; ở 640px còn 1 cột (`558px`), không tràn ngang.
  - Không có lỗi console, không có request thất bại (HTTP >= 400 / requestfailed).
- Ảnh chụp trong lúc kiểm tra (thư mục tạm): `pq-01-main.png`, `pq-02-add.png`, `pq-03-detail.png`, `pq-04-edit.png`, `pq-05-mobile.png` tại `C:\Users\HP\AppData\Local\Temp\opencode\`.

## 5. Ghi chú / việc còn lại

- Không thêm nút xóa tài khoản vì backend `phanquyen.py` không có API DELETE user (chỉ POST/PATCH/PUT/POST reset-password); `can_delete` trong ma trận chỉ là quyền menu.
- Không có thay đổi dữ liệu thật trong lúc kiểm tra (chỉ mở/đóng form, không bấm lưu tạo/sửa/ma trận).
- Muốn xem thay đổi trên trình duyệt đang mở: tải lại trang (template đã tăng `?v=` cho CSS/JS); nếu server chưa tự nạp lại template thì khởi động lại `app.py`.
