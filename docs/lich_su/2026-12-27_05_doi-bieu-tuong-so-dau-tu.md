# Đổi biểu tượng `SĐ` thành biểu tượng Sổ Đầu Tư (sách mở + mũi tên tăng)

- **Thời gian:** 2026-12-27 20:12
- **Loại:** Điều chỉnh UI
- **Tệp liên quan:** `templates/_logo_mark.html` (mới), 9 template dùng mark (`sodautu.html`, `baocaoloilocophieu.html`, `bc_banggia.html`, `quanlychitieu.html`, `quanlydongtien.html`, `phanquyen.html`, `login.html`, `doi_mat_khau.html`, `khong_co_quyen.html`), `static/ledger.css`, `static/app.css`
- **Trạng thái:** Hoàn tất

## Yêu cầu (nguyên văn)

> bạn đổi icon này , tìm icon nào nó có ý nghĩa với tên hệ thống giúp tôi

Ảnh chụp đầu thanh điều hướng trái màn hình Quản Lý Dòng Tiền: ô vuông xanh chứa chữ `SĐ` (viết tắt Sổ Đầu Tư) được khoanh mũi tên đỏ, cần thay bằng biểu tượng có ý nghĩa với tên hệ thống **Sổ Đầu Tư**.

## 1. Nội dung trước khi sửa

### HTML — các template

Logo là ô chữ viết tắt `SĐ`, lặp lại ở đầu thanh điều hướng, thanh trên cùng và trang đăng nhập/đổi mật khẩu:

```html
<span class="rail__mark" aria-hidden="true">SĐ</span>
...
<span class="topbar__mark" aria-hidden="true">SĐ</span>
...
<div class="brand__mark" aria-hidden="true">SĐ</div>
```

### CSS — `static/ledger.css`

```css
.rail__mark {
  width: 32px; height: 32px;
  border-radius: var(--r-sm);
  background: var(--primary);
  color: var(--on-primary);
  font-family: var(--font-display);
  font-size: 13px;
  font-weight: 700;
  display: grid;
  place-items: center;
  flex: 0 0 auto;
}
```

```css
.topbar__mark {
  width: 26px; height: 26px;
  border-radius: var(--r-xs);
  background: var(--primary);
  color: var(--on-primary);
  font-size: 11px;
  display: grid;
  place-items: center;
}
```

### CSS — `static/app.css`

```css
.brand__mark {
  width: 44px;
  height: 44px;
  border-radius: var(--r-sm);
  background: var(--on-primary);
  color: var(--primary);
  font-family: var(--font-display);
  font-size: 17px;
  font-weight: 700;
  letter-spacing: -0.5px;
  display: grid;
  place-items: center;
}
```

```css
.topbar__mark {
  width: 28px;
  height: 28px;
  border-radius: var(--r-xs);
  background: var(--primary);
  color: var(--on-primary);
  font-size: 12px;
  font-weight: 700;
  display: grid;
  place-items: center;
}
```

## 2. Nội dung sau khi sửa

### HTML — `templates/_logo_mark.html` (tạo mới)

Biểu tượng **quyển sổ mở + mũi tên đường tăng hướng lên trên** (SVG nét mảnh, cùng phong cách icon hệ thống, tự đổi màu theo `currentColor`):

```html
<svg class="icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
  <path d="M12 11v10"/>
  <path d="M12 11c-1.7-1.5-4-2.3-6.5-2.3-.9 0-1.8.1-2.5.4v10.6c.7-.3 1.6-.4 2.5-.4 2.5 0 4.8.8 6.5 2.3"/>
  <path d="M12 11c1.7-1.5 4-2.3 6.5-2.3.9 0 1.8.1 2.5.4v10.6c-.7-.3-1.6-.4-2.5-.4-2.5 0-4.8.8-6.5 2.3"/>
  <path d="M4.5 7.5L8 4l2.5 2.5L16.5 1"/>
  <path d="M12.5 1h4v4"/>
</svg>
```

### HTML — các template

Thay chữ `SĐ` bằng include dùng chung:

```html
<span class="rail__mark" aria-hidden="true">{% include '_logo_mark.html' %}</span>
...
<span class="topbar__mark" aria-hidden="true">{% include '_logo_mark.html' %}</span>
...
<div class="brand__mark" aria-hidden="true">{% include '_logo_mark.html' %}</div>
```

Tăng cache CSS ở cả 9 template dùng `app.css`/`ledger.css`:

```html
<link rel="stylesheet" href="{{ url_for('static', filename='ledger.css') }}?v=202612272010">
...
<link rel="stylesheet" href="{{ url_for('static', filename='app.css') }}?v=202612272010">
```

### CSS — `static/ledger.css`

```css
.rail__mark .icon { width: 20px; height: 20px; stroke-width: 1.9; }
```

```css
.topbar__mark .icon { width: 16px; height: 16px; }
```

### CSS — `static/app.css`

```css
.brand__mark svg,
.topbar__mark svg {
  fill: none;
  stroke: currentColor;
  stroke-width: 1.75;
  stroke-linecap: round;
  stroke-linejoin: round;
}

.brand__mark svg { width: 26px; height: 26px; }
.topbar__mark svg { width: 16px; height: 16px; }
```

## 3. Thay đổi chi tiết

| Hạng mục | Trước | Sau |
|---|---|---|
| Ô logo trên thanh điều hướng | Chữ `SĐ` | Sách mở + mũi tên tăng trưởng, `20px` trong ô `32px` |
| Ô logo thanh trên cùng | Chữ `SĐ` | Cùng SVG, `16px` trong ô `26px`/`28px` |
| Ô logo trang đăng nhập / đổi mật khẩu | Chữ `SĐ` | Cùng SVG, `26px` trong ô `44px` |
| Nguồn dùng chung | Lặp chữ `SĐ` ở 15 vị trí | Một file include `_logo_mark.html` |
| Màu sắc | Theo `background`/`color` của ô mark | SVG dùng `currentColor` nên tự theo theme Sáng/Tối |
| Cache CSS | `?v=202612262141` | `?v=202612272010` |

## 4. Kiểm chứng

- Trình duyệt headless (Chromium):
  - `/sodautu/`, `/sodautu/bao-cao-loi-lo`: ô `.rail__mark` `32×32`, SVG `20×20`, nét trắng trên nền xanh `#00324b`.
  - `/phan-quyen/`: ô `.topbar__mark` `28×28`, SVG `16×16`, không lỗi.
  - `/login` (không cookie): `.brand__mark` `44×44`, SVG `26×26`, nét xanh `#00324b` trên nền sáng.
  - Không lỗi console, không request thất bại.
- Ảnh chụp: `docs/lich_su/anh/2026-12-27_05_bieu-tuong-so-dau-tu.png`, `docs/lich_su/anh/2026-12-27_05_bieu-tuong-dang-nhap.png`.
