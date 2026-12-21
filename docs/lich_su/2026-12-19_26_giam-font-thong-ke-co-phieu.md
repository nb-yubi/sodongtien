# Giảm font tầng thống kê Cổ phiếu

- **Thời gian:** 2026-12-19 22:02
- **Loại:** Điều chỉnh UI
- **Tệp liên quan:** `static/ledger.css`, `templates/sodautu.html`
- **Trạng thái:** Hoàn tất

## 1. Nội dung hiện tại (trước khi sửa)

CSS tầng KPI có nội dung và khoảng cách lớn:

```css
.kpi {
  padding: 14px 16px;
  gap: 2px;
}

.kpi__label {
  font-size: 11px;
  letter-spacing: 0.4px;
}

.kpi__value {
  font-size: clamp(20px, 1.4vw, 24px);
  letter-spacing: -0.4px;
}

.kpi__meta {
  font-size: 11px;
}
```

## 2. Nội dung sau khi sửa

Chỉ thu gọn font và padding của thẻ thống kê:

```css
.kpi {
  padding: 10px 12px;
  gap: 1px;
}

.kpi__label {
  font-size: 10px;
  letter-spacing: 0.25px;
}

.kpi__value {
  font-size: clamp(17px, 1.15vw, 20px);
  letter-spacing: -0.25px;
}

.kpi__meta {
  font-size: 10px;
  line-height: 14px;
}
```

Đã tăng cache-busting CSS/JS lên `v=202612192202`.
