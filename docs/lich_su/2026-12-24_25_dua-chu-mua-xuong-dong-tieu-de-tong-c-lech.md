# Đổi tiêu đề TỔNG C.LỆCH (MUA): đưa chữ (MUA) xuống dòng dưới

- **Thời gian:** 2026-12-24 21:07
- **Loại:** Điều chỉnh UI
- **Tệp liên quan:** `templates/baocaoloilocophieu.html`, `docs/2.baocaoloilocophieu.md`
- **Trạng thái:** Hoàn tất

## Yêu cầu (nguyên văn)

> TỔNG C.LỆCH (MUA) SỬA THÀNH TỔNG C.LỆCH , CHỮ (MUA) CHO XUỐNG HÀNG

## 1. Nội dung hiện tại (trước khi sửa)

Tiêu đề cột 6 hiển thị trên một dòng: `TỔNG C.LỆCH (MUA)`.

`templates/baocaoloilocophieu.html` (trước):

```html
                <th class="ta-r">TỔNG C.LỆCH (MUA)</th>
```

```html
<script src="{{ url_for('static', filename='pnl-report.js') }}?v=202612242103"></script>
```

## 2. Nội dung sau khi sửa

Tiêu đề cột 6 thành `TỔNG C.LỆCH` ở dòng trên, `(MUA)` xuống dòng dưới (dùng thẻ `<br>`); cột `TỔNG C.LỆCH (BÁN)` giữ nguyên.

`templates/baocaoloilocophieu.html` (sau):

```html
                <th class="ta-r">TỔNG C.LỆCH<br>(MUA)</th>
```

Cache-bust: `pnl-report.css?v=202612242107` và `pnl-report.js?v=202612242107`.

`docs/2.baocaoloilocophieu.md` (sau): mục 6 ghi `**TỔNG C.LỆCH**` kèm chú thích dòng dưới ghi `(MUA)`.

## 3. Thay đổi chi tiết

| Hạng mục | Trước | Sau |
|---|---|---|
| Tiêu đề cột 6 | `TỔNG C.LỆCH (MUA)` (1 dòng) | `TỔNG C.LỆCH` / `(MUA)` (2 dòng) |
| Tiêu đề cột 8 | `TỔNG C.LỆCH (BÁN)` | Giữ nguyên |
| Công thức / dữ liệu | Không đổi | Không đổi |

## 4. Kiểm chứng

- Đã đối chiếu `templates/baocaoloilocophieu.html`: `<th>` cột 6 chứa `TỔNG C.LỆCH<br>(MUA)`.
- 11 cột và `colspan` `tfoot` không đổi.

## 5. Ghi chú / việc còn lại

- Cần tải lại trang trên trình duyệt (Ctrl+F5) để kiểm tra trực quan.
