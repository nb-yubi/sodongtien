# Kiểm tra khống chế số tiền rút so với tiền mặt hiện có khi thêm mới ở Chi tiêu

- **Thời gian:** 2026-12-23 09:44
- **Loại:** Kiểm tra
- **Tệp liên quan:** `static/expense.js`, `chitieu.py`
- **Trạng thái:** Hoàn tất

## Yêu cầu (nguyên văn)

> bạn kiểm tra khi thêm mới với mục rút tiền thì số tiền lớn hon số tiền mặt hiện có thì chương trình có khống chế không cho save không

## 1. Nội dung hiện tại (trước khi sửa)

`static/expense.js` — `luuForm` chỉ kiểm tra nội dung và số tiền tối thiểu:

```javascript
    if (!du.tx_date) du.tx_date = homNayISO();
    if (!du.title) return hienLoi('Chưa nhập nội dung khoản thu / chi.');
    if (du.amount < 1000) return hienLoi('Số tiền tối thiểu là 1.000 ₫.');
```

`chitieu.py` — `chuan_bi_ghi` chỉ kiểm tra danh mục, nội dung, số tiền > 0, nguồn tiền, ngày, nhóm:

```python
    amount = _so(d.get("amount"))
    if amount <= 0:
        raise ValueError("Số tiền phải lớn hơn 0.")
```

Không có đoạn mã nào so sánh số tiền rút với số tiền mặt hiện có.

## 2. Nội dung sau khi sửa

Không sửa mã. Kết luận: **Chương trình hiện không khống chế** việc lưu giao dịch rút tiền có số tiền lớn hơn số tiền mặt hiện có ở menu Chi tiêu. Cả phía giao diện và máy chủ đều không kiểm tra số dư tiền mặt trước khi lưu.

## 3. Thay đổi chi tiết

| Hạng mục | Trước | Sau |
|---|---|---|
| Khống chế rút vượt tiền mặt | Không có | Không đổi (chỉ kiểm tra, chưa sửa) |

## 4. Kiểm chứng

- Đọc hàm `luuForm` trong `static/expense.js`.
- Đọc hàm `chuan_bi_ghi` và các route thêm/sửa trong `chitieu.py`.
- Không tìm thấy kiểm tra số dư/tiền mặt hiện có trong luồng lưu giao dịch Chi tiêu.

## 5. Ghi chú / việc còn lại

- Nếu cần, có thể bổ sung kiểm tra: khi danh mục là rút tiền về Nguồn tiền (hoặc giao dịch rút tiền), chặn lưu nếu số tiền lớn hơn số tiền mặt hiện có, kèm thông báo lỗi.
