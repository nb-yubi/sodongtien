# Kiểm tra khả năng lấy giá cao nhất của cổ phiếu trong 6 tháng qua

- **Thời gian:** 2026-12-25 10:55
- **Loại:** Kiểm tra
- **Tệp liên quan:** `price_source.py`
- **Trạng thái:** Hoàn tất

## Yêu cầu (nguyên văn)

> bạn có lấy được giá cao nhất của một cổ phiểu trong vòng 6 tháng qua không

## Kết quả

Có. Dùng API VNDirect (nguồn dự phòng đã có trong `price_source.py`) với tham số `q=code:<MÃ>~date:gte:<từ>~date:lte:<đến>`, `fields=date,high,low,close`, đơn vị nghìn đồng (×1000 ra ₫).

Thử với TCB, khoảng 2026-06-26 → 2026-12-25 (182 ngày): 127 phiên, giá cao nhất **35.200 ₫** (high = 35.2) ngày **2026-08-27**.

## Ghi chú

- Nếu muốn hiển thị thêm cột "Giá cao nhất 6 tháng" vào bảng báo cáo thì cần bổ sung hàm lấy dữ liệu + gọi API theo từng mã (hoặc theo lô) ở backend.
