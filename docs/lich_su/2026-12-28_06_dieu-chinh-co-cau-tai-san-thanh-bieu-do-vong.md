# Điều chỉnh Cơ cấu tài sản thành biểu đồ vòng (donut) kèm danh sách tỷ trọng

- **Thời gian:** 2026-12-28 13:30
- **Loại:** Điều chỉnh UI
- **Tệp liên quan:** `templates/baocaoloilocophieu.html`, `static/pnl-report.css`, `static/pnl-report.js`
- **Trạng thái:** Hoàn tất

## Yêu cầu (nguyên văn)

> cơ cấu tài sản bạn điều chỉnh như hình này giúp tôi [ảnh: biểu đồ vòng bên trái có chữ "TỔNG TÀI SẢN / 308,4 tr ₫ / 5 phần" ở giữa; bên phải là danh sách 5 phần gồm chấm màu, mã, giá trị và %]

## 1. Nội dung hiện tại (trước khi sửa)

Khối `Cơ cấu tài sản` dùng thanh chồng ngang và danh sách bên dưới:

```html
<div class="asset-mix__total"><span>Tổng tài sản</span><b>…</b></div>
<div class="asset-mix__stack" role="img" aria-label="Biểu đồ cơ cấu tài sản">…</div>
<ul class="asset-mix__list">…</ul>
```

```css
.asset-mix__stack { display: flex; height: 16px; border-radius: 9999px; overflow: hidden; }
.asset-mix__list { display: flex; flex-direction: column; gap: 6px; max-height: 240px; overflow-y: auto; }
```

## 2. Nội dung sau khi sửa

Bên trái là biểu đồ vòng SVG, giữa vòng ghi `TỔNG TÀI SẢN`, số tiền rút gọn (`tr ₫` / `tỷ ₫`) và số phần; bên phải là danh sách từng phần:

```html
<div class="asset-mix__donut" role="img" aria-label="Biểu đồ cơ cấu tài sản">
  <svg viewBox="0 0 120 120" aria-hidden="true">
    <circle cx="60" cy="60" r="46" fill="none" stroke="var(--surface-low)" stroke-width="14"></circle>
    <circle cx="60" cy="60" r="46" fill="none" stroke="…" stroke-width="14"
      stroke-dasharray="…" stroke-dashoffset="…" transform="rotate(-90 60 60)"></circle>
  </svg>
  <div class="asset-mix__center">
    <span class="asset-mix__label">TỔNG TÀI SẢN</span>
    <b class="asset-mix__total">308,4 tr ₫</b>
    <em class="asset-mix__parts">5 phần</em>
  </div>
</div>
<ul class="asset-mix__list">…</ul>
```

```css
.asset-mix { display: grid; grid-template-columns: 190px minmax(0, 1fr); align-items: center; gap: 24px; min-height: 200px; }
.asset-mix__donut { position: relative; width: 190px; height: 190px; }
.asset-mix__list { display: flex; flex-direction: column; gap: 10px; max-height: 210px; overflow-y: auto; }
.asset-mix__list li { display: grid; grid-template-columns: 10px minmax(0, 1fr) auto 56px; align-items: center; gap: 10px; }
```

- Bảng màu các phần theo thứ tự giống ảnh: xanh lam, xanh ngọc, tím, cam đất, đỏ hồng…
- Phần trăm hiển thị dấu phẩy thập phân (ví dụ `68,9%`); giá trị từng phần vẫn đầy đủ VND.
- Chú thích đầu khối đổi thành `N phần · theo giá trị thị trường`.
- Trên màn hình hẹp: vòng và danh sách xếp dọc, căn giữa.
- Tăng cache `pnl-report.css` và `pnl-report.js` lên `?v=202612281330`.

## 3. Kiểm chứng

- `node --check static/pnl-report.js`: đạt.
- Render template `baocaoloilocophieu.html`: đạt.
- `git diff --check`: đạt.

## 4. Ghi chú / việc còn lại

- Chỉ điều chỉnh tầng thống kê của khối `Cơ cấu tài sản` trong màn hình Báo cáo lời lỗ Cổ phiếu; dữ liệu tính toán giữ nguyên.
