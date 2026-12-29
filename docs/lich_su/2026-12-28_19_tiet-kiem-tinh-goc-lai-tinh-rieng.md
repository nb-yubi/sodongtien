# Thống Kê Tài Sản — Tiết kiệm chỉ tính tiền gốc đang gửi, lãi tính riêng

- **Thời gian:** 2026-12-28 21:06
- **Loại:** Điều chỉnh UI / logic thống kê
- **Tệp liên quan:** `static/thongketaisan.js`, `templates/thongketaisan.html`
- **Trạng thái:** Hoàn tất

## Yêu cầu (nguyên văn)

> vậy bạn điều chỉnh lại, chỉ tính toán số tiền gửi đơn giản là được, phần tiền lời tính riêng

## 1. Nội dung hiện tại (trước khi sửa)

- Sau lịch sử 16, biểu đồ **Cơ cấu tài sản** lấy `giaTri` của tiết kiệm = gốc + lãi chưa tất toán (`378.833.373 ₫`), trong khi Sổ tiết kiệm hiển thị **Tổng vốn đang gửi** `356.000.000 ₫` và **Lãi chưa tất toán** `22.833.373 ₫`.
- Thẻ KPI **Giá trị hiện tại** cũng cộng gộp gốc + lãi tiết kiệm; **Lãi/Lỗ chưa chốt** tính bằng `Giá trị hiện tại − Tổng vốn đầu tư`.
- Biểu đồ **Lời/Lỗ theo từng tài sản** đã tính lãi tiết kiệm riêng (`Tiết kiệm +22.833.373 ₫`).

Trích đoạn `static/thongketaisan.js` trước khi sửa:

```js
      // số liệu hiển thị chung
      vonDauTu: vonDauTu,
      giaTri: vonDauTu + laiChua,
      laiChuaChot: laiChua,
      laiDaChot: laiDa
```

```js
  function thongKeTong(ds) {
    var tongVon = 0;
    var tongGiaTri = 0;
    var thieuGiaThiTruong = false;
    var tongDaChot = 0;

    ds.forEach(function (p) {
      tongVon += p.vonDauTu || 0;
      tongDaChot += p.laiDaChot || 0;
      if (p.giaTri === null || p.giaTri === undefined) {
        thieuGiaThiTruong = true;
      } else {
        tongGiaTri += p.giaTri || 0;
      }
    });

    var vonDauTu = Math.round(tongVon);
    var giaTri = thieuGiaThiTruong ? null : Math.round(tongGiaTri);
    var laiLoChuaChot = giaTri === null ? null : giaTri - vonDauTu;
```

```js
    $('#kpi-market-value-meta').textContent = tk.giaTriThiTruong === null
      ? 'Thiếu giá hiện tại của mã đang giữ' : 'Giá thị trường + gốc & lãi tiết kiệm + số dư ví';
```

Trích đoạn `templates/thongketaisan.html` trước khi sửa:

```html
        <article class="kpi"
          title="Tổng giá trị hiện tại của tài sản đang nắm giữ ở 4 kênh: giá thị trường cổ phiếu/chứng chỉ quỹ, gốc và lãi chưa tất toán của tiết kiệm, số dư ví tự động sinh lời.">
          <div class="kpi__head">
            <div class="kpi__label">Giá trị hiện tại</div>
            <span class="kpi__icon" aria-hidden="true"><svg class="icon" viewBox="0 0 24 24"><use href="#i-wallet"></use></svg></span>
          </div>
          <div class="kpi__value" id="kpi-market-value">0 ₫</div>
          <div class="kpi__meta" id="kpi-market-value-meta">Giá thị trường + gốc &amp; lãi tiết kiệm + số dư ví</div>
        </article>
```

```html
        <article class="kpi"
          title="Lãi hoặc lỗ chưa chốt của 4 kênh: giá trị hiện tại trừ tổng vốn đầu tư (gồm lãi tiết kiệm chưa tất toán).">
```

```html
            <span class="panel__hint" id="tkt-donut-hint">Giá trị hiện tại theo tài sản 4 kênh + tiền mặt</span>
```

```html
<script src="{{ url_for('static', filename='thongketaisan.js') }}?v=202612282102"></script>
```

## 2. Nội dung sau khi sửa

- **Tiết kiệm** khi tính giá trị tài sản chỉ còn **tiền gốc đang gửi** (`giaTri = vonDauTu` → `356.000.000 ₫`).
- **Lãi tiết kiệm** vẫn được tính riêng:
  - Ở biểu đồ **Lời/Lỗ theo từng tài sản**: `Tiết kiệm +22.833.373 ₫` (giữ nguyên, gồm lãi chưa tất toán và đã tất toán).
  - Ở KPI **Lãi/Lỗ chưa chốt**: cộng riêng `laiChuaChot` của tiết kiệm vào chênh lệch giá trị − vốn, nên vẫn là `+7.587.710 ₫`; **Tổng lãi/lỗ** vẫn `+9.790.470 ₫`.
- **Cơ cấu tài sản:** Tiết kiệm `356.000.000 ₫` (51,7%) · Cổ phiếu `308.354.250 ₫` (44,8%) · Tiền mặt `23.960.948 ₫` (3,5%); giữa vòng `688,3 tr ₫` và `3/5 nhóm`.
- KPI **Giá trị hiện tại** đổi thành `664.354.250 ₫` (= giá thị trường cổ phiếu + gốc tiết kiệm + số dư ví), bỏ phần lãi tiết kiệm khỏi giá trị tài sản; chú thích/tooltip đổi theo.
- Các phần khác giữ nguyên: 4 kênh ở bar chart, Dòng tiền theo tháng, Chỉ số hiệu suất, Tỷ lệ tài sản có lãi.

