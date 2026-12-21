# Sửa giao diện Nguồn tiền chồng Chi tiêu

- **Thời gian:** 2026-12-19 14:14
- **Loại:** Sửa lỗi giao diện
- **Tệp liên quan:** `static/ledger.js`
- **Trạng thái:** Hoàn tất

## Yêu cầu (nguyên văn)

> sao mà UI hiển thị tùm lum vậy

## 1. Nội dung hiện tại (trước khi sửa)

Khi chuyển giữa hai màn hình nhúng, khung đang mở không bị ẩn:

```javascript
khung.hidden = false;
```

Do đó Nguồn tiền và Chi tiêu có thể cùng hiển thị trong vùng làm việc.

## 2. Nội dung sau khi sửa

Mở Nguồn tiền sẽ ẩn Chi tiêu; mở Chi tiêu sẽ ẩn Nguồn tiền.

```javascript
if (khungChiTieu) khungChiTieu.hidden = true;
khung.hidden = false;
```

```javascript
if (khungNguonTien) khungNguonTien.hidden = true;
khung.hidden = false;
```

## 3. Kiểm chứng

- Đã sửa ranh giới hiển thị của hai iframe nhúng.
- Đã kiểm tra cú pháp JavaScript.
- Cần tải lại trang lần này để nạp `ledger.js` mới.
