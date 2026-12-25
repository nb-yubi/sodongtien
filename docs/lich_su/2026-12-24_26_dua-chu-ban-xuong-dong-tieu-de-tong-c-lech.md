# Đổi tiêu đề TỔNG C.LỆCH (BÁN): đưa chữ (BÁN) xuống dòng dưới

- **Thời gian:** 2026-12-24 21:09
- **Loại:** Điều chỉnh UI
- **Tệp liên quan:** `templates/baocaoloilocophieu.html`, `docs/2.baocaoloilocophieu.md`
- **Trạng thái:** Hoàn tất

## Yêu cầu (nguyên văn)

> TỔNG C.LỆCH (BÁN) CŨNG LÀM GIỐNG VẬY

## 1. Nội dung hiện tại (trước khi sửa)

Tiêu đề cột 8 hiển thị trên một dòng: `TỔNG C.LỆCH (BÁN)` (trong khi cột 6 đã tách `(MUA)` xuống dòng dưới).

`templates/baocaoloilocophieu.html` (trước):

```html
                <th class="ta-r">TỔNG C.LỆCH (BÁN)</th>
```

```html
<script src="{{ url_for('static', filename='pnl-report.js') }}?v=202612242107"></script>
```

## 2. Nội dung sau khi sửa

Tiêu đề cột 8 thành `TỔNG C.LỆCH` ở dòng trên, `(BÁN)` xuống dòng dưới (dùng thẻ `<br>`), giống cột 6.

`templates/baocaoloilocophieu.html` (sau):

```html
                <th class="ta-r">TỔNG C.LỆCH<br>(BÁN)</th>
```

Cache-bust: `pnl-report.css?v=202612242109` và `pnl-report.js?v=202612242109`.

`docs/2.baocaoloilocophieu.md` (sau): mục 8 ghi `**TỔNG C.LỆCH**` kèm chú thích dòng dưới ghi `(BÁN)`.

## 3. Thay đổi chi tiết

| Hạng mục | Trước | Sau |
|---|---|---|
| Tiêu đề cột 8 | `TỔNG C.LỆCH (BÁN)` (1 dòng) | `TỔNG C.LỆCH` / `(BÁN)` (2 dòng) |
| Tiêu đề cột 6 | `TỔNG C.LỆCH` / `(MUA)` | Giữ nguyên |
| Công thức / dữ liệu | Không đổi | Không đổi |

## 4. Kiểm chứng

- Đã đối chiếu `templates/baocaoloilocophieu.html`: `<th>` cột 8 chứa `TỔNG C.LỆCH<br>(BÁN)`.
- 11 cột và `colspan` `tfoot` không đổi.

## 5. Ghi chú / việc còn lại

- Cần tải lại trang trên trình duyệt (Ctrl+F5) để kiểm tra trực quan.
