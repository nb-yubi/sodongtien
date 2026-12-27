# Đồng bộ kích thước layout các menu theo màn hình Phân Quyền Hệ Thống

- **Thời gian:** 2026-12-27 20:52
- **Loại:** Điều chỉnh UI
- **Tệp liên quan:** `static/ledger.css`, `static/expense.css`, `templates/sodautu.html`, `templates/quanlydongtien.html`, `templates/quanlychitieu.html`, `templates/baocaoloilocophieu.html`, `templates/bc_banggia.html`
- **Trạng thái:** Hoàn tất

## Yêu cầu (nguyên văn)

> kích thước layout của menu phân quyền hệ thống khác với kích thước layout của các menu khác , cho nên bạn cần phải điều chỉnh lại kích thước layout của các menu khác giống với menu phân quyền hệ thống

## Nguyên nhân

- Màn hình Phân Quyền Hệ Thống dùng `<main class="workspace pq-page">` với CSS từ `app.css` + `phanquyen.css`:
  - Đứng riêng: `max-width: 1440px; padding: 32px 24px; gap: 16px` (`.workspace` + `.pq-page`).
  - Nhúng iframe (`?embed=1`): `.page-embed .workspace { max-width: none; padding: 20px 24px 28px; }` → tràn đầy iframe, cách đều 2 bên 24px.
- Các menu còn lại (Sổ Đầu Tư, Nguồn Tiền, Chi Tiêu, Báo cáo lời lỗ cổ phiếu, Bảng giá) dùng `<main class="main">` với CSS từ `ledger.css`:
  - Đứng riêng: `max-width: 1440px; padding: 24px; gap: 16px`.
  - Nhúng iframe: vẫn giữ `max-width: 1440px` và `padding: 24px` (Chi tiêu có riêng rule trong `expense.css`), nên trên màn hình rộng bị căn giữa với khoảng trống 2 bên (đo thực tế ở 1920px: khung iframe rộng 1680px nhưng nội dung chỉ 1440px, cách mép trái ~144px), khác với Phân quyền tràn đầy 1680px và cách mép 24px.

## 1. Nội dung trước khi sửa

### `static/ledger.css`

```css
.main {
  width: 100%;
  max-width: 1440px;
  margin: 0 auto;
  padding: 24px;
  display: flex;
  flex-direction: column;
  gap: 16px;
}
```

```css
.page-embed .body {
  width: 100%;
  margin-left: 0;
}
```

```css
@media (max-width: 1023px) {
  /* ... */
  .topbar { display: flex; }
  .main { padding: 16px; }
  .embed-view { height: calc(100vh - 56px); }
}
```

```css
@media (max-width: 720px) {
  .main { padding: 12px; gap: 12px; }
  .kpi-grid { grid-template-columns: 1fr; }
  /* ... */
}
```

### `static/expense.css`

```css
.page-embed .app { display: block; min-height: 0; }
.page-embed .body { display: block; }
.page-embed .main { padding: 20px 24px 28px; }

@media (max-width: 1023px) {
  .page-embed .main { padding: 16px; }
}
```

```css
@media (max-width: 720px) {
  .breakdown__row { grid-template-columns: 112px minmax(36px, 1fr) auto; gap: 8px; }
  .page-embed .main { padding: 12px; }
  .expense-analysis { grid-template-columns: 1fr; }
  /* ... */
}
```

### Cache (`templates/sodautu.html`, `quanlydongtien.html`, `quanlychitieu.html`, `baocaoloilocophieu.html`, `bc_banggia.html`)

```html
<link rel="stylesheet" href="{{ url_for('static', filename='ledger.css') }}?v=202612272010">
<link rel="stylesheet" href="{{ url_for('static', filename='expense.css') }}?v=202612232130">
```

### Kích thước đo được trước khi sửa (viewport 1920×950, menu nhúng trong Sổ Đầu Tư)

| Menu | Khung `main` | `max-width` | Padding | Nội dung trái/phải |
|---|---|---|---|---|
| Phân quyền | 1680px (đầy iframe) | `none` | `20px 24px 28px` | 24 / 1656 |
| Nguồn tiền | 1440px (giữa iframe, 2 bên 120px) | `1440px` | `24px` | 144 / 1536 |
| Báo cáo cổ phiếu | 1440px | `1440px` | `24px` | 144 / 1536 |
| Bảng giá | 1440px | `1440px` | `24px` | 144 / 1536 |

## 2. Nội dung sau khi sửa

### `static/ledger.css`

Đổi padding `.main` đứng riêng bằng `.workspace` (32px 24px) và thêm rule `.page-embed .main` giống `.page-embed .workspace` của Phân quyền:

