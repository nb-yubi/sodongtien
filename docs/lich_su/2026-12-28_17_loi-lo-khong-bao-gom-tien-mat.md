# Thống Kê Tài Sản — Lời/Lỗ theo từng tài sản không gồm Tiền mặt

- **Thời gian:** 2026-12-28 21:02
- **Loại:** Điều chỉnh UI / logic thống kê
- **Tệp liên quan:** `static/thongketaisan.js`, `templates/thongketaisan.html`
- **Trạng thái:** Hoàn tất

## Yêu cầu (nguyên văn)

> lời lỗ không bao gồm tiền mặt [Image 1]

(Ảnh chụp thẻ `Lời/Lỗ theo từng tài sản` ở nền tối: 5 dòng `Tiết kiệm`, `Chứng chỉ quỹ`, `Tự động sinh lời`, `Tiền mặt`, `Cổ phiếu`; dòng `Tiền mặt` bị gạch đỏ.)

## 1. Nội dung hiện tại (trước khi sửa)

- `renderBarChart(ds)` dựng đủ 5 nhóm theo `NHOM_TAT_CA` (gồm cả `Tiền mặt` với giá trị `0 ₫`), kể cả khi không có giao dịch vẫn dựa vào `tienMatPhanBo()` để không rơi vào trạng thái rỗng.
- Chú thích đầu thẻ: `5 nhóm tài sản · giảm dần theo lời / lỗ ròng`.

Trích đoạn `static/thongketaisan.js` trước khi sửa:

```js
    var theoNhom = {};
    NHOM_TAT_CA.forEach(function (nhom, i) {
      theoNhom[nhom] = { ticker: nhom, category: nhom, netPnl: 0, thuTu: i };
    });
    ds.forEach(function (p) {
      if (!theoNhom[p.category]) return;
      theoNhom[p.category].netPnl += p.netPnl || 0;
    });
    if (!ds.length && tienMatPhanBo() <= 0) {
      hop.innerHTML = '<div class="chart__empty">Chưa có dữ liệu tài sản trong khoảng đã chọn.</div>';
      $('#tkt-bar-hint').textContent = 'Sắp xếp giảm dần theo lời / lỗ ròng';
      return;
    }

    var sapXepDS = NHOM_TAT_CA.map(function (nhom) { return theoNhom[nhom]; });
```

Trích đoạn `templates/thongketaisan.html` trước khi sửa:

```html
<script src="{{ url_for('static', filename='thongketaisan.js') }}?v=202612282056"></script>
```

## 2. Nội dung sau khi sửa

- `renderBarChart(ds)` chỉ dùng 4 kênh đầu tư `KENH_DAU_TU` (`Cổ phiếu`, `Tiết kiệm`, `Chứng chỉ quỹ`, `Tự động sinh lời`) — bỏ hẳn dòng `Tiền mặt`.
- Không có dữ liệu tài sản thì quay lại trạng thái rỗng như cũ (`if (!ds.length)`).
- Chú thích đầu thẻ tự thành `4 nhóm tài sản · giảm dần theo lời / lỗ ròng`; biểu đồ **Cơ cấu tài sản** vẫn giữ đủ 5 nhóm (có Tiền mặt).

Trích đoạn `static/thongketaisan.js` sau khi sửa:

```js
    var theoNhom = {};
    /* Lời/lỗ chỉ tính cho 4 kênh đầu tư, không gồm Tiền mặt. */
    KENH_DAU_TU.forEach(function (nhom, i) {
      theoNhom[nhom] = { ticker: nhom, category: nhom, netPnl: 0, thuTu: i };
    });
    ds.forEach(function (p) {
      if (!theoNhom[p.category]) return;
      theoNhom[p.category].netPnl += p.netPnl || 0;
    });
    if (!ds.length) {
      hop.innerHTML = '<div class="chart__empty">Chưa có dữ liệu tài sản trong khoảng đã chọn.</div>';
      $('#tkt-bar-hint').textContent = 'Sắp xếp giảm dần theo lời / lỗ ròng';
      return;
    }

    var sapXepDS = KENH_DAU_TU.map(function (nhom) { return theoNhom[nhom]; });
```

Trích đoạn `templates/thongketaisan.html` sau khi sửa:

```html
<script src="{{ url_for('static', filename='thongketaisan.js') }}?v=202612282102"></script>
```

## 3. Kiểm chứng

- `node --check static/thongketaisan.js` đạt; `git diff --check` sạch.
- Trình duyệt headless (`pb.ngocbich`, 1440×1000, mở Sổ Đầu Tư → Thống Kê Tài Sản): không lỗi console/request.
- **Lời/Lỗ theo từng tài sản:** 4 dòng `Tiết kiệm +22.833.373 ₫`, `Chứng chỉ quỹ 0 ₫`, `Tự động sinh lời 0 ₫`, `Cổ phiếu −13.042.903 ₫`; không còn dòng `Tiền mặt`; hint `4 nhóm tài sản · giảm dần theo lời / lỗ ròng`.
- **Cơ cấu tài sản** giữ nguyên 5 nhóm: Cổ phiếu 43,4% · Tiết kiệm 53,3% · Chứng chỉ quỹ 0% · Tự động sinh lời 0% · Tiền mặt 3,4%.
