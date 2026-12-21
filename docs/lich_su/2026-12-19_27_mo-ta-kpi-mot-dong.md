# Hiển thị mô tả KPI trên một dòng

- **Thời gian:** 2026-12-19 22:04
- **Loại:** Điều chỉnh UI
- **Tệp liên quan:** `static/ledger.css`, `templates/sodautu.html`
- **Trạng thái:** Hoàn tất

## 1. Nội dung hiện tại (trước khi sửa)

Mô tả dưới thẻ KPI cho phép xuống dòng, làm phần "Giá vốn BQ..." thành hai dòng.

```css
.kpi__meta {
  font-size: 10px;
  line-height: 14px;
}
```

## 2. Nội dung sau khi sửa

Mô tả KPI ép hiển thị một dòng và rút gọn phần dư bằng dấu ba chấm.

```css
.kpi__meta {
  font-size: 10px;
  line-height: 14px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
```

Đã tăng cache-busting CSS/JS lên `v=202612192204`.
