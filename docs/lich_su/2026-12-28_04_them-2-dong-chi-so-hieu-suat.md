# Thêm 2 dòng Tổng phí giao dịch và Vị thế vào Chỉ số hiệu suất

- **Thời gian:** 2026-12-28 12:40
- **Loại:** Điều chỉnh UI
- **Tệp liên quan:** `templates/baocaoloilocophieu.html`, `static/pnl-report.js`
- **Trạng thái:** Hoàn tất

## Yêu cầu (nguyên văn)

> menu báo cáo cổ phiếu/Chỉ số hiệu suất điều chỉnh như sau thêm 2 dòng bên dưới [ảnh: khối Chỉ số hiệu suất có thêm 2 ô "TỔNG PHÍ GIAO DỊCH 577.313 ₫" và "VỊ THẾ 5 đang giữ · 2 đã chốt"]

## 1. Nội dung hiện tại (trước khi sửa)

Khối `Chỉ số hiệu suất` trong `templates/baocaoloilocophieu.html` chỉ có 2 ô:

```html
<dl class="highlight-stats">
  <div>
    <dt>Tổng số giao dịch CP</dt>
    <dd id="highlight-tx-count">0</dd>
  </div>
  <div>
    <dt>Tỷ lệ mã thắng</dt>
    <dd id="highlight-win-pct">0%</dd>
  </div>
</dl>
```

## 2. Nội dung sau khi sửa

Thêm 2 ô bên dưới (lưới 2 cột sẵn có nên thành 2 hàng nữa):

```html
<dl class="highlight-stats">
  <div>
    <dt>Tổng số giao dịch CP</dt>
    <dd id="highlight-tx-count">0</dd>
  </div>
  <div>
    <dt>Tỷ lệ mã thắng</dt>
    <dd id="highlight-win-pct">0%</dd>
  </div>
  <div>
    <dt>Tổng phí giao dịch</dt>
    <dd id="highlight-total-fee">0 ₫</dd>
  </div>
  <div>
    <dt>Vị thế</dt>
    <dd id="highlight-position">0 đang giữ · 0 đã chốt</dd>
  </div>
</dl>
```

`static/pnl-report.js` (`renderHighlights`) tính thêm:

- `Tổng phí giao dịch`: cộng `p.fees` của các mã/đợt trong khoảng đang lọc, định dạng tiền VND.
- `Vị thế`: đếm số mã/đợt `status === 'open'` (đang giữ) và `status === 'closed'` (đã chốt), hiển thị dạng `X đang giữ · Y đã chốt`.
- Trường hợp chưa có dữ liệu: hiển thị `0 ₫` và `0 đang giữ · 0 đã chốt`.
- Tăng cache `pnl-report.js` lên `?v=202612281240`.

## 3. Thay đổi chi tiết

| Hạng mục | Trước | Sau |
|---|---|---|
| Số ô trong Chỉ số hiệu suất | 2 ô | 4 ô (thêm 2 ô dưới) |
| Tổng phí giao dịch | Không có | Tổng `fees` của dữ liệu đang lọc |
| Vị thế | Không có | `số đang giữ · số đã chốt` |

## 4. Kiểm chứng

- `python -m py_compile` không đổi mã Python; template render được.
- Kiểm tra cú pháp `static/pnl-report.js` bằng Node.js: đạt.
- `git diff --check`: đạt.

## 5. Ghi chú / việc còn lại

- Hai ô mới nằm trong tầng thống kê của màn hình Báo cáo lời lỗ Cổ phiếu, tự cập nhật theo bộ lọc trạng thái/khoảng ngày đang chọn giống 2 ô phía trên.
