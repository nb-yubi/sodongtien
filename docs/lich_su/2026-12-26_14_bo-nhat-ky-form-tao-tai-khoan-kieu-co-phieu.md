# Bỏ Nhật ký thao tác; biểu mẫu thêm tài khoản chuyển sang thiết kế giống menu Cổ phiếu

- **Thời gian:** 2026-12-26 13:40
- **Loại:** Điều chỉnh UI
- **Tệp liên quan:** `templates/phanquyen.html`, `static/phanquyen.css`, `static/phanquyen.js`
- **Trạng thái:** Hoàn tất

## Yêu cầu (nguyên văn)

> bỏ nhật ký thao tác
> tạo tại khoản bạn chuyển sang thiết kế giống menu cổ phiếu

## 1. Bỏ khối Nhật ký thao tác

### Trước khi sửa (`templates/phanquyen.html`)

```html
    <!-- Nhật ký thao tác -->
    <section class="pq-card pq-audit-panel">
      <div class="pq-panel__head">
        <div>
          <h2>Nhật ký thao tác</h2>
          <p class="pq-muted">200 hoạt động gần nhất: đăng nhập, tạo tài khoản, cập nhật quyền, tạm ngưng, đặt lại mật khẩu.</p>
        </div>
      </div>
      <div class="pq-table-wrap">
        <table class="pq-table pq-audit">
          <thead>
            <tr>
              <th>Thời gian</th><th>Người thực hiện</th><th>Đối tượng</th><th>Hành động</th><th>Chi tiết</th>
            </tr>
          </thead>
          <tbody id="pq-audit-body"></tbody>
        </table>
      </div>
      <button class="btn btn--ghost pq-audit__more" id="pq-audit-more" type="button" hidden>Xem thêm</button>
    </section>
```

### Sau khi sửa

- Xóa toàn bộ khối trên khỏi template.
- `static/phanquyen.js`: bỏ hàm `veNhatKy()`, lời gọi trong `taiDuLieu()`, biến `state.soNhatKy` và sự kiện `#pq-audit-more`. API vẫn trả dữ liệu audit nhưng giao diện không hiển thị nữa.

## 2. Biểu mẫu thêm/sửa tài khoản theo kiểu menu Cổ phiếu

### Trước khi sửa

Là hộp thoại giữa màn hình (`<div class="pq-modal" id="pq-user-modal">`):

```html
<div class="pq-modal" id="pq-user-modal" hidden>
  <div class="pq-modal__card" role="dialog" aria-modal="true" aria-labelledby="pq-user-modal-title">
    <div class="pq-modal__head">
      <h2 id="pq-user-modal-title">Thêm tài khoản</h2>
      <button class="icon-btn" type="button" data-pq-close aria-label="Đóng">×</button>
    </div>
    <form class="pq-form" id="pq-user-form" ...>
      <div class="pq-form__grid">...</div>
      <div class="pq-form__error" id="pq-user-error" role="alert" hidden></div>
      <div class="pq-form__actions">
        <button class="btn btn--primary" type="submit" id="pq-user-submit">Lưu tài khoản</button>
        <button class="btn btn--ghost" type="button" data-pq-close>Hủy bỏ</button>
      </div>
    </form>
  </div>
</div>
```

### Sau khi sửa (`templates/phanquyen.html`)

Chuyển thành panel nội tuyến ngay dưới hàng thẻ thống kê, giống biểu mẫu **Thêm giao dịch** của menu Cổ phiếu (`.panel`, `.panel__head`, `.panel__title`, `.panel__body`, `.form-grid`, `.form-actions`, `.form-hint`):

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
              <select id="pq-f-role">...</select>
            </div>
            <div class="field">
              <label for="pq-f-status">Trạng thái</label>
              <select id="pq-f-status">...</select>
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
```

CSS bổ sung trong `static/phanquyen.css` (cùng kích thước/token với `ledger.css`):

```css
.panel {
  background: var(--surface-lowest);
  border: 1px solid var(--outline-variant);
  border-radius: var(--r);
}
.panel__head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 14px 16px;
  border-bottom: 1px solid var(--outline-variant);
}
.panel__title { margin: 0; font-family: var(--font-display); font-size: 16px; font-weight: 600; letter-spacing: -0.1px; }
.panel__body { padding: 16px; }

.form-grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 12px;
}
.form-grid .field { display: flex; flex-direction: column; gap: 4px; min-width: 0; }
.form-grid .field label { font-size: 11px; font-weight: 600; letter-spacing: 0.25px; color: var(--on-surface-variant); }
.form-grid .field input,
.form-grid .field select {
  width: 100%;
  min-width: 0;
  height: 34px;
  padding: 0 10px;
  font-family: var(--font-body);
  font-size: 13px;
  color: var(--on-surface);
  background: var(--surface-lowest);
  border: 1px solid var(--outline-variant);
  border-radius: var(--r-sm);
  transition: border-color var(--t-fast), box-shadow var(--t-fast);
}
.field--span2 { grid-column: span 2; }
.field--span4 { grid-column: 1 / -1; }
.form-actions {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-top: 16px;
  padding-top: 14px;
  border-top: 1px solid var(--outline-variant);
  flex-wrap: wrap;
}
.form-hint { font-size: 12px; color: var(--on-surface-variant); }
.form-hint--loi { color: var(--on-error-container); background: var(--error-container); padding: 4px 8px; border-radius: var(--r-xs); }
```

`static/phanquyen.js`:

```javascript
  function moPanelNguoiDung() {
    var panel = $('#pq-user-panel');
    if (!panel) return;
    panel.hidden = false;
    try { panel.scrollIntoView({ behavior: 'smooth', block: 'start' }); } catch (e) { /* bỏ qua */ }
  }

  function dongPanelNguoiDung() {
    var panel = $('#pq-user-panel');
    if (panel) panel.hidden = true;
  }
```

- `moTaoMoi()` / `moSua()` mở `#pq-user-panel` và cuộn tới panel thay vì mở modal; lưu xong đóng panel.
- Lỗi kiểm tra hiển thị ngay trong `.form-hint` (`#pq-user-hint` với class `form-hint--loi`), không còn khối `#pq-user-error`.
- Nút `×` (`#pq-user-panel-close`), nút `Hủy bỏ` (`[data-pq-close-user]`) và phím `Esc` đều đóng panel; hộp thoại **Đặt lại mật khẩu** vẫn giữ dạng modal như cũ.
- Tăng phiên bản cache: `phanquyen.css?v=202612260330`, `phanquyen.js?v=202612260330`.

## 3. Kiểm tra

- `node --check static/phanquyen.js`: đạt.
- Kiểm tra trình duyệt headless (giao diện tối, tài khoản `pb.ngocbich`): không còn `.pq-audit-panel`/`#pq-audit-body`; bấm `+ Thêm tài khoản` mở panel `Thêm tài khoản` ngay dưới hàng thẻ thống kê, `.form-grid` 4 cột, đủ 8 trường, nút `Tạo tài khoản` / `Hủy bỏ` + dòng gợi ý; không có lỗi console/network.
