# Giữ nguyên thanh điều hướng khi mở Bảng giá từ menu

- **Thời gian:** 2026-12-26 11:55
- **Loại:** Điều chỉnh UI / điều hướng
- **Tệp liên quan:** `static/rail-nav.js`, `templates/sodautu.html`, `templates/quanlydongtien.html`, `templates/quanlychitieu.html`, `templates/baocaoloilocophieu.html`, `templates/bc_banggia.html`, `static/ledger.css`
- **Trạng thái:** Hoàn tất

## Yêu cầu (nguyên văn)

> tại sao tôi nhấn vào bảng giá thì menu biến đổi thành như vầy [ảnh thanh điều hướng trang Bảng giá], bạn phải giữ lại menu như hiện tại giúp tôi [ảnh thanh điều hướng Sổ giao dịch]

## Nguyên nhân

- Trong nhóm **Báo cáo**, mục **Cổ phiếu** mở báo cáo ngay trong trang Sổ giao dịch bằng iframe (`data-report-view="stock"`), giữ nguyên thanh điều hướng.
- Riêng mục **Bảng giá** là liên kết thường `href="/sodautu/bang-gia/"` nên trình duyệt chuyển hẳn sang trang Bảng giá với thanh điều hướng khác (nhóm `Màn hình`, thiếu `Kênh đầu tư`, `Thu chi`).

## 1. Trước khi sửa

`templates/sodautu.html` (và các template khác):

```html
          <a class="rail__item" href="{{ url_for('bc_banggia.trang_chu') }}"><span>Bảng giá</span></a>
```

`static/rail-nav.js`:

```javascript
    function moBaoCaoTaiCho(loai, nut) {
      if (loai !== 'stock' && loai !== 'cash') return;
      ...
      khung.setAttribute('aria-label', loai === 'stock' ? 'Báo cáo cổ phiếu' : 'Quản lý dòng tiền');
      ...
    }

    document.querySelectorAll('[data-report-view]').forEach(function (nut) {
      nut.addEventListener('click', function (e) {
        e.preventDefault();
        ...
```

## 2. Sau khi sửa

Các template thêm thuộc tính `data-report-view="price"` cho mục **Bảng giá**:

```html
          <a class="rail__item" href="{{ url_for('bc_banggia.trang_chu') }}" data-report-view="price"><span>Bảng giá</span></a>
```

`static/rail-nav.js`: cho phép mở Bảng giá tại chỗ bằng iframe (`?embed=1`) giống báo cáo Cổ phiếu, và bỏ qua xử lý nếu đang đứng ngay tại trang đích:

```javascript
    var NHAN_BAO_CAO = {
      stock: 'Báo cáo cổ phiếu',
      cash: 'Quản lý dòng tiền',
      price: 'Bảng giá cổ phiếu'
    };

    function moBaoCaoTaiCho(loai, nut) {
      if (!NHAN_BAO_CAO[loai]) return;
      var nhan = NHAN_BAO_CAO[loai];
      ...
    }

    document.querySelectorAll('[data-report-view]').forEach(function (nut) {
      nut.addEventListener('click', function (e) {
        // Đang đứng ngay tại trang đích thì để trình duyệt tải bình thường.
        if (nut.getAttribute('aria-current') === 'page') return;
        e.preventDefault();
        ...
```

- `templates/bc_banggia.html`: nút `Về sổ giao dịch` thêm class `bc-back-btn`.
- `static/ledger.css`: ẩn nút quay lại khi nhúng trong iframe:

```css
.page-embed .rail,
.page-embed .rail-overlay,
.page-embed .topbar,
.page-embed .bc-back-btn {
  display: none !important;
}
```

- Tăng phiên bản cache `rail-nav.js?v=202612260140` ở 5 template; `ledger.css?v=202612260150` ở `sodautu.html`.

## 3. Kiểm tra

- `node --check static/rail-nav.js`: đạt.
- Flask test client (tài khoản `pb.ngocbich`): các trang Sổ giao dịch, Nguồn tiền, Chi tiêu, Báo cáo lời lỗ CP đều có `data-report-view="price"` cho mục Bảng giá; `/sodautu/bang-gia/?embed=1` trả về `200` với `body.page-embed` và nút quay lại có class `bc-back-btn` (bị ẩn khi nhúng).
- Kết quả: bấm **Bảng giá** từ thanh điều hướng sẽ mở bảng giá ngay trong vùng nội dung, thanh điều hướng giữ nguyên như ảnh 2 (Kênh đầu tư, Thu chi, Báo cáo, Dữ liệu hệ thống).
