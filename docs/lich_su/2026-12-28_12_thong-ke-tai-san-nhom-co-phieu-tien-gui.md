# Thống Kê Tài Sản — gộp Cổ phiếu và Tiền gửi theo nhóm tài sản

- **Thời gian:** 2026-12-28 19:50
- **Loại:** Điều chỉnh UI / logic thống kê
- **Tệp liên quan:** `static/thongketaisan.js`, `templates/thongketaisan.html`
- **Trạng thái:** Hoàn tất

## Yêu cầu (nguyên văn)

> phần thống kê tài sản, cơ cấu tài sản và lời/lỗ theo từng tài sản phần cổ phiếu , tiền ngân hàng thống kê theo cổ phiếu, không cần thống kê theo từng mà, tiền gửi thì tính theo tiền gửi là được, không cần tính theo mã sổ

## 1. Nội dung hiện tại (trước khi sửa)

- `gop()` trả danh sách từng mã cổ phiếu/đợt (BSR, CTG, DPG, HCM, TCB, VAB) và từng mã sổ tiết kiệm (8 sổ NCB) riêng lẻ.
- Cơ cấu tài sản (donut) và Lời/Lỗ theo từng tài sản (bar) hiển thị 15 dòng tài sản/đợt, không gộp theo nhóm.
- Tiền mặt riêng kênh Cổ phiếu (nếu có) đứng tách riêng ở phần `Tiền mặt` của donut.
- Chỉ số hiệu suất và tỷ lệ tài sản có lãi tính trên từng mã/sổ.

Trích đoạn HTML trước khi sửa:

```html
      <p class="winrate__note">Theo các tài sản/đợt đang hiển thị ở 4 kênh đầu tư.</p>
```

```html
<script src="{{ url_for('static', filename='thongketaisan.js') }}?v=202612281520"></script>
```

Trích đoạn JS trước khi sửa:

```js
    Object.keys(map).forEach(function (khoa) {
      var o = map[khoa];
      if (o.category === 'Tiết kiệm') {
        ds.push(tinhTietKiem(o.ma, o.list, 0));
      } else if (o.category === 'Tự động sinh lời') {
        ds.push(tinhTuDong(o.ma, o.list, 0));
      } else {
        var dots = tachDot(o.list);
        dots.forEach(function (dotList, i) {
          ds.push(ganSoLieuChung(tinhMa(o.ma, dotList, i, dots.length, o.category)));
        });
      }
    });
    return ds;
  }
```

```js
    var items = Object.keys(map).map(function (ma) {
      return { label: ma, value: map[ma], laTienMat: false };
    }).filter(function (it) { return it.value > 0; });

    var cash = tienMatBonKenh();
    if (cash > 0) items.push({ label: 'Tiền mặt', value: cash, laTienMat: true });
```

```js
    $('#tkt-bar-hint').textContent = ds.length + ' tài sản/đợt · giảm dần theo lời / lỗ ròng';
```

## 2. Nội dung sau khi sửa

- Thêm `gopTheoNhom(ds)` gộp sau khi tính từng mã/sổ:
  - Toàn bộ giao dịch **Cổ phiếu** (mọi mã, mọi đợt) gộp thành một tài sản nhãn `Cổ phiếu`.
  - Toàn bộ sổ **Tiết kiệm** gộp thành một tài sản nhãn `Tiền gửi` (không tách theo mã sổ).
  - Chứng chỉ quỹ và Tự động sinh lời giữ nguyên cách tính theo tài sản.
- Các trường tổng hợp của nhóm: vốn đầu tư, giá trị hiện tại, lãi/lỗ chưa chốt, lãi/lỗ đã chốt, lãi/lỗ ròng, phí, số giao dịch, danh sách giao dịch (dùng cho biểu đồ dòng tiền), trạng thái và số vị thế đang giữ/đã chốt.
- Cơ cấu tài sản: donut còn 2 phần `Tiền gửi` và `Cổ phiếu` với dữ liệu hiện tại; tiền mặt riêng kênh Cổ phiếu (nếu phát sinh) được cộng vào phần `Cổ phiếu`, phần `Tiền mặt` còn lại không cộng trùng.
- Lời/Lỗ theo từng tài sản: 2 dòng `Tiền gửi` và `Cổ phiếu`; chú thích đổi thành `2 nhóm tài sản · giảm dần theo lời / lỗ ròng`.
- Chỉ số hiệu suất và tỷ lệ tài sản có lãi tính theo nhóm tài sản; riêng `Vị thế` vẫn đếm số vị thế thực tế bên trong nhóm (13 đang giữ · 2 đã chốt).
- Tăng cache JS lên `?v=202612281950`.