Trích đoạn `static/thongketaisan.js` sau khi sửa:

```js
      // số liệu hiển thị chung: giá trị tài sản chỉ tính tiền gốc đang gửi,
      // lãi được tính riêng ở phần lời/lỗ (laiChuaChot / laiDaChot)
      vonDauTu: vonDauTu,
      giaTri: vonDauTu,
      laiChuaChot: laiChua,
      laiDaChot: laiDa
```

```js
  function thongKeTong(ds) {
    var tongVon = 0;
    var tongGiaTri = 0;
    var thieuGiaThiTruong = false;
    var tongDaChot = 0;
    var tongLaiTietKiemChua = 0;

    ds.forEach(function (p) {
      tongVon += p.vonDauTu || 0;
      tongDaChot += p.laiDaChot || 0;
      /* Giá trị tài sản tiết kiệm chỉ gồm gốc; lãi tiết kiệm chưa tất toán
         được cộng riêng vào lãi/lỗ chưa chốt. */
      if (p.category === 'Tiết kiệm') tongLaiTietKiemChua += p.laiChuaChot || 0;
      if (p.giaTri === null || p.giaTri === undefined) {
        thieuGiaThiTruong = true;
      } else {
        tongGiaTri += p.giaTri || 0;
      }
    });

    var vonDauTu = Math.round(tongVon);
    var giaTri = thieuGiaThiTruong ? null : Math.round(tongGiaTri);
    var laiLoChuaChot = giaTri === null ? null : Math.round((giaTri - vonDauTu) + tongLaiTietKiemChua);
```

```js
    $('#kpi-market-value-meta').textContent = tk.giaTriThiTruong === null
      ? 'Thiếu giá hiện tại của mã đang giữ' : 'Giá thị trường + gốc tiết kiệm + số dư ví';
```

Trích đoạn `templates/thongketaisan.html` sau khi sửa:

```html
        <article class="kpi"
          title="Tổng giá trị hiện tại của tài sản đang nắm giữ ở 4 kênh: giá thị trường cổ phiếu/chứng chỉ quỹ, gốc tiết kiệm đang gửi (lãi tính riêng ở phần lời/lỗ), số dư ví tự động sinh lời.">
          <div class="kpi__head">
            <div class="kpi__label">Giá trị hiện tại</div>
            <span class="kpi__icon" aria-hidden="true"><svg class="icon" viewBox="0 0 24 24"><use href="#i-wallet"></use></svg></span>
          </div>
          <div class="kpi__value" id="kpi-market-value">0 ₫</div>
          <div class="kpi__meta" id="kpi-market-value-meta">Giá thị trường + gốc tiết kiệm + số dư ví</div>
        </article>
```

```html
        <article class="kpi"
          title="Lãi hoặc lỗ chưa chốt của 4 kênh: chênh lệch giá trị hiện tại so với tổng vốn đầu tư, cộng lãi tiết kiệm chưa tất toán.">
```

```html
            <span class="panel__hint" id="tkt-donut-hint">Giá trị tài sản 4 kênh (tiết kiệm tính gốc) + tiền mặt</span>
```

```html
<script src="{{ url_for('static', filename='thongketaisan.js') }}?v=202612282106"></script>
```

## 3. Kiểm chứng

- `node --check static/thongketaisan.js` đạt; `git diff --check` sạch.
- Trình duyệt headless (`pb.ngocbich`, 1440×1000, Sổ Đầu Tư → Thống Kê Tài Sản): không lỗi console/request.
- KPI: Tổng vốn đầu tư `679.599.913 ₫` · Giá trị hiện tại `664.354.250 ₫` · Lãi/Lỗ chưa chốt `+7.587.710 ₫` (+1,1%) · Lãi/Lỗ đã chốt `+2.202.760 ₫` · Tổng lãi/lỗ `+9.790.470 ₫`.
- Cơ cấu tài sản: Cổ phiếu `308.354.250 ₫` (44,8%) · Tiết kiệm `356.000.000 ₫` (51,7%) · Chứng chỉ quỹ `0 ₫` (0%) · Tự động sinh lời `0 ₫` (0%) · Tiền mặt `23.960.948 ₫` (3,5%); giữa vòng `688,3 tr ₫`, `3/5 nhóm`.
- Lời/Lỗ theo từng tài sản: Tiết kiệm `+22.833.373 ₫` · Chứng chỉ quỹ `0 ₫` · Tự động sinh lời `0 ₫` · Cổ phiếu `−13.042.903 ₫`.

## 4. Ghi chú / việc còn lại

- Tiền gốc tiết kiệm trên Cơ cấu tài sản (`356.000.000 ₫`) đã khớp thẻ `TỔNG VỐN ĐANG GỬI` của Sổ tiết kiệm; lãi `22.833.373 ₫` nằm riêng ở Lời/Lỗ theo từng tài sản và Lãi/Lỗ chưa chốt.
- Phần trăm trong Cơ cấu tài sản (tiết kiệm 51,7%) vẫn hơi khác Phân bổ vốn ở thanh trái (50,8%) do Thống Kê Tài Sản định giá cổ phiếu theo bảng giá thị trường còn Sổ Đầu Tư dùng số riêng của kênh; không thay đổi trong yêu cầu này.
