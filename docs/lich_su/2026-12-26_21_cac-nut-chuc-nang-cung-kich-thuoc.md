# Đồng bộ kích thước tất cả nút chức năng (bỏ nút ghost nhỏ hơn nút primary)

- **Thời gian:** 2026-12-26 21:42
- **Loại:** Điều chỉnh UI
- **Tệp liên quan:** `static/app.css`, `static/ledger.css`, `templates/login.html`, `templates/doi_mat_khau.html`, `templates/khong_co_quyen.html`, `templates/phanquyen.html`, `templates/sodautu.html`, `templates/baocaoloilocophieu.html`, `templates/bc_banggia.html`, `templates/quanlychitieu.html`, `templates/quanlydongtien.html`
- **Trạng thái:** Hoàn tất

## Yêu cầu (nguyên văn)

> điều chỉnh tất cả các nút chức năng điều có kích thước giống nhau, đừng có cái nhỏ cái lớn như vầy

Kèm ảnh chụp chân ngăn kéo `Sửa tài khoản`: nút `Lưu thay đổi` cao 42px còn nút `Hủy bỏ` chỉ cao 34px, chữ nhỏ hơn.

## 1. Nội dung hiện tại (trước khi sửa)

### `static/app.css`

`.btn` cao 42px, chữ 14px; nhưng `.btn--ghost` tự ghi đè xuống 34px, padding 12px, chữ 13px; `.btn--primary` thêm `margin-top: 4px` làm lệch nút trong hàng:

```css
.btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  height: 42px;
  padding: 0 16px;
  font-family: var(--font-body);
  font-size: 14px;
  font-weight: 600;
  border: 1px solid transparent;
  border-radius: var(--r-sm);
  cursor: pointer;
  transition: background var(--t-fast), border-color var(--t-fast), color var(--t-fast);
}

.btn--primary {
  margin-top: 4px;
  background: var(--primary);
  color: var(--on-primary);
}

.btn--primary:hover { background: var(--primary-container); }
.btn--primary:active { background: #002435; }

.btn--ghost {
  height: 34px;
  padding: 0 12px;
  font-size: 13px;
  background: var(--surface-lowest);
  border-color: var(--outline-variant);
  color: var(--on-surface-variant);
}
```

### `static/ledger.css`

Các trang dùng `ledger.css` có `.btn` cao 36px nhưng `.btn--sm` thu nhỏ còn 30px/chữ 12px, không cùng kích thước với nút thường:

```css
.btn--danger { background: var(--error); color: #fff; }
.btn--danger:hover { background: #9c1414; }

.btn--sm { height: 30px; padding: 0 10px; font-size: 12px; }

.btn:focus-visible { outline: 2px solid var(--primary); outline-offset: 2px; }
```

### Liên kết CSS trong template (trước khi tăng cache)

```html
<!-- login.html -->
<link rel="stylesheet" href="{{ url_for('static', filename='app.css') }}?v=202612260110">

<!-- doi_mat_khau.html, khong_co_quyen.html, phanquyen.html -->
<link rel="stylesheet" href="{{ url_for('static', filename='app.css') }}">

<!-- sodautu.html -->
<link rel="stylesheet" href="{{ url_for('static', filename='ledger.css') }}?v=202612260150">

<!-- baocaoloilocophieu.html, bc_banggia.html, quanlychitieu.html, quanlydongtien.html -->
<link rel="stylesheet" href="{{ url_for('static', filename='ledger.css') }}">
```

## 2. Nội dung sau khi sửa

### `static/app.css`

`.btn--ghost` chỉ còn màu sắc, dùng chung kích thước 42px / padding 16px / chữ 14px với `.btn`; `margin-top: 4px` của nút primary được giới hạn trong biểu mẫu đăng nhập `.form` để không làm lệch nút trong ngăn kéo/hàng nút:

```css
.btn--primary {
  background: var(--primary);
  color: var(--on-primary);
}

.form > .btn--primary { margin-top: 4px; }

.btn--primary:hover { background: var(--primary-container); }
.btn--primary:active { background: #002435; }

.btn--ghost {
  background: var(--surface-lowest);
  border-color: var(--outline-variant);
  color: var(--on-surface-variant);
}
```

### `static/ledger.css`

Bỏ ghi đè kích thước của `.btn--sm`; mọi nút `.btn` (primary, ghost, danger, sm) đều dùng chung kích thước 36px / padding 14px / chữ 13px của `.btn`:

