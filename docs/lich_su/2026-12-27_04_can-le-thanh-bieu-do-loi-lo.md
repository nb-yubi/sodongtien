# Canh đều thanh trạng thái biểu đồ Lời / Lỗ theo từng mã

- **Thời gian:** 2026-12-27 20:03
- **Loại:** Điều chỉnh UI
- **Tệp liên quan:** `static/pnl-report.css`, `templates/baocaoloilocophieu.html`
- **Trạng thái:** Hoàn tất

## Yêu cầu (nguyên văn)

> bạn canh chỉnh cá mã khác, thanh trạng thái cũng phải canh đều nhau

Ảnh chụp khung `Lời / Lỗ theo từng mã`: sau lần nới cột nhãn theo nội dung, hai dòng `TCB (đợt 1)`, `TCB (đợt 2)` có cột nhãn rộng hơn nên thanh trạng thái (track) của chúng bắt đầu lệch sang phải so với các mã khác; khoanh đỏ các thanh của `HCM`, `VAB`, `BSR`, `CTG`, `DPG` cần thẳng cột với nhau.

## 1. Nội dung trước khi sửa

### CSS — `static/pnl-report.css`

Cột nhãn dùng `max-content` theo từng dòng nên mỗi dòng có bề rộng cột nhãn khác nhau:

```css
.chart {
  display: flex;
  flex-direction: column;
  gap: 10px;
  max-height: 340px;
  overflow-y: auto;
  padding-right: 2px;
}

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
```

### HTML — `templates/baocaoloilocophieu.html`

```html
<link rel="stylesheet" href="{{ url_for('static', filename='pnl-report.css') }}?v=202612272000">
```

## 2. Nội dung sau khi sửa

### CSS — `static/pnl-report.css`

Cố định bề rộng cột nhãn bằng biến `--chart-ticker-w` dùng chung cho mọi dòng để track và cột giá trị thẳng cột; nhãn đủ chỗ cho `TCB (đợt 1)` (84px) và tự xuống dòng nếu dài hơn:

```css
.chart {
  --chart-ticker-w: 100px;
  display: flex;
  flex-direction: column;
  gap: 10px;
  max-height: 340px;
  overflow-y: auto;
  padding-right: 2px;
}

.chart__row {
  display: grid;
  grid-template-columns: var(--chart-ticker-w) minmax(0, 1fr) 122px;
  align-items: center;
  gap: 10px;
}

.chart__ticker {
  font-family: var(--font-mono);
  font-size: 12px;
  font-weight: 700;
  letter-spacing: 0.3px;
  line-height: 1.2;
  color: var(--on-surface);
  white-space: normal;
  overflow-wrap: break-word;
}
```

```css
@media (max-width: 720px) {
  .chart { --chart-ticker-w: 92px; max-height: none; }
  .chart__row { grid-template-columns: var(--chart-ticker-w) minmax(0, 1fr) 104px; gap: 8px; }
```

### HTML — `templates/baocaoloilocophieu.html`

```html
<link rel="stylesheet" href="{{ url_for('static', filename='pnl-report.css') }}?v=202612272003">
```

## 3. Thay đổi chi tiết

| Hạng mục | Trước | Sau |
|---|---|---|
| Cột nhãn desktop | `minmax(62px, max-content)` — mỗi dòng một khổ | `var(--chart-ticker-w)` = `100px` cho mọi dòng |
| Cột nhãn mobile ≤720px | `minmax(52px, max-content)` | `var(--chart-ticker-w)` = `92px` |
| Nhãn dài | `white-space: nowrap`, có thể tràn | Xuống dòng trong cột cố định, không cắt chữ |
| Track / cột giá trị | Lệch phải ở dòng `TCB (đợt 1/2)` | Bắt đầu và kết thúc cùng tọa độ ở cả 7 dòng |
| Cache CSS | `?v=202612272000` | `?v=202612272003` |

## 4. Kiểm chứng

- Trình duyệt headless (Chromium), `/sodautu/bao-cao-loi-lo`, tài khoản `pb.ngocbich`:
  - Desktop 1440px: 7/7 dòng có `trackLeft = 391px`, `trackWidth = 439.8px`, cột giá trị cùng mép phải `962.8px`; không nhãn nào bị cắt/tràn.
  - Mobile 390px: 7/7 dòng có `trackLeft = 129px`, `trackWidth = 118px`, cột giá trị cùng mép phải `359px`; không nhãn nào bị cắt/tràn, không tràn ngang trang.
  - Không lỗi console, không request thất bại.
- Ảnh chụp: `docs/lich_su/anh/2026-12-27_04_can-le-bieu-do.png`.
