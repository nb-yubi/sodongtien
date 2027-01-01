# Sắp xếp lại vị trí 4 khối phân tích trong Báo cáo lời lỗ Cổ phiếu

- **Thời gian:** 2026-12-28 13:45
- **Loại:** Điều chỉnh UI
- **Tệp liên quan:** `templates/baocaoloilocophieu.html`, `static/pnl-report.css`
- **Trạng thái:** Hoàn tất

## Yêu cầu (nguyên văn)

> điều chỉnh vị trí như hình giúp tôi [ảnh: hàng trên gồm Lời / Lỗ theo từng mã (trái) và Chỉ số hiệu suất (phải); hàng dưới gồm Cơ cấu tài sản (trái, cột rộng) và Dòng tiền giao dịch theo tháng (phải, cột hẹp)]

## 1. Nội dung hiện tại (trước khi sửa)

Hai hàng phân tích tách rời, hàng dưới chia đều 1:1 nên Cơ cấu tài sản và Dòng tiền không nằm chung cột với 2 khối phía trên:

```html
<section class="analysis-grid">
  <article class="panel"><!-- Lời / Lỗ theo từng mã --></article>
  <article class="panel"><!-- Chỉ số hiệu suất --></article>
</section>

<section class="analysis-grid analysis-grid--even">
  <article class="panel"><!-- Cơ cấu tài sản --></article>
  <article class="panel"><!-- Dòng tiền giao dịch theo tháng --></article>
</section>
```

```css
.analysis-grid { display: grid; grid-template-columns: minmax(0, 1.7fr) minmax(0, 1fr); gap: 12px; align-items: start; }
.analysis-grid--even { grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); }
```

## 2. Nội dung sau khi sửa

Gộp thành một lưới 2 cột (trái rộng ~1.6fr, phải ~1fr), mỗi cột xếp 2 khối dọc:

```html
<section class="analysis-grid analysis-grid--pair">
  <div class="analysis-col">
    <article class="panel"><!-- Lời / Lỗ theo từng mã --></article>
    <article class="panel"><!-- Cơ cấu tài sản --></article>
  </div>
  <div class="analysis-col">
    <article class="panel"><!-- Chỉ số hiệu suất --></article>
    <article class="panel"><!-- Dòng tiền giao dịch theo tháng --></article>
  </div>
</section>
```

```css
.analysis-grid--pair {
  grid-template-columns: minmax(0, 1.6fr) minmax(0, 1fr);
  align-items: start;
}
.analysis-col {
  display: flex;
  flex-direction: column;
  gap: 12px;
  min-width: 0;
}
```

- Trên màn hình hẹp (≤ 1180px): 2 cột xếp dọc thành 1 cột.
- Tăng cache `pnl-report.css` lên `?v=202612281345`.

## 3. Kiểm chứng

- Render template `baocaoloilocophieu.html`: đạt.
- `git diff --check`: đạt.

## 4. Ghi chú / việc còn lại

- Chỉ đổi bố cục/vị trí 4 khối ở tầng thống kê; nội dung và logic tính toán giữ nguyên.
