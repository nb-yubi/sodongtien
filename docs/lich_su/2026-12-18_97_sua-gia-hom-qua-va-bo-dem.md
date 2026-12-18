# Sửa giá hôm qua và bộ đếm giao dịch

- **Thời gian:** 2026-12-18 13:22
- **Loại:** Sửa lỗi / Điều chỉnh UI
- **Tệp liên quan:** `static/ledger.js`, `templates/sodautu.html`
- **Trạng thái:** Hoàn tất

## Yêu cầu (nguyên văn)

> 2 mục này vẫn chưa đổi, bạn xem lại giúp tôi

Ảnh đính kèm khoanh cột `Giá hôm qua` đang hiện dấu gạch và bộ đếm `6 / 14 giao dịch`.

## 1. Nội dung hiện tại (trước khi sửa)

```html
<th class="ta-r" id="ledger-previous-price-header" style="display:none">Giá hôm qua</th>
<span id="so-dong-hien-thi">0 giao dịch</span>
```

```javascript
$('#so-dong-hien-thi').textContent = ds.length + ' / ' + state.records.length + ' giao dịch';
```

## 2. Nội dung sau khi sửa

```html
<th class="ta-r" id="ledger-previous-price-header" style="display:none">Giá hôm qua</th>
<span id="so-dong-hien-thi">0 giao dịch</span>
```

```javascript
var soGiaoDichTheoKenh = state.cat
  ? state.records.filter(function (r) { return r.category === state.cat; }).length
  : state.records.length;
$('#so-dong-hien-thi').textContent = ds.length + ' / ' + soGiaoDichTheoKenh + ' giao dịch';
```

## 3. Thay đổi chi tiết

| Hạng mục | Trước | Sau |
|---|---|---|
| Giá hôm qua | Hiện `—` khi trình duyệt gọi nhầm tiến trình Flask cũ không có endpoint mới | Đã dừng tiến trình cũ dùng chung cổng 5000; tiến trình mới có endpoint lấy giá phiên trước |
| Bộ đếm trong kênh Cổ phiếu | `6 / 14` — mẫu số tính cả các kênh khác | `6 / 6` — mẫu số chỉ tính giao dịch thuộc kênh đang chọn |
| Tải JavaScript | `ledger.js?v=202612181015` | `ledger.js?v=202612181322` |

## 4. Kiểm chứng

- Nguồn giá công khai trả dữ liệu phiên hiện tại và phiên trước cho các mã đang hiển thị.
- Kiểm tra cú pháp JavaScript và `git diff --check`.
- Xác nhận trang còn phản hồi sau khi dừng tiến trình Flask cũ.

## 5. Ghi chú / việc còn lại

- Tải lại trang để trình duyệt nạp JavaScript phiên bản mới và gọi lại endpoint giá phiên trước.
