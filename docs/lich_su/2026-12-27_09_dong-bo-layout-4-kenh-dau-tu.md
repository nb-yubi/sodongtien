# Đồng bộ kích thước layout 4 kênh đầu tư (Cổ Phiếu, Tiết Kiệm, Chứng Chỉ Quỹ, Tự Động Sinh Lời) theo Phân Quyền Hệ Thống

- **Thời gian:** 2026-12-27 20:55
- **Loại:** Điều chỉnh UI
- **Tệp liên quan:** `static/ledger.css`, `templates/sodautu.html`, `templates/quanlydongtien.html`, `templates/quanlychitieu.html`, `templates/baocaoloilocophieu.html`, `templates/bc_banggia.html`
- **Trạng thái:** Hoàn tất

## Yêu cầu (nguyên văn)

> 4 menu này chưa điều chỉnh, bạn xem lại giúp tôi nhé
> [Image 1]

Ảnh khoanh đỏ 4 mục ở nhóm **KÊNH ĐẦU TƯ** trong thanh điều hướng: `Cổ Phiếu`, `Tiết Kiệm`, `Chứng Chỉ Quỹ`, `Tự Động Sinh Lời`.

## Nguyên nhân

- 4 kênh đầu tư này không mở bằng iframe mà đổi nội dung ngay trong `<main class="main" id="ledger-main">` của trang Sổ Đầu Tư (`sodautu.html`), còn các menu khác (Nguồn Tiền, Chi Tiêu, Báo cáo cổ phiếu, Bảng giá) mở qua iframe có `.page-embed .main`.
- Lần sửa trước chỉ thêm `.page-embed .main { max-width: none; padding: 20px 24px 28px; }`, nên riêng `#ledger-main` của Sổ Đầu Tư vẫn bị `.main` giới hạn `max-width: 1440px` và căn giữa, padding `32px 24px` (ở 1920px: khung chỉ rộng 1440px, cách mép trái/phải phần nội dung ~120px), chưa giống Phân quyền (tràn đầy 1680px, padding `20px 24px 28px`, nội dung cách mép 24px).

## 1. Nội dung trước khi sửa

### `static/ledger.css`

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
/* Cùng kích thước layout với màn hình Phân quyền khi nhúng iframe */
.page-embed .main {
  max-width: none;
  padding: 20px 24px 28px;
}
```

(Chưa có rule riêng cho `#ledger-main`.)

### Cache (`templates/sodautu.html`, `quanlydongtien.html`, `quanlychitieu.html`, `baocaoloilocophieu.html`, `bc_banggia.html`)

```html
<link rel="stylesheet" href="{{ url_for('static', filename='ledger.css') }}?v=202612272047">
```

### Kích thước đo được trước khi sửa (viewport 1920×950)

| Màn hình | Khung `main` | `max-width` | Padding | Nội dung trái/phải (toàn trang) |
|---|---|---|---|---|
| Phân quyền (iframe) | 1680px | `none` | `20px 24px 28px` | 264 / 1896 |
| 4 kênh đầu tư (Sổ Đầu Tư) | 1440px (căn giữa) | `1440px` | `32px 24px` | 384 / 1776 |

## 2. Nội dung sau khi sửa

### `static/ledger.css`

Thêm rule riêng cho `#ledger-main` (chỉ trang Sổ Đầu Tư) dùng cùng kích thước với màn hình nhúng/Phân quyền:

```css
/* Sổ Đầu Tư: 4 kênh đầu tư dùng cùng kích thước với màn hình nhúng/Phân quyền */
#ledger-main {
  max-width: none;
  padding: 20px 24px 28px;
}

/* Cùng kích thước layout với màn hình Phân quyền khi nhúng iframe */
.page-embed .main {
  max-width: none;
  padding: 20px 24px 28px;
}
```

### Cache

```html
<link rel="stylesheet" href="{{ url_for('static', filename='ledger.css') }}?v=202612272055">
```

Áp dụng trong 5 template dùng `ledger.css`: `sodautu.html`, `quanlydongtien.html`, `quanlychitieu.html`, `baocaoloilocophieu.html`, `bc_banggia.html`.

## 3. Thay đổi chi tiết

| Hạng mục | Trước | Sau |
|---|---|---|
| Khung nội dung 4 kênh đầu tư (desktop 1920px) | 1440px, căn giữa, 2 bên dư 120px | 1680px, tràn đầy phần nội dung cạnh thanh điều hướng |
| `max-width` | `1440px` | `none` |
| Padding | `32px 24px` | `20px 24px 28px` (giống Phân quyền) |
| Vị trí tiêu đề (h1) | Cách mép trái 144px, cách top 32px | Cách mép trái 24px, cách top 20px |
| Vị trí khối KPI | Trái 384 / phải 1776 | Trái 264 / phải 1896 (giống Phân quyền: 24px mỗi bên) |
| Mobile 390px | Padding theo mốc 480px (`24px 16px`) | `20px 24px 28px` (giống Phân quyền nhúng) |
| Các màn hình khác | — | Không đổi |

## 4. Kiểm chứng

- Trình duyệt headless (Chromium, tài khoản `pb.ngocbich`), viewport 1920×950, bấm lần lượt 4 mục `Cổ Phiếu`, `Tiết Kiệm`, `Chứng Chỉ Quỹ`, `Tự Động Sinh Lời`:
  - Cả 4 đều có `#ledger-main` rộng 1680px, `max-width: none`, padding `20px 24px 28px`, `gap: 16px`, h1 cách top 20px, nội dung trái 264 / phải 1896 — trùng khớp với Phân quyền mở tại chỗ (iframe rộng 1680px, nội dung trái/phải tương đương 264 / 1896 toàn trang).
  - Không tràn ngang (`overflowX: false`).
- Mobile 390×844: cả 4 kênh đều rộng 390px, padding `20px 24px 28px`, nội dung trái 24 / phải 366, tiêu đề cách top 76px (sau topbar 56px), không tràn ngang; giống Phân quyền nhúng trên mobile.
- Không lỗi console/script.
- Ảnh chụp:
  - `docs/lich_su/anh/2026-12-27_09_dong-bo-layout-4-kenh-dau-tu.png`
  - `docs/lich_su/anh/2026-12-27_09_dong-bo-layout-4-kenh-mobile.png`
