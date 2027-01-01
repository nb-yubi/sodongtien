# Không tự mở form thêm giao dịch khi tài khoản chưa có dữ liệu

- **Thời gian:** 2026-12-26 10:20
- **Loại:** Điều chỉnh UI / logic điều hướng
- **Tệp liên quan:** `static/ledger.js`, `templates/sodautu.html`
- **Trạng thái:** Hoàn tất

## Yêu cầu (nguyên văn)

> tài khoản pb.lehue chọn các menu khác không được , bị báo lỗi là đang thao tác, bạn xem lại giúp tôi

## Nguyên nhân

- Tài khoản mới (như `pb.lehue`) chưa tạo dữ liệu nên sau khi tải trang Sổ giao dịch có 0 bản ghi.
- Hàm tự mở form khi dữ liệu rỗng đã bật sẵn panel **Thêm giao dịch** mà người dùng không bấm gì.
- Trong khi panel đang mở, mọi thao tác chuyển kênh hoặc bấm menu khác đều bị chặn kèm thông báo “Bạn đang thêm giao dịch. Hãy bấm Lưu giao dịch hoặc Hủy bỏ trước khi chuyển kênh.” → tài khoản bị kẹt, không vào được các menu khác.

## 1. Trước khi sửa (`static/ledger.js`)

```javascript
    nap().then(function () {
      if (!$('#inline-add-panel').hidden) return;
      // chỉ tự mở form khi đang ở một kênh cụ thể và chưa có dữ liệu
      if (state.records.length === 0 && state.cat) moFormThem();
    });
```

## 2. Sau khi sửa

```javascript
    nap().then(function () {
      // Không tự mở form thêm giao dịch khi tài khoản chưa có dữ liệu:
      // form chỉ mở khi người dùng bấm nút "Thêm giao dịch" / "Rút tiền".
      // (Tự mở sẽ khoá điều hướng menu sang trang khác do cảnh báo đang thao tác.)
    });
```

- Form **Thêm giao dịch** chỉ mở khi người dùng bấm nút `+ Thêm giao dịch`, `Rút tiền` hoặc nút nạp/rút tiền mặt; cảnh báo “đang thao tác” vẫn giữ nguyên đúng quy ước khi người dùng đã chủ động mở form mà chưa Lưu/Hủy.
- `templates/sodautu.html`: tăng phiên bản cache `ledger.js` từ `?v=202612260030` lên `?v=202612260100`.

## 3. Kiểm tra

- `node --check static/ledger.js`: đạt.
- Ứng dụng khởi tạo bình thường (`import app` OK).
