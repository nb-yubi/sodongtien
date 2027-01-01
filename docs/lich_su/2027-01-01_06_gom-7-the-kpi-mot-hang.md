# Gom 7 thẻ KPI Chi tiêu về một hàng

- **Thời gian:** 2027-01-01 09:53
- **Loại:** Điều chỉnh UI
- **Tệp liên quan:** `static/expense.css`, `templates/quanlychitieu.html`, `specs/spec-menu-chi-tieu.md`
- **Trạng thái:** Hoàn tất

## Yêu cầu (nguyên văn)

> bạn có thể rút 2 dòng này thành 1 dòng không

## 1. Nội dung hiện tại (trước khi sửa)

```css
/* static/expense.css */
.kpi-grid.kpi-grid--7 { grid-template-columns: repeat(7, minmax(0, 1fr)); }
...
@media (min-width: 1181px) {
  .kpi-grid--6 .kpi,
  .kpi-grid--7 .kpi { padding: 10px 8px; }
  .kpi-grid--6 .kpi__label,
  .kpi-grid--7 .kpi__label {
    white-space: normal;
    overflow: visible;
    text-overflow: clip;
    line-height: 12px;
    min-height: 24px;
  }
}

@media (max-width: 1350px) {
  .kpi-grid.kpi-grid--7 { grid-template-columns: repeat(4, minmax(0, 1fr)); }
}

@media (max-width: 1180px) {
  .kpi-grid.kpi-grid--7 { grid-template-columns: repeat(3, minmax(0, 1fr)); }
}

@media (max-width: 1023px) {
  .kpi-grid--3 { grid-template-columns: repeat(2, minmax(0, 1fr)); }
}

@media (max-width: 900px) {
  .kpi-grid.kpi-grid--7 { grid-template-columns: repeat(2, minmax(0, 1fr)); }
}

@media (max-width: 720px) {
  .kpi-grid--3,
  .kpi-grid.kpi-grid--7 { grid-template-columns: 1fr; }
}
```

Do ngưỡng `max-width: 1350px` chuyển sang 4 cột nên ở cửa sổ trình duyệt hẹp hơn (hoặc tỷ lệ hiển thị 125%) 7 thẻ bị xuống 2 hàng.

## 2. Nội dung sau khi sửa

```css
/* static/expense.css */
.kpi-grid.kpi-grid--7 { grid-template-columns: repeat(7, minmax(0, 1fr)); gap: 10px; }
.kpi-grid--7 .kpi { padding: 10px 8px; }
.kpi-grid--7 .kpi__label {
  white-space: normal;
  overflow: visible;
  text-overflow: clip;
  line-height: 12px;
  min-height: 24px;
}
.kpi-grid--7 .kpi__value { font-size: clamp(13px, 1.05vw, 18px); letter-spacing: -0.2px; }
...
@media (max-width: 1180px) {
  .kpi-grid--6 .kpi { padding: 10px 8px; }
  .kpi-grid--6 .kpi__label {
    white-space: normal;
    overflow: visible;
    text-overflow: clip;
    line-height: 12px;
    min-height: 24px;
  }
}

@media (max-width: 1023px) {
  .kpi-grid.kpi-grid--7 { grid-template-columns: repeat(4, minmax(0, 1fr)); }
  .kpi-grid--3 { grid-template-columns: repeat(2, minmax(0, 1fr)); }
}

@media (max-width: 900px) {
  .kpi-grid.kpi-grid--7 { grid-template-columns: repeat(3, minmax(0, 1fr)); }
}

@media (max-width: 720px) {
  .kpi-grid.kpi-grid--7 { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  .kpi-grid--3 { grid-template-columns: 1fr; }
}

@media (max-width: 520px) {
  .kpi-grid.kpi-grid--7 { grid-template-columns: 1fr; }
}
```

Bump cache: `expense.css?v=202701010956`.

## 3. Thay đổi chi tiết

| Hạng mục | Trước | Sau |
|---|---|---|
| Ngưỡng xuống hàng | ≤ 1350px → 4 cột, ≤ 1180px → 3 cột | Giữ 7 cột trên một hàng từ 1024px trở lên |
| Chữ giá trị KPI | Cỡ mặc định `clamp(17px, 1.15vw, 20px)` | Thu gọn `clamp(13px, 1.05vw, 18px)`, khoảng cách thẻ 10px để 7 thẻ vừa một hàng |
| Màn hình hẹp | 4 → 3 → 2 → 1 cột | < 1024px: 4 → 3 → 2 → 1 cột |