```css
.btn--danger { background: var(--error); color: #fff; }
.btn--danger:hover { background: #9c1414; }

.btn:focus-visible { outline: 2px solid var(--primary); outline-offset: 2px; }
```

### Liên kết CSS trong template (sau khi tăng cache)

```html
<!-- login.html, doi_mat_khau.html, khong_co_quyen.html, phanquyen.html -->
<link rel="stylesheet" href="{{ url_for('static', filename='app.css') }}?v=202612262141">

<!-- sodautu.html, baocaoloilocophieu.html, bc_banggia.html, quanlychitieu.html, quanlydongtien.html -->
<link rel="stylesheet" href="{{ url_for('static', filename='ledger.css') }}?v=202612262141">
```

## 3. Thay đổi chi tiết

| Hạng mục | Trước | Sau |
|---|---|---|
| Nút ghost (`.btn--ghost`) trên trang dùng `app.css` | Cao 34px, padding 12px, chữ 13px | Bằng nút primary: cao 42px, padding 16px, chữ 14px |
| Nút primary trong hàng nút (`.form-actions`, `.drawer__foot`) | Có `margin-top: 4px` làm lệch hàng | Chỉ còn `margin-top: 4px` khi nằm trực tiếp trong `.form` (đăng nhập/đổi mật khẩu) |
| Nút `.btn--sm` trên trang dùng `ledger.css` | Cao 30px, padding 10px, chữ 12px | Dùng chung kích thước nút `.btn`: cao 36px, padding 14px, chữ 13px |
| Cache-busting CSS | `app.css` có/không có `?v=`, `ledger.css` có/không có `?v=` | Tất cả 9 template dùng `?v=202612262141` |
| Nút icon (`.icon-btn`, `.icon-btn--sm`) | Ô vuông nhỏ trong bảng/đóng biểu mẫu | Giữ nguyên (thuộc nhóm nút icon, không phải nút chức năng chữ) |

## 4. Kiểm chứng

- Trình duyệt headless (Chromium, viewport 1440×1000, tài khoản `pb.ngocbich`):
  - `/phan-quyen/`: toàn bộ 10 nút `.btn` đều `height: 42px`, `padding: 0 16px`, `font-size: 14px`, `margin-top: 0`; 2 nút chân ngăn kéo `Lưu thay đổi` / `Hủy bỏ` cùng cao 42px, cùng `top: 416px`; form `Thêm tài khoản` có `Tạo tài khoản` / `Hủy bỏ` cùng cao 42px, cùng `top: 429px`.
  - `/sodautu/`, `/sodautu/bao-cao-loi-lo`, `/sodautu/bang-gia/`, `/sodautu/chi-tieu/`, `/sodautu/dong-tien/`: tất cả nút `.btn` (kể cả `.btn--sm`, `.btn--ghost`, `.btn--primary`, `.btn--danger`) đều cao 36px, padding 14px, chữ 13px; ngăn kéo `Sửa giao dịch` của menu Chi tiêu có `Lưu giao dịch` / `Hủy bỏ` cùng cao 36px, cùng `top: 382px`.
  - `/login` (không cookie): `Đăng nhập` và `Đổi mật khẩu` cùng cao 42px, padding 16px, chữ 14px; `Lưu mật khẩu mới` cũng 42px.
  - `/doi-mat-khau`: nút `Lưu mật khẩu mới` cao 42px.
  - Tải đúng `/static/app.css?v=202612262141` hoặc `/static/ledger.css?v=202612262141` tùy trang.
  - Không lỗi console, không request thất bại.
- Ảnh chụp: `C:\Users\HP\AppData\Local\Temp\opencode\btn-01-drawer.png`, `C:\Users\HP\AppData\Local\Temp\opencode\btn-02-login.png`.

## 5. Ghi chú

- Hai hệ giao diện hiện dùng chung một mức kích thước trong từng hệ: các trang `app.css` (đăng nhập, đổi mật khẩu, Phân quyền) dùng 42px; các trang `ledger.css` (Sổ đầu tư, Báo cáo, Bảng giá, Chi tiêu, Dòng tiền) dùng 36px.
- Không đổi màu sắc, nhãn nút hay logic thao tác; chỉ đồng bộ chiều cao/padding/cỡ chữ của các nút chức năng.