Trích đoạn HTML sau khi sửa:

```html
      <p class="winrate__note">Theo các nhóm tài sản đang hiển thị ở 4 kênh đầu tư.</p>
```

```html
<script src="{{ url_for('static', filename='thongketaisan.js') }}?v=202612281950"></script>
```

Trích đoạn JS sau khi sửa:

```js
  var NHOM_GOP = {
    'Cổ phiếu': 'Cổ phiếu',
    'Tiết kiệm': 'Tiền gửi'
  };

  function gopTheoNhom(ds) { ... }
```

```js
    return gopTheoNhom(ds);
  }
```

```js
    /* Tiền mặt riêng của kênh Cổ phiếu được tính gộp vào phần Cổ phiếu. */
    if (cashCoPhieu > 0) map['Cổ phiếu'] = (map['Cổ phiếu'] || 0) + cashCoPhieu;

    var items = Object.keys(map).map(function (ma) {
      return { label: ma, value: map[ma], laTienMat: false };
    }).filter(function (it) { return it.value > 0; });

    var cash = tienMatBonKenh() - cashCoPhieu;
    if (cash > 0) items.push({ label: 'Tiền mặt', value: cash, laTienMat: true });
```

```js
    $('#tkt-bar-hint').textContent = ds.length + ' nhóm tài sản · giảm dần theo lời / lỗ ròng';
```

## 3. Thay đổi chi tiết

| Hạng mục | Trước | Sau |
|---|---|---|
| Nhóm Cổ phiếu | Mỗi mã/đợt là một tài sản | Một tài sản `Cổ phiếu` |
| Nhóm Tiết kiệm | Mỗi mã sổ là một tài sản | Một tài sản `Tiền gửi` |
| Donut cơ cấu tài sản | 15 lát theo mã/sổ | 2 lát: `Tiền gửi` 55,1%, `Cổ phiếu` 44,9% |
| Bar lời/lỗ | 15 dòng theo mã/sổ | 2 dòng: `Tiền gửi` +22.833.373 ₫, `Cổ phiếu` −13.042.903 ₫ |
| Tiền mặt kênh Cổ phiếu | Tách riêng ở `Tiền mặt` | Cộng vào phần `Cổ phiếu` |
| Vị thế | Đếm từng mã/sổ | Vẫn đếm vị thế bên trong nhóm |

## 4. Kiểm chứng

- `node --check static/thongketaisan.js` đạt.
- Trình duyệt headless (session `pb.ngocbich`, 1440×1000): không lỗi console/request.
- KPI giữ nguyên: Tổng vốn đầu tư 679.599.913 ₫, Giá trị hiện tại 687.187.623 ₫, Lãi/Lỗ chưa chốt +7.587.710 ₫, Lãi/Lỗ đã chốt +2.202.760 ₫, Tổng lãi/lỗ +9.790.470 ₫, Tiền mặt 0 ₫.
- Donut: `Tiền gửi` 378.833.373 ₫ (55,1%), `Cổ phiếu` 308.354.250 ₫ (44,9%); hint `2 phần · theo giá trị hiện tại`.
- Bar: `Tiền gửi` +22.833.373 ₫, `Cổ phiếu` −13.042.903 ₫; hint `2 nhóm tài sản · giảm dần theo lời / lỗ ròng`.
- Chỉ số hiệu suất: tốt nhất `Tiền gửi`, yếu nhất `Cổ phiếu`; tỷ lệ thắng 50%/50%; tổng phí 577.313 ₫; vị thế 13 đang giữ · 2 đã chốt.

## 5. Ghi chú / việc còn lại

- Dữ liệu hiện tại chưa có tiền mặt riêng kênh Cổ phiếu (0 ₫); nếu phát sinh sẽ tự cộng vào phần `Cổ phiếu` ở Cơ cấu tài sản.
