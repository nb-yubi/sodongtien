# Chi tiêu: xếp 6 thẻ KPI trên một hàng

- **Thời gian:** 2026-12-22 11:27
- **Loại:** Điều chỉnh UI
- **Tệp liên quan:** `templates/quanlychitieu.html`, `static/expense.css`, `docs/3.quanlychitieu.md`
- **Trạng thái:** Hoàn tất

## Yêu cầu (nguyên văn)

> 6 thẻ để trên một dòng

## 1. Nội dung hiện tại (trước khi sửa)

`templates/quanlychitieu.html`:

```html
<link rel="stylesheet" href="{{ url_for('static', filename='expense.css') }}?v=202612211129">
...
      <!-- 6 thẻ KPI trên một hàng -->
      <section class="kpi-grid kpi-grid--3">
```

`static/expense.css` — chỉ có lưới 3 cột cho class cũ; `.kpi__label` trong `ledger.css` dùng `white-space: nowrap` nên nhãn dài sẽ bị cắt khi thu hẹp thẻ:

```css
.kpi-grid--3 { grid-template-columns: repeat(3, minmax(0, 1fr)); }

@media (max-width: 1023px) {
  .kpi-grid--3 { grid-template-columns: repeat(2, minmax(0, 1fr)); }
}
```

## 2. Nội dung sau khi sửa

`templates/quanlychitieu.html` — dùng class 6 cột đã có trong `ledger.css`, tăng version CSS:

```html
<link rel="stylesheet" href="{{ url_for('static', filename='expense.css') }}?v=202612221125">
...
      <!-- 6 thẻ KPI trên một hàng -->
      <section class="kpi-grid kpi-grid--6">
```

`static/expense.css` — cho phép nhãn dài xuống dòng ở màn hình rộng (≥1181px), giảm padding ngang:

```css
/* 6 thẻ KPI Chi tiêu nằm trên một hàng ở màn hình rộng. */
@media (min-width: 1181px) {
  .kpi-grid--6 .kpi { padding: 10px 8px; }
  .kpi-grid--6 .kpi__label {
    white-space: normal;
    overflow: visible;
    text-overflow: clip;
    line-height: 12px;
    min-height: 24px;
  }
}
```

## 3. Thay đổi chi tiết

| Hạng mục | Trước | Sau |
|---|---|---|
| Class lưới KPI | `kpi-grid--3` (3 cột) | `kpi-grid--6` (6 cột) |
| Nhãn thẻ | `nowrap` + ellipsis | Xuống dòng tối đa 2 dòng, cao 24px |
| Padding thẻ | `10px 12px` | `10px 8px` (màn hình ≥1181px) |
| Version CSS | `?v=202612211129` | `?v=202612221125` |

Responsive cũ của `ledger.css` vẫn áp dụng dưới 1181px (3 cột), dưới 900px (2 cột), dưới 720px (1 cột) để tránh thẻ quá chặt trên màn hình nhỏ.

## 4. Kiểm chứng

Trình duyệt headless, viewport 1280px, đã đăng nhập:

- `gridTemplateColumns` = `155.328px × 5 + 155.344px` → đúng 6 cột.
- `tops` của cả 6 thẻ đều bằng `98` → cùng một hàng.
- 6 nhãn đều `truncated: false`, chiều cao nhãn 24px; nhãn `TỔNG CHI TIÊU (TM + TKNH + TD)` xuống 2 dòng đầy đủ.
- Giá trị không đổi: `1.000.000 ₫`, `0 ₫`, `216.300 ₫`, `0 ₫`, `216.300 ₫`, `783.700 ₫`.
- 0 lỗi console, 0 request thất bại.
- Ảnh chụp: `docs/lich_su/anh/2026-12-22_05_kpi-6-the-mot-hang.png` — 6 thẻ nằm ngang, không chồng lấp.

## 5. Ghi chú / việc còn lại

- Vì thẻ hẹp (≈155px), dòng meta của thẻ `TIỀN MẶT CÒN LẠI` bị cắt cuối bằng dấu `…`; nội dung chính (số tiền) vẫn hiển thị đầy đủ. Có thể rút gọn chuỗi `Nguồn tiền · Chi tiêu: …` nếu muốn hiển thị trọn.
- `docs/3.quanlychitieu.md` đã cập nhật ghi chú "xếp trên một hàng ở màn hình rộng".
