# Đổi nhãn phí ở dòng gợi ý bảng Cổ phiếu thành `Phí mua` và `Phí & thuế bán`

- **Thời gian:** 2026-12-24 19:37
- **Loại:** Điều chỉnh UI
- **Tệp liên quan:** `static/ledger.js`, `templates/sodautu.html`, `specs/spec-menu-co-phieu.md`
- **Trạng thái:** Hoàn tất

## Yêu cầu (nguyên văn)

> OK sửa giúp tôi

(đồng ý với đề xuất đổi dòng gợi ý `Phí: 0,25% / 0,15%` thành `Phí mua 0,15% · Phí & thuế bán 0,25%`)

## 1. Nội dung hiện tại (trước khi sửa)

Dòng gợi ý cuối bảng Cổ phiếu gom chung mọi mức phí của cả lệnh Mua và Bán, không ghi rõ mức nào thuộc lệnh nào:

`static/ledger.js` (trước):

```javascript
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
      goiY += (goiY ? '\n' : '') +
```

Hiển thị thực tế (trước):

```text
Nguồn giá: SSI iBoard · dự phòng VNDirect · Phí: 0,25% / 0,15%
```

## 2. Nội dung sau khi sửa

Tách mức phí theo hành động: lệnh Mua ghi `Phí mua <tỷ lệ %>`, lệnh Bán ghi `Phí & thuế bán <tỷ lệ %>`; mỗi nhóm có thể có nhiều mức, nối bằng ` / `.

`static/ledger.js` (sau):

```javascript
    if (state.cat === 'Cổ phiếu') {
      var dsPhiMua = [], dsPhiBan = [];
      ds.forEach(function (r) {
        if (r.category !== 'Cổ phiếu' || (r.action !== 'Mua' && r.action !== 'Bán')) return;
        var phiPct = phiPctCua(r);
        if (phiPct <= 0) return;
        var nhanPhi = dinhDangSo(phiPct, 2) + '%';
        var dsPhi = r.action === 'Mua' ? dsPhiMua : dsPhiBan;
        if (dsPhi.indexOf(nhanPhi) < 0) dsPhi.push(nhanPhi);
      });
      var phanPhi = [];
      if (dsPhiMua.length) phanPhi.push('Phí mua ' + dsPhiMua.join(' / '));
      if (dsPhiBan.length) phanPhi.push('Phí & thuế bán ' + dsPhiBan.join(' / '));
      if (phanPhi.length) goiY += (goiY ? ' · ' : '') + phanPhi.join(' · ');
      goiY += (goiY ? '\n' : '') +
```

Hiển thị thực tế (sau, với dữ liệu hiện có 6 lệnh Mua 0,15% và 1 lệnh Bán 0,25%):

```text
Nguồn giá: SSI iBoard · dự phòng VNDirect · Phí mua 0,15% · Phí & thuế bán 0,25%
```

`templates/sodautu.html` (sau): cache-bust `ledger.js?v=202612241937`.

`specs/spec-menu-co-phieu.md` (sau): mục 14 ghi dòng gợi ý hiển thị `Phí mua <tỷ lệ %>` và `Phí & thuế bán <tỷ lệ %>` theo loại lệnh.

## 3. Thay đổi chi tiết

| Hạng mục | Trước | Sau |
|---|---|---|
| Dòng gợi ý cuối bảng | `Phí: 0,25% / 0,15%` | `Phí mua 0,15% · Phí & thuế bán 0,25%` |
| Nhóm phí | Gom chung Mua/Bán | Tách riêng nhóm Mua và nhóm Bán |
| Thứ tự | Theo thứ tự dòng giao dịch | Nhóm Mua trước, nhóm Bán sau |

## 4. Kiểm chứng

- `node --check static/ledger.js` không báo lỗi cú pháp.
- Dữ liệu hiện có: 6 lệnh Mua `fee_pct = 0.15`, 1 lệnh Bán `fee_pct = 0.25` → `dsPhiMua = ['0,15%']`, `dsPhiBan = ['0,25%']`.
- Trường hợp chỉ có lệnh Mua hoặc chỉ có lệnh Bán: chỉ hiển thị nhóm tương ứng, không hiện nhãn rỗng.

## 5. Ghi chú / việc còn lại

- Cần tải lại trang trên trình duyệt (Ctrl+F5) để kiểm tra trực quan.
