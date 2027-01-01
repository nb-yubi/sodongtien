# Sắp xếp 4 khối phân tích theo đúng số thứ tự 1 → 2 → 3 → 4

- **Thời gian:** 2026-12-28 14:20
- **Loại:** Điều chỉnh UI
- **Tệp liên quan:** `templates/baocaoloilocophieu.html`, `static/pnl-report.css`
- **Trạng thái:** Hoàn tất

## Yêu cầu (nguyên văn)

> bạn điều chỉnh giống như con số tôi để trong hình nhé [ảnh: (1) Cơ cấu tài sản, (2) Lời / Lỗ theo từng mã, (3) Chỉ số hiệu suất, (4) Dòng tiền giao dịch theo tháng]

## 1. Nội dung hiện tại (trước khi sửa)

Hai khối xếp theo cột dọc (trái rộng, phải hẹp):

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
.analysis-col { display: flex; flex-direction: column; gap: 12px; min-width: 0; }
```

## 2. Nội dung sau khi sửa

Bỏ cột dọc, đặt trực tiếp 4 khối vào lưới 2 cột đều theo thứ tự đọc 1 → 2 / 3 → 4:

```html
<section class="analysis-grid analysis-grid--pair">
  <!-- (1) Cơ cấu tài sản -->
  <article class="panel">…</article>
  <!-- (2) Lời / Lỗ theo từng mã -->
  <article class="panel">…</article>
  <!-- (3) Chỉ số hiệu suất -->
  <article class="panel">…</article>
  <!-- (4) Dòng tiền giao dịch theo tháng -->
  <article class="panel">…</article>
</section>
```

```css
.analysis-grid--pair {
  grid-template-columns: repeat(2, minmax(0, 1fr));
  align-items: stretch;
}
```

- Hàng trên: (1) `Cơ cấu tài sản` — (2) `Lời / Lỗ theo từng mã`.
- Hàng dưới: (3) `Chỉ số hiệu suất` — (4) `Dòng tiền giao dịch theo tháng`.
- Màn hình hẹp (≤ 1180px) xếp 1 cột theo đúng thứ tự 1 → 2 → 3 → 4.
- Tăng cache `pnl-report.css` lên `?v=202612281420`.

## 3. Kiểm chứng

- Trình duyệt headless, viewport 1630×900:
  - `Cơ cấu tài sản`: x=264, y=220, rộng 665px.
  - `Lời / Lỗ theo từng mã`: x=941, y=220, rộng 665px.
  - `Chỉ số hiệu suất`: x=264, y=515, rộng 665px.
  - `Dòng tiền giao dịch theo tháng`: x=941, y=515, rộng 665px.
- Không có lỗi console, không có request lỗi.
