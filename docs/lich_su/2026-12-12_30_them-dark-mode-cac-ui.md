# Thêm dark mode cho các màn hình còn thiếu

- **Thời gian:** 2026-12-12 22:06
- **Loại:** Điều chỉnh UI
- **Tệp liên quan:** `templates/baocaoloilocophieu.html`, `templates/quanlychitieu.html`, `templates/quanlydongtien.html`, `templates/index.html`, `templates/login.html`, `static/theme.css`, `static/ledger.css`, `static/cashflow.js`, `static/expense.js`
- **Trạng thái:** Hoàn tất

## Yêu cầu (nguyên văn)

> bạn kiểm tra xem nhưng UI nào chưa có chức năng dark mode thì thêm vô cho tôi

## 1. Nội dung hiện tại (trước khi sửa)

Trước khi sửa, **chỉ màn hình Sổ đầu tư** có dark mode:

- `templates/sodautu.html` — có `theme.css`, đoạn script đặt `data-theme` trước khi vẽ trang, ô chọn `.theme-pick`, và `theme.js`.

5 màn hình còn lại **chưa có** dark mode (không nạp `theme.css`, không có ô chọn, không có `theme.js`):

| Màn hình | Tệp | Tình trạng |
|---|---|---|
| Báo cáo lời lỗ cổ phiếu | `templates/baocaoloilocophieu.html` | Không có dark mode |
| Quản lý chi tiêu | `templates/quanlychitieu.html` | Không có dark mode |
| Quản lý dòng tiền & tiền mặt | `templates/quanlydongtien.html` | Không có dark mode |
| Trang tạm sau đăng nhập | `templates/index.html` | Không có dark mode |
| Đăng nhập | `templates/login.html` | Không có dark mode |

Đoạn `<head>` cũ (ví dụ màn hình Báo cáo lời lỗ):

```html
<link rel="stylesheet" href="{{ url_for('static', filename='vendor/flatpickr.min.css') }}">
<link rel="stylesheet" href="{{ url_for('static', filename='ledger.css') }}">
<link rel="stylesheet" href="{{ url_for('static', filename='pnl-report.css') }}">
</head>
```

Cụm nút tiêu đề cũ:

```html
<div class="page-head__actions">
  <a class="btn btn--ghost" href="{{ url_for('sodautu.trang_chu') }}">
    <svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><use href="#i-back"></use></svg>Về sổ giao dịch
  </a>
</div>
```

Ngoài ra, màu biểu đồ ở trang Chi tiêu / Dòng tiền được gán cứng trong JS theo bảng màu sáng:

```js
// static/cashflow.js
var MAU_LOAI = { inflow: '#137333', reinvest: '#1b4965', withdraw: '#9a5b00' };
var MAU_NGUON = {
  'Cổ phiếu': '#1b4965',
  'Tiết kiệm': '#006a60',
  'Chứng chỉ quỹ': '#4b3f8f',
  'Tự động sinh lời': '#b26a00',
  'Tiền mặt': '#5c6670'
};
```

```js
// static/expense.js
var MAU_DANH_MUC = {
  'Ăn uống': '#b26a00',
  'Nhà cửa': '#006a60',
  'Di chuyển': '#4b3f8f',
  'Mua sắm': '#a43a6b',
  'Gia đình & Khác': '#5c6670'
};
```

## 2. Nội dung sau khi sửa

Cả 6 màn hình đều nạp `theme.css`, đặt `data-theme` trước khi vẽ trang (chống nháy trắng), có ô chọn Sáng/Tối và nạp `theme.js`.

`<head>` mới (ví dụ màn hình Báo cáo lời lỗ):

```html
<link rel="stylesheet" href="{{ url_for('static', filename='vendor/flatpickr.min.css') }}">
<link rel="stylesheet" href="{{ url_for('static', filename='ledger.css') }}">
<link rel="stylesheet" href="{{ url_for('static', filename='pnl-report.css') }}">
<link rel="stylesheet" href="{{ url_for('static', filename='theme.css') }}">
<script>
  try { if (localStorage.getItem('giao-dien') === 'toi') document.documentElement.setAttribute('data-theme', 'dark'); } catch (e) { /* bỏ qua */ }
</script>
</head>
```

Cụm nút tiêu đề mới (3 màn hình có thanh tiêu đề):

```html
<div class="page-head__actions">
  <label class="theme-pick" title="Chọn màu giao diện">
    <svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><use href="#i-theme"></use></svg>
    <select class="theme-select" aria-label="Màu giao diện">
      <option value="sang">Sáng</option>
      <option value="toi">Tối</option>
    </select>
  </label>
  <a class="btn btn--ghost" href="{{ url_for('sodautu.trang_chu') }}">
    <svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><use href="#i-back"></use></svg>Về sổ giao dịch
  </a>
</div>
```

Trang tạm sau đăng nhập: ô chọn nằm trên thanh trên cùng, cạnh tên người dùng.
Trang đăng nhập: ô chọn nổi ở góc trên phải (`theme-pick--float`).

