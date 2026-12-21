# Tạo đặc tả menu Cổ phiếu

- **Thời gian:** 2026-12-21 07:49
- **Loại:** Tài liệu
- **Tệp liên quan:** `specs/spec-menu-co-phieu.md`, `templates/sodautu.html`, `static/ledger.js`
- **Trạng thái:** Hoàn tất

## Yêu cầu (nguyên văn)

> viết cho tôi spec-menu-co-phieu.md, nội dung lấy từ kênh đầu tư/cổ phiếu

## Nội dung trước khi tạo

Thư mục `specs` đã có đặc tả cho menu Tiết kiệm và menu Nguồn tiền, nhưng chưa có đặc tả độc lập cho menu Cổ phiếu.

## Nội dung sau khi tạo

Đã tạo `specs/spec-menu-co-phieu.md` bằng cách tổng hợp đúng nghiệp vụ đang triển khai ở kênh Cổ phiếu:

- Cấu trúc ba tầng: thống kê, tra tìm, thao tác.
- KPI: Tổng vốn đầu tư, Giá trị thị trường, Lãi/Lỗ chưa chốt, Lãi/Lỗ đã chốt, Tổng lãi/lỗ, Tiền mặt.
- Form giao dịch mua/bán/cổ tức, tự tính phí và tổng tiền.
- Tìm kiếm, lọc hành động, khoảng ngày, sắp xếp và làm mới giá.
- Bảng giao dịch, giá hôm qua/hiện tại, mở chi tiết, sửa/xóa và tổng chân bảng.
- Quy tắc kiểm tra số lượng bán và tính giá vốn bình quân gia quyền.

## Thay đổi chi tiết

| Hạng mục | Trước | Sau |
|---|---|---|
| Spec menu Cổ phiếu | Chưa có tệp đặc tả độc lập | Thêm `specs/spec-menu-co-phieu.md` |
| Phạm vi | Chưa tổng hợp thành tài liệu duy nhất | Bám theo kênh `Kênh đầu tư > Cổ phiếu` |
| Cấu trúc UI | Đặc tả Tiết kiệm/Nguồn tiền không đại diện riêng Cổ phiếu | Mô tả đầy đủ ba tầng |

## Kiểm chứng

- Đã đối chiếu template `templates/sodautu.html`.
- Đã đối chiếu logic KPI và bảng trong `static/ledger.js`.
- Đã đối chiếu các lịch sử thay đổi liên quan đến Cổ phiếu trong `docs/lich_su`.

## Ghi chú / việc còn lại

- Tài liệu là đặc tả từ hành vi hiện tại; có thể bổ sung khi yêu cầu thay đổi nghiệp vụ Cổ phiếu.
