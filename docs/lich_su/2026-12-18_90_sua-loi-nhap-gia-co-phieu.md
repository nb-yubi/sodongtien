# Sửa lỗi nhập giá cổ phiếu bị hiểu thành số thập phân

- **Thời gian:** 2026-12-18 09:27
- **Loại:** Sửa lỗi
- **Tệp liên quan:** `static/ledger.js`, `templates/sodautu.html`
- **Trạng thái:** Hoàn tất

## Yêu cầu (nguyên văn)

> tôi chỉnh sửa giá thành 19440 nhưng sau khi lưu giá không thay đổi, kiểm tra lại giúp tôi nha

## 1. Nội dung hiện tại (trước khi sửa)

```javascript
html += truong('Giá mua / bán (₫)', 'unit_price', {
  nhom: 'cp-gia', kieu: 'number', thapPhan: 'any', giaTri: r.unit_price, goiY: '0'
});
html += truong('Giá bán MT / Giá vốn TB (₫)', 'ref_price', {
  nhom: 'cp-giavon', kieu: 'number', thapPhan: 'any', giaTri: r.ref_price, goiY: '0'
});
```

Giá cổ phiếu nhập với dấu phẩy phân cách hàng nghìn (ví dụ `19,440`) bị hiểu là số thập phân `19,44`.

HTML đầu vào được tạo trước khi sửa:

```html
<input data-f="unit_price" type="text" data-so="1" data-thap-phan="any" inputmode="decimal" class="" value="19,44" placeholder="0">
```

## 2. Nội dung sau khi sửa

```javascript
html += truong('Giá mua / bán (₫)', 'unit_price', {
  nhom: 'cp-gia', kieu: 'number', thapPhan: cat === 'Cổ phiếu' ? 0 : 'any',
  soLeHienThi: 'any', giaTri: r.unit_price, goiY: '0'
});
html += truong('Giá bán MT / Giá vốn TB (₫)', 'ref_price', {
  nhom: 'cp-giavon', kieu: 'number', thapPhan: cat === 'Cổ phiếu' ? 0 : 'any',
  soLeHienThi: 'any', giaTri: r.ref_price, goiY: '0'
});
```

Giá trị thập phân cũ vẫn được hiển thị chính xác, trong khi HTML đầu vào của giá cổ phiếu dùng `data-thap-phan="0"` và `inputmode="numeric"`. Giá Chứng chỉ quỹ vẫn cho phép phần thập phân.

HTML đầu vào của giá Cổ phiếu sau khi sửa:

```html
<input data-f="unit_price" type="text" data-so="1" data-thap-phan="0" inputmode="numeric" class="" value="19,44" placeholder="0">
```

## 3. Thay đổi chi tiết

| Hạng mục | Trước | Sau |
|---|---|---|
| Giá mua/bán và giá vốn Cổ phiếu | Cho phép thập phân; dấu phẩy có thể làm sai giá hàng nghìn | Chỉ nhận số nguyên, dấu chấm/phẩy được chuẩn hóa thành phân cách hàng nghìn |
| Giá Chứng chỉ quỹ | Cho phép thập phân | Giữ nguyên |
| API lưu | Gửi giá đã bị hiểu là `19.44` | Gửi giá nguyên `19440` khi nhập `19,440` hoặc `19440` |
| URL JavaScript | `ledger.js?v=202612180921` | `ledger.js?v=202612180927` |

## 4. Kiểm chứng

- Kiểm tra cú pháp JavaScript bằng `node --check`.
- Kiểm tra formatter: giá `19,440` ở chế độ số nguyên được chuẩn hóa thành `19.440`, sau đó phân tích thành `19440`.
- Kiểm tra whitespace bằng `git diff --check`.
- Khởi động lại server; xác nhận tiến trình mới lắng nghe cổng 5000 và trả HTTP 200 cho JavaScript phiên bản mới.

## 5. Ghi chú / việc còn lại

- Bản ghi hiện tại có thể đã lưu nhầm `19,44`; cần sửa lại giá thành `19440` sau khi tải mã mới.
