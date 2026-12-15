# Chặn bán cổ phiếu vượt số lượng nắm giữ

- **Thời gian:** 2026-12-15 15:57
- **Loại:** Sửa lỗi / Dữ liệu
- **Tệp liên quan:** `static/ledger.js`, `sodautu.py`
- **Trạng thái:** Hoàn tất

## Yêu cầu (nguyên văn)

> về chức năng mua bán cổ phiếu, nếu nhập số lượng bán nhiều hơn số lượng mua + cổ tức thì thông báo lỗi lên không cho save

## 1. Nội dung hiện tại (trước khi sửa)

Biểu mẫu Thêm/Sửa cho phép nhập số lượng bán mà không kiểm tra tổng số cổ phiếu thực tế đang nắm giữ.

Máy chủ chỉ kiểm tra số lượng/gía phải lớn hơn 0, sau đó ghi giao dịch bán vào cơ sở dữ liệu.

## 2. Nội dung sau khi sửa

Trước khi lưu ở giao diện:

```javascript
kiemTraLuongBan(du);
kiemTraLuongBan(du, id);
```

Hàm tính số lượng:

```text
Đang nắm giữ = Tổng mua + Cổ tức bằng cổ phiếu - Tổng đã bán
```

Khi số lượng bán mới lớn hơn số đang nắm giữ, form hiển thị thông báo lỗi và không gọi API lưu.

Máy chủ cũng thực hiện kiểm tra lại bằng dữ liệu trong cơ sở dữ liệu trước khi ghi:

```python
if so_ban_moi > dang_nam_giu:
    raise ValueError(
        "Số lượng bán ... CP vượt quá số lượng đang nắm giữ ..."
    )
```

## 3. Thay đổi chi tiết

| Hạng mục | Trước | Sau |
|---|---|---|
| Kiểm tra thêm bán | Chỉ kiểm tra qty/gía > 0 | Kiểm tra không vượt số đang nắm giữ |
| Kiểm tra sửa bán | Không kiểm tra tồn kho | Loại giao dịch đang sửa khỏi tổng đã bán |
| Cổ tức bằng cổ phiếu | Không tính vào giới hạn bán | Tính cộng vào số đang nắm giữ |
| Khi vượt giới hạn | Ghi được giao dịch | Hiện lỗi và chặn lưu |
| Kiểm tra máy chủ | Chưa có kiểm tra bán vượt kho | Kiểm tra lại toàn bộ dữ liệu trước khi ghi |

## 4. Kiểm chứng

- `static/ledger.js` kiểm tra cú pháp JavaScript thành công.
- `sodautu.py` compile Python thành công.
- Thêm và sửa giao dịch bán đều gọi hàm kiểm tra số lượng.
- Máy chủ có lớp chặn thứ hai trước khi insert/update.
