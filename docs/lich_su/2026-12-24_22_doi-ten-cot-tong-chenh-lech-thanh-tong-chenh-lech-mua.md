# Đổi tên cột Tổng chênh lệch thành Tổng chênh lệch (MUA)

- **Thời gian:** 2026-12-24 20:52
- **Loại:** Điều chỉnh UI
- **Tệp liên quan:** `templates/baocaoloilocophieu.html`, `docs/2.baocaoloilocophieu.md`
- **Trạng thái:** Hoàn tất

## Yêu cầu (nguyên văn)

> điều chỉnh tên Tổng chênh lệch thành Tổng chênh lệch (MUA)

## 1. Nội dung hiện tại (trước khi sửa)

Tiêu đề cột trong bảng Báo cáo lời lỗ cổ phiếu đang là `Tổng chênh lệch`.

`templates/baocaoloilocophieu.html` (trước):

```html
                <th class="ta-r">Tổng chênh lệch</th>
```

```html
<script src="{{ url_for('static', filename='pnl-report.js') }}?v=202612241958"></script>
```

`docs/2.baocaoloilocophieu.md` (trước): mục 6 ghi `**Tổng chênh lệch**`.

## 2. Nội dung sau khi sửa

Tiêu đề cột đổi thành `Tổng chênh lệch (MUA)`; công thức, dòng phụ `/CP` và dòng tổng `tfoot` giữ nguyên.

`templates/baocaoloilocophieu.html` (sau):

```html
                <th class="ta-r">Tổng chênh lệch (MUA)</th>
```

```html
<script src="{{ url_for('static', filename='pnl-report.js') }}?v=202612242052"></script>
```

`docs/2.baocaoloilocophieu.md` (sau): mục 6 đổi thành `**Tổng chênh lệch (MUA)**`.

## 3. Thay đổi chi tiết

| Hạng mục | Trước | Sau |
|---|---|---|
| Tiêu đề cột 6 | `Tổng chênh lệch` | `Tổng chênh lệch (MUA)` |
| Nhãn dòng tổng `tfoot` | `Tổng chênh lệch các mã đang lọc` | Giữ nguyên |
| Công thức / dữ liệu cột | Không đổi | Không đổi |

## 4. Kiểm chứng

- Đã đối chiếu `templates/baocaoloilocophieu.html`: cột 6 là `Tổng chênh lệch (MUA)`.
- Số cột và `colspan` `tfoot` không đổi (5 + 1 + 4 = 10).

## 5. Ghi chú / việc còn lại

- Cần tải lại trang trên trình duyệt (Ctrl+F5) để kiểm tra trực quan.