```css
.main {
  width: 100%;
  max-width: 1440px;
  margin: 0 auto;
  padding: 32px 24px;
  display: flex;
  flex-direction: column;
  gap: 16px;
}
```

```css
.page-embed .body {
  width: 100%;
  margin-left: 0;
}

/* Cùng kích thước layout với màn hình Phân quyền khi nhúng iframe */
.page-embed .main {
  max-width: none;
  padding: 20px 24px 28px;
}
```

Bỏ rule thu nhỏ padding `.main` riêng ở mốc 1023px/720px; thêm mốc 480px giống `.workspace` trong `app.css`:

```css
@media (max-width: 1023px) {
  /* ... */
  .topbar { display: flex; }
  .embed-view { height: calc(100vh - 56px); }
}
```

```css
@media (max-width: 720px) {
  .kpi-grid { grid-template-columns: 1fr; }
  /* ... */
}

@media (max-width: 480px) {
  .main { padding: 24px 16px; }
}
```

### `static/expense.css`

Bỏ các rule padding riêng của `.page-embed .main` để Chi tiêu dùng chung rule trong `ledger.css` (cùng 20px 24px 28px ở mọi kích thước như Phân quyền khi nhúng):

```css
.page-embed .app { display: block; min-height: 0; }
.page-embed .body { display: block; }
```

```css
@media (max-width: 720px) {
  .breakdown__row { grid-template-columns: 112px minmax(36px, 1fr) auto; gap: 8px; }
  .expense-analysis { grid-template-columns: 1fr; }
  /* ... */
}
```

### Cache

```html
<link rel="stylesheet" href="{{ url_for('static', filename='ledger.css') }}?v=202612272047">
<link rel="stylesheet" href="{{ url_for('static', filename='expense.css') }}?v=202612272047">
```

Áp dụng trong 5 template dùng `ledger.css`: `sodautu.html`, `quanlydongtien.html`, `quanlychitieu.html`, `baocaoloilocophieu.html`, `bc_banggia.html`.

## 3. Thay đổi chi tiết

| Hạng mục | Trước | Sau |
|---|---|---|
| Menu nhúng iframe (Nguồn tiền, Chi tiêu, Báo cáo cổ phiếu, Bảng giá) — bề rộng | Tối đa 1440px, căn giữa iframe | `max-width: none`, tràn đầy iframe như Phân quyền |
| Padding menu nhúng | `24px` (Chi tiêu 20/24/28 rồi thu nhỏ 16/12) | `20px 24px 28px` đồng nhất mọi menu và mọi kích thước |
| Khoảng cách 2 bên nội dung nhúng ở iframe 1680px | 144px | 24px |
| Padding đứng riêng (desktop) | `24px` | `32px 24px` (giống `.workspace`) |
| Padding đứng riêng ≤480px | `16px`/`12px` theo mốc 1023/720 | `24px 16px` (giống `.workspace`) |
| Khoảng cách dọc các tầng (`gap`) | `16px` (mobile 12px) | `16px` |
| Màn hình Phân quyền | Không đổi | Không đổi |

- Không thay đổi HTML cấu trúc, dữ liệu, API hay quyền; chỉ đồng bộ kích thước khung nội dung `.main` theo khung `.workspace` của Phân quyền.

## 4. Kiểm chứng

- Trình duyệt headless (Chromium, tài khoản `pb.ngocbich`), viewport 1920×950, mở lần lượt các menu từ thanh điều hướng Sổ Đầu Tư:
  - Nguồn tiền, Chi tiêu, Báo cáo cổ phiếu, Bảng giá và Phân quyền: tất cả có khung `main` rộng 1680px (đầy iframe), `max-width: none`, padding `20px 24px 28px`, `gap: 16px`, h1 bắt đầu ở top 20px, nội dung trái 24px / phải 1656px.
  - Trang đứng riêng các menu (1920px): khung rộng 1440px, padding `32px 24px`, `gap: 16px` — cùng kích thước với `.workspace` của Phân quyền; không tràn ngang.
  - Mobile 390px: Sổ Đầu Tư padding `24px 16px`; các menu nhúng giữ `20px 24px 28px` như Phân quyền nhúng; không tràn ngang (`scrollWidth <= innerWidth`).
  - Không lỗi console/script.
- Ảnh chụp:
  - `docs/lich_su/anh/2026-12-27_08_dong-bo-layout-nguon-tien.png`
  - `docs/lich_su/anh/2026-12-27_08_dong-bo-layout-bao-cao.png`
