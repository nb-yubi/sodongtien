# Hiển thị đầy đủ nhãn đợt trên biểu đồ Lời / Lỗ theo từng mã

- **Thời gian:** 2026-12-27 20:00
- **Loại:** Điều chỉnh UI
- **Tệp liên quan:** `static/pnl-report.css`, `templates/baocaoloilocophieu.html`
- **Trạng thái:** Hoàn tất

## Yêu cầu (nguyên văn)

> không thấy chữ, điều chỉnh giúp tôi

Ảnh chụp khung `Lời / Lỗ theo từng mã` của màn hình **Báo cáo lời lỗ cổ phiếu**: hai nhãn `TCB (đợt 1)` và `TCB (đợt 2)` bị cắt còn `TCB (đợt…` (khoanh đỏ), không đọc được số đợt.

## 1. Nội dung trước khi sửa

### CSS — `static/pnl-report.css`

Cột nhãn cố định 62px (mobile 52px) và cắt chữ bằng dấu ba chấm:

```css
.chart__row {
  display: grid;
  grid-template-columns: 62px minmax(0, 1fr) 122px;
  align-items: center;
  gap: 10px;
}

.chart__ticker {
  font-family: var(--font-mono);
  font-size: 12px;
  font-weight: 700;
  letter-spacing: 0.3px;
  color: var(--on-surface);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
```

```css
@media (max-width: 720px) {
  .chart { max-height: none; }
  .chart__row { grid-template-columns: 52px minmax(0, 1fr) 104px; gap: 8px; }
  .chart__val { font-size: 11px; }
```

### HTML — `templates/baocaoloilocophieu.html`

```html
<link rel="stylesheet" href="{{ url_for('static', filename='pnl-report.css') }}?v=202612251145">
```

## 2. Nội dung sau khi sửa

### CSS — `static/pnl-report.css`

Cột nhãn co giãn tối thiểu 62px theo nội dung (`max-content`), bỏ `overflow`/`text-overflow: ellipsis` để chữ không bị cắt:

```css
.chart__row {
  display: grid;
  grid-template-columns: minmax(62px, max-content) minmax(0, 1fr) 122px;
  align-items: center;
  gap: 10px;
}

.chart__ticker {
  font-family: var(--font-mono);
  font-size: 12px;
  font-weight: 700;
  letter-spacing: 0.3px;
  color: var(--on-surface);
  white-space: nowrap;
}
```

```css
@media (max-width: 720px) {
  .chart { max-height: none; }
  .chart__row { grid-template-columns: minmax(52px, max-content) minmax(0, 1fr) 104px; gap: 8px; }
  .chart__val { font-size: 11px; }
```

### HTML — `templates/baocaoloilocophieu.html`

```html
<link rel="stylesheet" href="{{ url_for('static', filename='pnl-report.css') }}?v=202612272000">
```

## 3. Thay đổi chi tiết

| Hạng mục | Trước | Sau |
|---|---|---|
| Cột nhãn mã/đợt (desktop) | `62px` cố định | `minmax(62px, max-content)` — rộng đủ theo nội dung |
| Cột nhãn mã/đợt (mobile ≤720px) | `52px` cố định | `minmax(52px, max-content)` |
| Cắt chữ | `overflow: hidden; text-overflow: ellipsis` | Bỏ, hiển thị đầy đủ |
| Cache CSS | `?v=202612251145` | `?v=202612272000` |

## 4. Kiểm chứng

- Kiểm tra bằng trình duyệt headless (Chromium) trên `/sodautu/bao-cao-loi-lo`, tài khoản `pb.ngocbich`:
  - Tải đúng `/static/pnl-report.css?v=202612272000`.
  - 7 dòng biểu đồ: `TCB (đợt 1)` và `TCB (đợt 2)` hiện đầy đủ chữ, không còn dấu `…`; `scrollWidth = clientWidth = 84px` cho cả hai, các mã khác 62px.
  - Viewport 390px: cả 7 nhãn đều hiện đủ, không tràn ngang trang; thanh bar còn 126–158px.
  - Không lỗi console, không request thất bại.

## 5. Ghi chú

- `title` của nhãn vẫn giữ nguyên để hiện tooltip nếu tên mã/đợt quá dài.
- Các thay đổi khác đang có trong working tree (Phân quyền, menu, …) giữ nguyên, không bị ảnh hưởng.