Màu biểu đồ chuyển sang biến CSS nên tự đổi theo giao diện:

```js
// static/cashflow.js
var MAU_LOAI = { inflow: 'var(--success)', reinvest: 'var(--cat-cp)', withdraw: 'var(--warning)' };
var MAU_NGUON = {
  'Cổ phiếu': 'var(--cat-cp)',
  'Tiết kiệm': 'var(--cat-tk)',
  'Chứng chỉ quỹ': 'var(--cat-ccq)',
  'Tự động sinh lời': 'var(--cat-td)',
  'Tiền mặt': 'var(--cat-tm)'
};
```

```js
// static/expense.js
var MAU_DANH_MUC = {
  'Ăn uống': 'var(--cat-td)',
  'Nhà cửa': 'var(--cat-tk)',
  'Di chuyển': 'var(--cat-ccq)',
  'Mua sắm': 'var(--cat-shop)',
  'Gia đình & Khác': 'var(--cat-tm)'
};
```

Bổ sung trong `static/theme.css` (rút gọn):

```css
/* Giữ phân biệt màu cho từng danh mục chi tiêu ở chế độ tối */
:root[data-theme="dark"] .cat-badge[data-cat="Ăn uống"] {
  background: rgba(240, 189, 129, 0.14);
  color: var(--cat-td);
}

:root[data-theme="dark"] .chip--in {
  background: var(--success-container);
  border-color: rgba(123, 220, 157, 0.35);
  color: var(--on-success-container);
}

:root[data-theme="dark"] .btn--primary:active { background: #7fb3d6; }

/* Trang đăng nhập */
:root[data-theme="dark"] .auth__brand {
  background:
    radial-gradient(120% 90% at 100% 0%, rgba(111, 216, 200, 0.16) 0%, transparent 55%),
    linear-gradient(160deg, var(--primary-container) 0%, #12303f 70%);
  color: #eaf6ff;
}
```

## 3. Thay đổi chi tiết

| Hạng mục | Trước | Sau |
|---|---|---|
| Màn hình có dark mode | 1/6 (Sổ đầu tư) | 6/6 |
| `theme.css` + script chống nháy | Chỉ `sodautu.html` | Cả 6 template |
| Ô chọn Sáng/Tối | Chỉ `sodautu.html` | 6/6 (đăng nhập: nút nổi góc phải) |
| `theme.js` | Chỉ `sodautu.html` | Cả 6 template |
| Màu biểu đồ Chi tiêu / Dòng tiền | Hex cố định (tối trên nền tối) | Biến CSS `var(--cat-*)`, tự đổi màu |
| Badge danh mục, chip, flow-badge | Nền sáng cố định | Nền tối trong suốt, giữ màu nhận diện |
| Nút chính khi nhấn | `#002435` (tối) | `#7fb3d6` ở chế độ tối |
| Biểu tượng lịch trong ô ngày | Nét màu tối `#41474d` | Nét sáng `#c1c7ce` ở chế độ tối |
| Biểu đồ lời/lỗ | Gradient xanh/đỏ đậm | Gradient sáng hơn ở chế độ tối |
| Biến màu mới | — | `--cat-shop` (Mua sắm) cho cả 2 chế độ |

## 4. Kiểm chứng

Dựng bản xem trước tĩnh từ chính các template (thay `url_for` bằng đường dẫn tĩnh), chạy trình duyệt headless kiểm tra:

- Cả 6 trang khi đặt `localStorage['giao-dien'] = 'toi'`: `data-theme="dark"`, nền `rgb(16, 20, 21)`, chữ `rgb(224, 227, 229)`, ô chọn hiển thị đúng "Tối".
- Đổi ô chọn sang "Sáng": thuộc tính `data-theme` được gỡ, nền về `rgb(248, 249, 251)`, lưu `giao-dien = sang`; mở trang khác vẫn giữ giao diện sáng; đổi lại "Tối" lưu đúng.
- Không có lỗi console và không có yêu cầu mạng thất bại (0 lỗi).
- Ảnh chụp ở chế độ tối: Đăng nhập, Chi tiêu, Dòng tiền, Báo cáo lời lỗ, Sổ đầu tư — bố cục, độ tương phản đạt; không tràn ngang ở khổ 390px (`overflowX = 0` cho cả 6 trang).

## 5. Ghi chú / việc còn lại

- Lựa chọn giao diện dùng chung một khoá `giao-dien` trong `localStorage`, nên đổi ở trang nào cũng áp dụng cho tất cả các trang.
- Chưa chạy được server Flask thật trong môi trường này vì thiếu Python và `.env` Supabase; phần kiểm chứng dùng bản render tĩnh của template + tài nguyên `static/` thật.
- Nếu sau này thêm màn hình mới, cần nạp `theme.css` sau CSS riêng của trang, thêm đoạn script đặt `data-theme` trong `<head>`, ô `.theme-pick` và `theme.js` ở cuối trang.
