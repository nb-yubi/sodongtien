# Sắp xếp lại thứ tự cột Cổ phiếu: Phí trước Giá

- **Thời gian:** 2026-12-24 13:06
- **Loại:** Điều chỉnh UI
- **Tệp liên quan:** `templates/sodautu.html`, `static/ledger.js`, `specs/spec-menu-co-phieu.md`
- **Trạng thái:** Hoàn tất

## Yêu cầu (nguyên văn)

> sắp xếp theo thứ tự giúp tôi

Kèm ảnh đánh số thứ tự các cột: `1 Ngày`, `2 Mã CP`, `3 Hành động`, `4 Khối lượng`, `5 Phí`, `6 Giá`, `7 Giá hôm qua`, `8 Giá hiện tại`, `9 Chênh lệch`, `10 Tổng tiền`, `11 Tổng chênh lệch`, `12 Thao tác`.

## 1. Nội dung hiện tại (trước khi sửa)

Thứ tự cột trước khi sửa: `Ngày · Mã CP · Hành động · Khối lượng · Giá · Phí · Giá hôm qua · Giá hiện tại · Chênh lệch · Tổng tiền · Tổng chênh lệch · Thao tác`.
Cột `Giá` đang đứng trước cột `Phí`, trái với số trong ảnh (5 = Phí, 6 = Giá).

`templates/sodautu.html` (trước):

```html
<col id="ledger-quantity-col" style="width:86px; display:none">
<col id="ledger-price-col" style="width:76px; display:none">
<col id="ledger-fee-col" style="width:88px; display:none">
```

```html
<th class="ta-r" id="ledger-quantity-header" style="display:none">Khối lượng</th>
<th class="ta-r" id="ledger-price-header" style="display:none">Giá</th>
<th class="ta-r" id="ledger-fee-header" style="display:none">Phí</th>
```

`static/ledger.js` (trước):

```javascript
      var giaCp = so(r.unit_price);
      var coGiaCp = (r.action === 'Mua' || r.action === 'Bán') && giaCp > 0;
      html += '<td class="ta-r cell-num">' + (coGiaCp ? soGon(giaCp) : '<span class="muted">—</span>') + '</td>';

      var phiCp = so(r.fee_amount);
      var phiPctCp = phiPctCua(r);
      var noiDungPhiCp = '<span class="muted">—</span>';
      if ((r.action === 'Mua' || r.action === 'Bán') && (phiCp > 0 || phiPctCp > 0)) {
        noiDungPhiCp = soGon(phiCp) +
          (phiPctCp > 0 ? '<span class="sub">' + esc(dinhDangSo(phiPctCp, 2)) + '%</span>' : '');
      }
      html += '<td class="ta-r cell-num">' + noiDungPhiCp + '</td>';
```

## 2. Nội dung sau khi sửa

Thứ tự cột sau khi sửa: `Ngày · Mã CP · Hành động · Khối lượng · Phí · Giá · Giá hôm qua · Giá hiện tại · Chênh lệch · Tổng tiền · Tổng chênh lệch · Thao tác`.

`templates/sodautu.html` (sau):

```html
<col id="ledger-quantity-col" style="width:86px; display:none">
<col id="ledger-fee-col" style="width:88px; display:none">
<col id="ledger-price-col" style="width:76px; display:none">
```

```html
<th class="ta-r" id="ledger-quantity-header" style="display:none">Khối lượng</th>
<th class="ta-r" id="ledger-fee-header" style="display:none">Phí</th>
<th class="ta-r" id="ledger-price-header" style="display:none">Giá</th>
```

`static/ledger.js` (sau):

```javascript
      var phiCp = so(r.fee_amount);
      var phiPctCp = phiPctCua(r);
      var noiDungPhiCp = '<span class="muted">—</span>';
      if ((r.action === 'Mua' || r.action === 'Bán') && (phiCp > 0 || phiPctCp > 0)) {
        noiDungPhiCp = soGon(phiCp) +
          (phiPctCp > 0 ? '<span class="sub">' + esc(dinhDangSo(phiPctCp, 2)) + '%</span>' : '');
      }
      html += '<td class="ta-r cell-num">' + noiDungPhiCp + '</td>';

      var giaCp = so(r.unit_price);
      var coGiaCp = (r.action === 'Mua' || r.action === 'Bán') && giaCp > 0;
      html += '<td class="ta-r cell-num">' + (coGiaCp ? soGon(giaCp) : '<span class="muted">—</span>') + '</td>';
```

`templates/sodautu.html` (sau): cache-bust `ledger.js?v=202612241306`.

`specs/spec-menu-co-phieu.md` (sau): cập nhật thứ tự cột chuẩn thành `Ngày, Mã CP, Hành động, Khối lượng, Phí, Giá, Giá hôm qua, Giá hiện tại, Chênh lệch, Tổng tiền, Tổng chênh lệch, Thao tác`.

## 3. Thay đổi chi tiết

| Vị trí | Trước | Sau |
|---|---|---|
| Cột 5 | Giá | Phí |
| Cột 6 | Phí | Giá |

Các cột còn lại giữ nguyên thứ tự; cách hiển thị dữ liệu (tiền phí + `%`, giá, footer, dòng gợi ý) không đổi.

## 4. Kiểm chứng

- `node --check static/ledger.js` không báo lỗi cú pháp.
- Thứ tự `<col>`, `<th>` trong template khớp với thứ tự ô `<td>` trong `dongHTML()` cho kênh Cổ phiếu.
- Các kênh khác không bị ảnh hưởng vì cột Giá/Phí ẩn ngoài kênh Cổ phiếu.

## 5. Ghi chú / việc còn lại

- Cần tải lại trang trên trình duyệt để kiểm tra trực quan.
