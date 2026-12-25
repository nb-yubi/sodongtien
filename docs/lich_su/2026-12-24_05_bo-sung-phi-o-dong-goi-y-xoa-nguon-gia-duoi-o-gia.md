# Bổ sung % phí ở dòng gợi ý dưới bảng, bỏ dòng nguồn giá dưới ô Giá hiện tại

- **Thời gian:** 2026-12-24 11:41
- **Loại:** Điều chỉnh UI
- **Tệp liên quan:** `static/ledger.js`, `templates/sodautu.html`, `specs/spec-menu-co-phieu.md`
- **Trạng thái:** Hoàn tất

## Yêu cầu (nguyên văn)

> bổ sung % phí như mũi tên chỉ
> xóa dòng gạch chéo

## 1. Nội dung hiện tại (trước khi sửa)

- Trong ảnh, ô `Phí` của dòng VAB đang có dòng `0,15%` bên dưới số tiền phí; mũi tên chỉ xuống dòng gợi ý cuối bảng `Nguồn giá: SSI iBoard · dự phòng VNDirect`.
- Dưới ô `Giá hiện tại` có dòng chữ nhỏ nguồn giá `SSI iBoard` bị gạch chéo.
- Dòng gợi ý cuối bảng hiện chỉ có nguồn giá, chưa có `% phí`.

`static/ledger.js` (trước):

```javascript
  function dongHTML(r) {
    var c = chenhLech(r);
    var amt = tienCoDau(r);
    var lai = so(r.yield_text) === 0 ? (r.yield_text || '—') : r.yield_text;
    var gia = giaCua(r);
    var p = state.prices[String(r.asset || '').toUpperCase()];
    var colspanKenh = state.cat === 'Cổ phiếu' ? 12 : (state.cat ? 9 : 8);
```

```javascript
      var phiCp = so(r.fee_amount);
      var phiPctCp = so(r.fee_pct);
```

```javascript
        html += '<td class="ta-r cell-num"><span class="gia-thu-cong" data-gia="' + esc(r.asset) + '" title="Bấm để nhập giá thủ công">' +
          (gia ? soGon(gia) : '—') + '</span>' +
          (p ? '<span class="sub">' + esc(p.price_source) + '</span>' : '<span class="sub">chưa có giá</span>') + '</td>';
```

```javascript
    var vn = state.meta && state.meta.nguon_gia;
    var goiY = state.cat === 'Tiết kiệm' || !vn ? '' : vn.san_sang
      ? 'Nguồn giá: ' + vn.nguon + (vn.du_phong ? ' · dự phòng ' + vn.du_phong : '')
      : 'Chưa lấy được giá tự động — bấm vào ô giá để nhập tay.';
    $('#goi-y-gia').textContent = goiY;
```

## 2. Nội dung sau khi sửa

- Ô `Giá hiện tại` chỉ còn giá trị giá (hoặc `—`), đã xóa dòng nguồn giá `SSI iBoard` / `chưa có giá` bên dưới.
- Dòng gợi ý cuối bảng bổ sung `Phí: <tỷ lệ %>` lấy từ các giao dịch `Mua`/`Bán` Cổ phiếu đang hiển thị, ví dụ:
  `Nguồn giá: SSI iBoard · dự phòng VNDirect · Phí: 0,15%`
- Thêm hàm `phiPctCua(r)` dùng chung cho cột Phí và dòng gợi ý; nếu thiếu `fee_pct` thì tự tính lại từ `fee_amount / (quantity × unit_price)`.

`static/ledger.js` (sau):

```javascript
  function phiPctCua(r) {
    var phiPct = so(r.fee_pct);
    if (phiPct > 0) return phiPct;
    var qty = so(r.quantity), gia = so(r.unit_price), phiTien = so(r.fee_amount);
    return qty > 0 && gia > 0 && phiTien > 0 ? phiTien / (qty * gia) * 100 : 0;
  }

  function dongHTML(r) {
    var c = chenhLech(r);
    var amt = tienCoDau(r);
    var lai = so(r.yield_text) === 0 ? (r.yield_text || '—') : r.yield_text;
    var gia = giaCua(r);
    var colspanKenh = state.cat === 'Cổ phiếu' ? 12 : (state.cat ? 9 : 8);
```

```javascript
      var phiCp = so(r.fee_amount);
      var phiPctCp = phiPctCua(r);
```

```javascript
        html += '<td class="ta-r cell-num"><span class="gia-thu-cong" data-gia="' + esc(r.asset) + '" title="Bấm để nhập giá thủ công">' +
          (gia ? soGon(gia) : '—') + '</span></td>';
```

```javascript
    var vn = state.meta && state.meta.nguon_gia;
    var goiY = state.cat === 'Tiết kiệm' || !vn ? '' : vn.san_sang
      ? 'Nguồn giá: ' + vn.nguon + (vn.du_phong ? ' · dự phòng ' + vn.du_phong : '')
      : 'Chưa lấy được giá tự động — bấm vào ô giá để nhập tay.';
    if (state.cat === 'Cổ phiếu') {
      var dsPhi = [];
      ds.forEach(function (r) {
        if (r.category !== 'Cổ phiếu' || (r.action !== 'Mua' && r.action !== 'Bán')) return;
        var phiPct = phiPctCua(r);
        if (phiPct <= 0) return;
        var nhanPhi = dinhDangSo(phiPct, 2) + '%';
        if (dsPhi.indexOf(nhanPhi) < 0) dsPhi.push(nhanPhi);
      });
      if (dsPhi.length) goiY += (goiY ? ' · ' : '') + 'Phí: ' + dsPhi.join(' / ');
    }
    $('#goi-y-gia').textContent = goiY;
```

`templates/sodautu.html` (sau): cache-bust `ledger.js?v=202612241141`.

`specs/spec-menu-co-phieu.md` (sau): cập nhật mục `Giá hiện tại` (không hiển thị dòng nguồn giá dưới ô), mục `Phí` (hiển thị tỷ lệ % phí dưới tiền phí) và bổ sung mục dòng gợi ý dưới bảng có `Phí: <tỷ lệ %>`.

## 3. Thay đổi chi tiết

| Hạng mục | Trước | Sau |
|---|---|---|
| Dưới ô Giá hiện tại | `SSI iBoard` / `chưa có giá` | Chỉ còn số giá hoặc `—` |
| Dòng gợi ý cuối bảng | `Nguồn giá: SSI iBoard · dự phòng VNDirect` | Thêm `· Phí: 0,15%` (theo các mức phí đang hiển thị) |
| Cột Phí | Đọc trực tiếp `fee_pct` | Dùng `phiPctCua(r)`, có fallback tính lại từ tiền phí |

## 4. Kiểm chứng

- `node --check static/ledger.js` không báo lỗi cú pháp.
- Dữ liệu Cổ phiếu hiện có 6 giao dịch Mua, `fee_pct = 0.15` → dòng gợi ý hiển thị `Phí: 0,15%`.
- Nếu nhiều mức phí cùng hiển thị, các mức được nối bằng ` / ` và không trùng lặp.

## 5. Ghi chú / việc còn lại

- Cần tải lại trang trên trình duyệt để kiểm tra trực quan.
