# Sắp xếp biểu mẫu Cổ phiếu thành 5 cột mỗi dòng

- **Thời gian:** 2026-12-18 09:42
- **Loại:** Điều chỉnh UI
- **Tệp liên quan:** `static/ledger.js`, `static/ledger.css`, `templates/sodautu.html`
- **Trạng thái:** Hoàn tất

## Yêu cầu (nguyên văn)

> điều chỉnh theo thứ tự này giúp tôi, mỗi dòng 5 cột

## 1. Nội dung hiện tại (trước khi sửa)

Biểu mẫu được tạo theo thứ tự mặc định:

```javascript
Ngày giao dịch → Loại đầu tư → Hành động → Mã / Tên tài sản →
Số lượng → Giá mua / bán → Phí & thuế → Giá bán MT / Giá vốn TB →
Tiền phí → Tổng tiền → Lãi / Kỳ vọng → Ghi chú
```

```css
.form-grid {
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 12px;
}
```

## 2. Nội dung sau khi sửa

```javascript
var THU_TU_TRUONG_CO_PHIEU = [
  'tx_date', 'category', 'action', 'asset', 'quantity', 'unit_price',
  'fee_amount', 'total_amount', 'ref_price', 'yield_text', 'fee_pct', 'note'
];
```

Khi chọn kênh Cổ phiếu, `Loại đầu tư` được ẩn và các trường hiển thị theo thứ tự:

```text
Ngày giao dịch → Hành động → Mã / Tên tài sản → Số lượng → Giá mua / bán →
Tiền phí → Tổng tiền → Giá bán MT / Giá vốn TB → Lãi / Kỳ vọng →
Phí & thuế → Ghi chú
```

```css
.form-grid.la-tiet-kiem,
.form-grid.la-co-phieu {
  grid-template-columns: repeat(5, minmax(0, 1fr));
  gap: 10px 8px;
}
```

## 3. Thay đổi chi tiết

| Hạng mục | Trước | Sau |
|---|---|---|
| Thứ tự biểu mẫu Cổ phiếu | Thứ tự mặc định dùng chung | Theo thứ tự trong ảnh |
| Số cột trên màn hình lớn | 4 cột | 5 cột |
| Trường Loại đầu tư | Hiển thị trong kênh Cổ phiếu | Ẩn trong kênh Cổ phiếu |
| Tiết kiệm / kênh khác | Cách sắp xếp cũ | Giữ nguyên |
| Responsive | 3 cột khi màn hình nhỏ vừa, 1 cột trên mobile | Giữ quy tắc này cho Cổ phiếu |
| URL JavaScript | `ledger.js?v=202612180938` | `ledger.js?v=202612180942` |
| URL CSS | `ledger.css?v=202612171603` | `ledger.css?v=202612180942` |

## 4. Kiểm chứng

- Kiểm tra cú pháp JavaScript bằng `node --check`.
- Kiểm tra whitespace bằng `git diff --check`.
- Khởi động lại server; JavaScript và CSS phiên bản mới đều được phục vụ với HTTP 200.

## 5. Ghi chú / việc còn lại

- Tải lại trang bằng Ctrl+F5 để nhận phiên bản JavaScript và CSS mới.
