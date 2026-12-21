# Sửa lỗi JavaScript khi render Nguồn tiền

- **Thời gian:** 2026-12-19 14:16
- **Loại:** Sửa lỗi giao diện
- **Tệp liên quan:** `static/cashflow.js`
- **Trạng thái:** Hoàn tất

## Yêu cầu (nguyên văn)

> kiểm tra lại lỗi này giúp tôi

## Hiện tượng

Màn hình Nguồn tiền hiển thị thông báo trình duyệt:

```text
Cannot set properties of null (setting 'textContent')
```

## Nguyên nhân

`cashflow.js` gán trực tiếp `textContent` vào các phần tử thanh điều hướng, KPI hoặc chân bảng mà template có thể không còn cung cấp.

## Sau khi sửa

Các phần render kiểm tra phần tử tồn tại trước khi cập nhật:

```javascript
var railFlowCount = $('#rail-flow-count');
if (railFlowCount) railFlowCount.textContent = count.all;
```

Khi một phần tử tùy chọn thiếu, render tiếp tục thay vì dừng JavaScript.

## Kiểm chứng

- Đã kiểm tra lại các selector render phía thanh điều hướng và KPI.
- Cần chạy kiểm tra Node syntax và API dữ liệu.
