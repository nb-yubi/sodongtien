# Đổi tiêu đề cột TỔNG TIỀN MUA / TỔNG TIỀN BÁN kèm chú thích xuống dòng

- **Thời gian:** 2026-12-25 10:50
- **Loại:** Điều chỉnh UI
- **Tệp liên quan:** `templates/baocaoloilocophieu.html`, `docs/2.baocaoloilocophieu.md`
- **Trạng thái:** Hoàn tất

## Yêu cầu (nguyên văn)

> vậy bạn sửa thành TỔNG TIỀN MUA (GỒM PHÍ) 2 chữ gồm phí cho xuống hàng
> TỔNG TIỀN BÁN sửa thành TỔNG TIỀN BÁN (TRỪ PHÍ+THUẾ),  (TRỪ PHÍ+THUẾ) CHO XUỐNG HÀNG

## 1. Nội dung hiện tại (trước khi sửa)

`templates/baocaoloilocophieu.html` (trước):

```html
                <th class="ta-r">TỔNG TIỀN MUA</th>
```

```html
                <th class="ta-r">TỔNG TIỀN BÁN</th>
```

## 2. Nội dung sau khi sửa

`templates/baocaoloilocophieu.html` (sau):

```html
                <th class="ta-r">TỔNG TIỀN MUA<br>(GỒM PHÍ)</th>
```

```html
                <th class="ta-r">TỔNG TIỀN BÁN<br>(TRỪ PHÍ+THUẾ)</th>
```

`docs/2.baocaoloilocophieu.md` (sau): mục 6 ghi dòng dưới `(GỒM PHÍ)`; mục 9 ghi dòng dưới `(TRỪ PHÍ+THUẾ)`.

## 3. Thay đổi chi tiết

| Hạng mục | Trước | Sau |
|---|---|---|
| Tiêu đề cột `TỔNG TIỀN MUA` | `TỔNG TIỀN MUA` | `TỔNG TIỀN MUA` + dòng `(GỒM PHÍ)` |
| Tiêu đề cột `TỔNG TIỀN BÁN` | `TỔNG TIỀN BÁN` | `TỔNG TIỀN BÁN` + dòng `(TRỪ PHÍ+THUẾ)` |

## 4. Kiểm chứng

- Chỉ đổi nội dung tiêu đề `<th>` trong template, không đổi logic dữ liệu.

## 5. Ghi chú / việc còn lại

- Cần tải lại trang trên trình duyệt (Ctrl+F5) để kiểm tra trực quan.
