# Cân đều khoảng cách giữa 4 nhóm menu ở thanh điều hướng trái

- **Thời gian:** 2026-12-27 21:07
- **Loại:** Điều chỉnh UI
- **Tệp liên quan:** `static/ledger.css`, `templates/sodautu.html`, `templates/quanlydongtien.html`, `templates/quanlychitieu.html`, `templates/baocaoloilocophieu.html`, `templates/bc_banggia.html`
- **Trạng thái:** Hoàn tất

## Yêu cầu (nguyên văn)

> 4 khoảng cách này không bằng nhau , bạn điều chỉnh giúp tôi [Image 1] .

Ảnh chụp 4 nhóm menu ở thanh điều hướng trái đang thu gọn: `KÊNH ĐẦU TƯ`, `THU CHI`, `BÁO CÁO`, `DỮ LIỆU HỆ THỐNG`, khoảng cách giữa `KÊNH ĐẦU TƯ` và `THU CHI` nhỏ hơn rõ rệt so với các nhóm còn lại.

## Nguyên nhân

- Trong `templates/sodautu.html`, 2 nhóm `Kênh đầu tư` và `Thu chi` cùng nằm chung trong một `<nav class="rail__group" id="rail-categories">` (2 `.rail__nav` con), nên chịu `gap: 2px` của `.rail__group`.
- 2 nhóm `Báo cáo` và `Dữ liệu hệ thống` là 2 `.rail__group` riêng, là con trực tiếp của `.rail` nên chịu `gap: 20px` của `.rail`.
- Ngoài ra `.rail__children` có `margin-bottom: 6px`, khiến khoảng cách sau một nhóm đang mở là `20 + 6 = 26px`, còn sau nhóm thu gọn là `20px` — không đồng đều khi các nhóm ở trạng thái mở/thu gọn khác nhau.

## 1. Nội dung trước khi sửa

### `static/ledger.css`

```css
.rail__group { display: flex; flex-direction: column; gap: 2px; }
```

```css
.rail__children {
  display: none;
  flex-direction: column;
  gap: 2px;
  margin: 2px 0 6px 10px;
  padding-left: 8px;
  border-left: 1px solid var(--outline-variant);
}
```

Chưa có rule riêng cho `#rail-categories`.

### Cache

```html
<link rel="stylesheet" href="{{ url_for('static', filename='ledger.css') }}?v=202612272055">
```

### Khoảng cách đo được trước khi sửa (các nhóm thu gọn)

| Cặp nhóm | Khoảng cách giữa đáy nhóm trước và đỉnh tiêu đề nhóm sau |
|---|---|
| Kênh đầu tư → Thu chi | 2px (cùng trong `#rail-categories`) |
| Thu chi → Báo cáo | 20px |
| Báo cáo → Dữ liệu hệ thống | 20px |

(Khi mở nhóm: cộng thêm 6px `margin-bottom` của `.rail__children`.)

## 2. Nội dung sau khi sửa

### `static/ledger.css`

```css
.rail__group { display: flex; flex-direction: column; gap: 2px; }

/* Sổ Đầu Tư: các nhóm menu cách đều nhau như các nhóm độc lập */
#rail-categories { gap: 20px; }
```

```css
.rail__children {
  display: none;
  flex-direction: column;
  gap: 2px;
  margin: 2px 0 0 10px;
  padding-left: 8px;
  border-left: 1px solid var(--outline-variant);
}
```

### Cache

```html
<link rel="stylesheet" href="{{ url_for('static', filename='ledger.css') }}?v=202612272106">
```

Áp dụng trong 5 template dùng `ledger.css`: `sodautu.html`, `quanlydongtien.html`, `quanlychitieu.html`, `baocaoloilocophieu.html`, `bc_banggia.html`.

## 3. Thay đổi chi tiết

| Hạng mục | Trước | Sau |
|---|---|---|
| Khoảng cách `Kênh đầu tư` → `Thu chi` | `2px` (khi thu gọn) | `20px` |
| Khoảng cách `Thu chi` → `Báo cáo` | `20px` | `20px` |
| Khoảng cách `Báo cáo` → `Dữ liệu hệ thống` | `20px` | `20px` |
| Khoảng cách sau nhóm đang mở | `26px` (`20px + margin-bottom 6px`) | `20px` (bỏ `margin-bottom` của `.rail__children`) |
| 4 khoảng cách khi thu gọn / mở xen kẽ | Không đều | Đều `20px` ở mọi trạng thái |

## 4. Kiểm chứng

- Trình duyệt headless (Chromium, tài khoản `pb.ngocbich`), `/sodautu/`:
  - Mở tất cả nhóm: khoảng cách giữa 4 nhóm đều `20px`.
  - Thu gọn tất cả: khoảng cách đều `20px`.
  - Chỉ mở 1 nhóm, các nhóm khác thu gọn: khoảng cách giữa các nhóm vẫn đều `20px`.
  - Không lỗi console/script.
- Ảnh chụp: `docs/lich_su/anh/2026-12-27_10_cach-deu-nhom-menu-trai.png`
