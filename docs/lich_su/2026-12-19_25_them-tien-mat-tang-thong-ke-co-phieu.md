# Thêm thẻ Tiền mặt vào tầng thống kê Cổ phiếu

- **Thời gian:** 2026-12-19 21:55
- **Loại:** Điều chỉnh UI
- **Tệp liên quan:** `templates/sodautu.html`, `static/ledger.css`, `static/ledger.js`
- **Trạng thái:** Hoàn tất

## Yêu cầu (nguyên văn)

> Menu cổ phiếu, tầng thống kê thêm cột TIỀN MẶT, vị trí để sau cột TỔNG LÃI/LỖ, dữ liệu tiền mặt lấy từ số tiền chưa đầu tư.

## 1. Nội dung hiện tại (trước khi sửa)

HTML tầng thống kê Cổ phiếu có 5 thẻ KPI; thẻ thứ 5 kết thúc ngay sau thẻ Tổng lãi/lỗ:

```html
<article class="kpi" data-kpi-card="5"
  data-savings-title="Tổng lãi thực lãnh của các sổ đã tất toán và chưa tất toán."
  data-stock-title="Tổng lãi/lỗ toàn danh mục: Lãi/Lỗ chưa chốt cộng Lãi/Lỗ đã chốt.">
  <div class="kpi__head">
    <div class="kpi__label" data-kpi-label data-savings-label="Tổng lãi thực lãnh" data-stock-label="Tổng lãi/lỗ">Tổng lãi thực lãnh</div>
    <span class="kpi__icon kpi__icon--pos" aria-hidden="true"><svg class="icon" viewBox="0 0 24 24"><use href="#i-coins"></use></svg></span>
  </div>
  <div class="kpi__value kpi__value--pos" id="kpi-tong-lai-thuc-lanh" data-kpi-value="5">0 ₫</div>
  <div class="kpi__meta" data-kpi-meta="5" data-savings-meta="Đã tất toán + chưa tất toán" data-stock-meta="Chưa chốt + Đã chốt">Đã tất toán + chưa tất toán</div>
</article>
```

CSS tầng thống kê cố định 5 cột:

```css
.kpi-grid {
  display: grid;
  grid-template-columns: repeat(5, minmax(0, 1fr));
  gap: 12px;
}
```

## 2. Nội dung sau khi sửa

Thêm thẻ Tiền mặt ngay sau thẻ Tổng lãi/lỗ; thẻ chỉ hiện ở kênh Cổ phiếu:

```html
<article class="kpi" data-kpi-card="6" data-kpi-stock-only hidden
  data-stock-title="Số tiền mặt riêng của kênh Cổ phiếu chưa đầu tư.">
  <div class="kpi__head">
    <div class="kpi__label">Tiền mặt</div>
    <span class="kpi__icon" aria-hidden="true"><svg class="icon" viewBox="0 0 24 24"><use href="#i-wallet"></use></svg></span>
  </div>
  <div class="kpi__value" id="kpi-tien-mat-co-phieu" data-kpi-value="6">0 ₫</div>
  <div class="kpi__meta" data-kpi-meta="6">Số tiền chưa đầu tư</div>
</article>
```

CSS cho phép bố cục 6 cột khi đang chọn Cổ phiếu:

```css
.kpi-grid.kpi-grid--6 {
  grid-template-columns: repeat(6, minmax(0, 1fr));
}
```

JavaScript lấy giá trị từ `state.meta.channel_cash_balances['Cổ phiếu']` và hiển thị trong thẻ `kpi-tien-mat-co-phieu`.

## 3. Thay đổi chi tiết

| Hạng mục | Trước | Sau |
|---|---|---|
| Tầng thống kê Cổ phiếu | 5 thẻ KPI | 6 thẻ, thêm Tiền mặt cuối cùng |
| Dữ liệu Tiền mặt | Không có | Số dư tiền mặt riêng chưa đầu tư của kênh Cổ phiếu |
| Thẻ Tiết kiệm | 5 thẻ | Giữ 5 thẻ, thẻ Tiền mặt Cổ phiếu bị ẩn |

## 4. Kiểm chứng

- Server nạp template mới với cache-busting `v=202612192159`.
- JavaScript lấy số dư từ API Sổ đầu tư.
- Thêm nhận diện Cổ phiếu qua tiêu đề trang để thẻ không bị ẩn sai khi trạng thái kênh khởi tạo trống.
- Nội dung mô tả thẻ được ép hiển thị trên một dòng; phần dư được rút gọn bằng dấu `…`.

