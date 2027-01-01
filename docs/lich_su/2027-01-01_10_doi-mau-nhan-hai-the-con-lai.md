# Đổi màu nhãn `TIỀN MẶT CÒN LẠI` và `TKNH CÒN LẠI` sang màu xanh

- **Thời gian:** 2027-01-01 10:05
- **Loại:** Điều chỉnh UI
- **Tệp liên quan:** `templates/quanlychitieu.html`, `static/expense.css`, `specs/spec-menu-chi-tieu.md`
- **Trạng thái:** Hoàn tất

## Yêu cầu (nguyên văn)

> cho hiển thị màu xanh như số tiền luôn

## 1. Nội dung hiện tại (trước khi sửa)

```html
<!-- templates/quanlychitieu.html -->
<div class="kpi__label">TIỀN MẶT CÒN LẠI</div>
...
<div class="kpi__label">TKNH CÒN LẠI</div>
```

```css
/* static/expense.css */
.kpi__label.kpi__label--error { color: var(--error); }
```

## 2. Nội dung sau khi sửa

```html
<!-- templates/quanlychitieu.html -->
<div class="kpi__label kpi__label--pos">TIỀN MẶT CÒN LẠI</div>
...
<div class="kpi__label kpi__label--pos">TKNH CÒN LẠI</div>
```

```css
/* static/expense.css */
.kpi__label.kpi__label--error { color: var(--error); }
.kpi__label.kpi__label--pos { color: var(--success); }
```

Bump cache: `expense.css?v=202701011005`.

## 3. Thay đổi chi tiết

| Hạng mục | Trước | Sau |
|---|---|---|
| Nhãn `TIỀN MẶT CÒN LẠI` | Màu chữ xám mặc định | Màu xanh lá (`var(--success)`) như số tiền |
| Nhãn `TKNH CÒN LẠI` | Màu chữ xám mặc định | Màu xanh lá (`var(--success)`) như số tiền |
