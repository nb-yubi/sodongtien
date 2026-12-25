# Bỏ nhãn (Phí)/(Phí + Thuế) trên tiêu đề; thêm phí mỗi CP vào dòng chi tiết

- **Thời gian:** 2026-12-25 11:15
- **Loại:** Điều chỉnh UI
- **Tệp liên quan:** `templates/baocaoloilocophieu.html`, `static/pnl-report.js`, `docs/2.baocaoloilocophieu.md`
- **Trạng thái:** Hoàn tất

## Yêu cầu (nguyên văn)

> bỏ dòng thông tin bị gạch và thêm nội dung vào chi tiết
> (Ảnh: gạch đỏ vào `(PHÍ)` dưới `GIÁ VỐN TB` và `(PHÍ + THUẾ)` dưới `GIÁ BÁN TB`; ô trắng ở dòng chi tiết ghi `thêm phí của cổ phiếu, ví dụ (62 đ/CP)`)

## 1. Nội dung hiện tại (trước khi sửa)

`templates/baocaoloilocophieu.html` (trước):

```html
                <th class="ta-r">Giá vốn TB<br>(Phí)</th>
```

```html
                <th class="ta-r">Giá bán TB<br>(Phí + Thuế)</th>
```

`static/pnl-report.js` (trước, trong `chiTietHTML`):

```javascript
      var phi = so(r.fee_amount) ? soGon(r.fee_amount) + ' ₫' : '—';
```

## 2. Nội dung sau khi sửa

`templates/baocaoloilocophieu.html` (sau):

```html
                <th class="ta-r">Giá vốn TB</th>
```

```html
                <th class="ta-r">Giá bán TB</th>
```

`static/pnl-report.js` (sau):

```javascript
      var phiSo = so(r.fee_amount);
      var phi = phiSo
        ? soGon(phiSo) + ' ₫' + (qty > 0 ? ' (' + soPhan(phiSo / qty) + ' ₫/CP)' : '')
        : '—';
```

`templates/baocaoloilocophieu.html` (sau): cache-bust `pnl-report.js?v=202612251115`.

`docs/2.baocaoloilocophieu.md` (sau): bỏ mô tả nhãn `(Phí)` / `(Phí + Thuế)` trên tiêu đề; dòng chi tiết mở rộng ghi phí/thuế kèm phí mỗi CP `(… ₫/CP)`.

## 3. Thay đổi chi tiết

| Hạng mục | Trước | Sau |
|---|---|---|
| Tiêu đề cột 4 | `Giá vốn TB` + `(Phí)` | `Giá vốn TB` |
| Tiêu đề cột 8 | `Giá bán TB` + `(Phí + Thuế)` | `Giá bán TB` |
| Dòng chi tiết lệnh Mua (TCB) | `phí 6.552 ₫` | `phí 6.552 ₫ (21,84 ₫/CP)` |
| Dòng chi tiết lệnh Bán (TCB) | `phí 22.500 ₫` | `phí 22.500 ₫ (75 ₫/CP)` |

## 4. Kiểm chứng

- `node --check static/pnl-report.js` không báo lỗi cú pháp.

## 5. Ghi chú / việc còn lại

- Cần tải lại trang trên trình duyệt (Ctrl+F5) để kiểm tra trực quan.
