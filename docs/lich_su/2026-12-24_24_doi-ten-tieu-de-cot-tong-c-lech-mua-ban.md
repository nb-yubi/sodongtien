# Đổi tên tiêu đề hai cột chênh lệch thành TỔNG C.LỆCH (MUA) và TỔNG C.LỆCH (BÁN)

- **Thời gian:** 2026-12-24 21:03
- **Loại:** Điều chỉnh UI
- **Tệp liên quan:** `templates/baocaoloilocophieu.html`, `docs/2.baocaoloilocophieu.md`
- **Trạng thái:** Hoàn tất

## Yêu cầu (nguyên văn)

> Tổng chênh lệch (MUA)SỬA THÀNH TỔNG C.LỆCH (MUA); Tổng chênh lệch (BÁN) SỬA THÀNH TỔNG C.LỆCH (BÁN)

## 1. Nội dung hiện tại (trước khi sửa)

`templates/baocaoloilocophieu.html` (trước):

```html
                <th class="ta-r">Tổng chênh lệch (MUA)</th>
```

```html
                <th class="ta-r">Tổng chênh lệch (BÁN)</th>
```

```html
<script src="{{ url_for('static', filename='pnl-report.js') }}?v=202612242056"></script>
```

`docs/2.baocaoloilocophieu.md` (trước): mục 6 ghi `**Tổng chênh lệch (MUA)**`, mục 8 ghi `**Tổng chênh lệch (BÁN)**`.

## 2. Nội dung sau khi sửa

`templates/baocaoloilocophieu.html` (sau):

```html
                <th class="ta-r">TỔNG C.LỆCH (MUA)</th>
```

```html
                <th class="ta-r">TỔNG C.LỆCH (BÁN)</th>
```

Cache-bust: `pnl-report.css?v=202612242103` và `pnl-report.js?v=202612242103`.

`docs/2.baocaoloilocophieu.md` (sau): mục 6 đổi thành `**TỔNG C.LỆCH (MUA)**`, mục 8 đổi thành `**TỔNG C.LỆCH (BÁN)**`.

## 3. Thay đổi chi tiết

| Hạng mục | Trước | Sau |
|---|---|---|
| Tiêu đề cột 6 | `Tổng chênh lệch (MUA)` | `TỔNG C.LỆCH (MUA)` |
| Tiêu đề cột 8 | `Tổng chênh lệch (BÁN)` | `TỔNG C.LỆCH (BÁN)` |
| Nhãn dòng tổng `tfoot` | `Tổng chênh lệch các mã đang lọc` | Giữ nguyên |
| Công thức / dữ liệu | Không đổi | Không đổi |

## 4. Kiểm chứng

- Đã đối chiếu `templates/baocaoloilocophieu.html`: cột 6 là `TỔNG C.LỆCH (MUA)`, cột 8 là `TỔNG C.LỆCH (BÁN)`.
- Số cột và `colspan` `tfoot` không đổi (5 + 1 + 1 + 1 + 3 = 11).

## 5. Ghi chú / việc còn lại

- Cần tải lại trang trên trình duyệt (Ctrl+F5) để kiểm tra trực quan.
