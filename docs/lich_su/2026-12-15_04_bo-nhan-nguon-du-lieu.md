# Bỏ nhãn nguồn dữ liệu giá cổ phiếu

- **Thời gian:** 2026-12-15 15:05
- **Loại:** Điều chỉnh UI
- **Tệp liên quan:** `static/pnl-report.js`, `templates/baocaoloilocophieu.html`
- **Trạng thái:** Hoàn tất

## Yêu cầu (nguyên văn)

> bạn bỏ nguồn lấy dữ liệu giúp tôi

## 1. Nội dung hiện tại (trước khi sửa)

Ô giá hiện tại hiển thị thêm nhãn nguồn và thời gian:

```javascript
var nhanGia = cur !== null
  ? (q && q.price_source ? q.price_source : 'Thị trường') + (q && q.updated_at ? ' · ' + ngayHien(q.updated_at) : '')
  : 'Giá vốn (chưa có giá)';

html += '<td ...>' + giaHien + '</span><span class="sub">' + esc(nhanGia) + '</span></td>';
```

Hàng cuối bảng còn hiển thị dòng:

```javascript
'Nguồn giá: ' + vn.nguon + ' — bấm vào ô giá để nhập tay.'
```

## 2. Nội dung sau khi sửa

Ô giá hiện tại chỉ hiển thị số giá:

```javascript
html += '<td class="ta-r cell-num"><span class="price-cell" data-gia="' + esc(p.ticker) + '" title="Bấm để nhập giá thủ công">' +
  (giaHien ? soGon(giaHien) : '—') + '</span></td>';
```

Dòng ghi chú nguồn dữ liệu được ẩn khỏi giao diện.

## 3. Thay đổi chi tiết

| Hạng mục | Trước | Sau |
|---|---|---|
| Nhãn `SSI:iBoard`/nguồn khác | Hiển thị dưới giá | Đã bỏ |
| Ngày cập nhật dưới giá | Hiển thị cùng nguồn | Đã bỏ |
| Dòng `Nguồn giá: ...` | Hiển thị dưới bảng | Đã ẩn |
| Cơ chế lấy/cập nhật giá | Vẫn hoạt động | Vẫn hoạt động |

## 4. Kiểm chứng

- Kiểm tra JavaScript `pnl-report.js` không còn ghép tên nguồn hoặc ngày vào nhãn giá.
- Kiểm tra phần chú thích nguồn được ẩn trong template.
- Cơ chế nhập giá thủ công trên ô giá vẫn được giữ.
