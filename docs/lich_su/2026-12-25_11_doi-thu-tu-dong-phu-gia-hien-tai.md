# Đổi thứ tự dòng trong ô Giá hiện tại: Giá → /CP → %

- **Thời gian:** 2026-12-25 10:30
- **Loại:** Điều chỉnh UI
- **Tệp liên quan:** `static/pnl-report.js`, `templates/baocaoloilocophieu.html`, `docs/2.baocaoloilocophieu.md`
- **Trạng thái:** Hoàn tất

## Yêu cầu (nguyên văn)

> bạn di chuyển giá để lên trên % nha
> (Xác nhận lại: chọn thứ tự `Giá → /CP → %`)

## 1. Nội dung hiện tại (trước khi sửa)

`static/pnl-report.js` (trước):

```javascript
      (lechPct !== null
        ? '<span class="sub ' + (lechPct > 0 ? 'pos' : lechPct < 0 ? 'neg' : '') + '">' + phanTram(lechPct) + '</span>'
        : '') +
      (qtySpread
        ? '<span class="sub ' + (chenh > 0 ? 'pos' : chenh < 0 ? 'neg' : '') + '">' + dauTien(moiCp) + '/CP</span>'
        : '') + '</td>';
```

## 2. Nội dung sau khi sửa

`static/pnl-report.js` (sau):

```javascript
      (qtySpread
        ? '<span class="sub ' + (chenh > 0 ? 'pos' : chenh < 0 ? 'neg' : '') + '">' + dauTien(moiCp) + '/CP</span>'
        : '') +
      (lechPct !== null
        ? '<span class="sub ' + (lechPct > 0 ? 'pos' : lechPct < 0 ? 'neg' : '') + '">' + phanTram(lechPct) + '</span>'
        : '') + '</td>';
```

`templates/baocaoloilocophieu.html` (sau): cache-bust `pnl-report.js?v=202612251030`.

`docs/2.baocaoloilocophieu.md` (sau): mục 5 mô tả thứ tự dòng phụ `/CP` rồi `%`.

## 3. Thay đổi chi tiết

| Hạng mục | Trước | Sau |
|---|---|---|
| Ô `Giá hiện tại` | Giá → `%` → `/CP` (vd `22.100` → `+13.7%` → `+2.631/CP`) | Giá → `/CP` → `%` (vd `22.100` → `+2.631/CP` → `+13.7%`) |

## 4. Kiểm chứng

- `node --check static/pnl-report.js` không báo lỗi cú pháp.

## 5. Ghi chú / việc còn lại

- Cần tải lại trang trên trình duyệt (Ctrl+F5) để kiểm tra trực quan.
