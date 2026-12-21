# Điều chỉnh chi tiết dòng Nguồn tiền giống Tiết kiệm

- **Thời gian:** 2026-12-19 14:58
- **Loại:** Điều chỉnh UI
- **Tệp liên quan:** `static/cashflow.js`, `static/cashflow.css`
- **Trạng thái:** Hoàn tất

## Yêu cầu (nguyên văn)

> Cách hiển thị khi chọn icon mũi tên xuống để hiển thị chi tiết bạn làm giống menu tiết kiệm nha

## 1. Nội dung trước khi sửa

Chi tiết hiển thị trong khung 3 cột dạng `detail-grid`, không có tiêu đề hoặc nút đóng.

## 2. Nội dung sau khi sửa

Chi tiết dùng cấu trúc giống menu Tiết kiệm:

- Hàng chi tiết nằm dưới dòng giao dịch.
- Khung `edit-card`.
- Tiêu đề `Chi tiết nguồn tiền`.
- Nút đóng `×`.
- Biểu mẫu lưới các ô chỉ đọc.
- Trên desktop hiển thị tối đa 6 cột.
- Dưới 1240px chuyển 3 cột; dưới 720px chuyển 1 cột.

## 3. Kiểm chứng

- Đã kiểm tra cú pháp JavaScript.
- Đã kiểm tra diff whitespace.
