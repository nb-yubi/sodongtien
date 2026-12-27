# Sửa tiêu đề theo kênh đầu tư và nút thêm nguồn tiền

- **Thời gian:** 2026-12-27 20:17
- **Loại:** Điều chỉnh UI
- **Tệp liên quan:** `static/ledger.js`, `templates/quanlydongtien.html`, `templates/sodautu.html`
- **Trạng thái:** Hoàn tất

## Yêu cầu (nguyên văn)

> điều chỉnh như hình [Image 1] [Image 2] [Image 3]

Diễn giải theo 3 ảnh khoanh đỏ:

1. **Ảnh 1** — Ở Sổ Đầu Tư chọn menu `Chứng Chỉ Quỹ`, tiêu đề trang lại hiển thị `SỔ TIẾT KIỆM`; ảnh ghi chú `CHỨNG CHỈ QUỸ` → tiêu đề phải theo đúng kênh đang chọn.
2. **Ảnh 2** — Chọn menu `Tự Động Sinh Lời`, tiêu đề trang vẫn là `SỔ TIẾT KIỆM`; ảnh ghi chú `TỰ ĐỘNG SINH LỜI`.
3. **Ảnh 3** — Màn hình `Nguồn tiền` (nhúng trong Sổ Đầu Tư): tiêu đề đang viết `Nguồn tiền` trong khi ảnh ghi chú `NGUỒN TIỀN`; nút góc phải đang là `+ Thêm giao dịch`, ảnh ghi chú `Sửa thành Thêm nguồn tiền`.

## 1. Nội dung trước khi sửa

### JS — `static/ledger.js`

Khi bấm đổi kênh đầu tư, mọi kênh không phải `Cổ phiếu` đều bị gán chung một tiêu đề `SỔ TIẾT KIỆM`:

```js
      var tieuDeTrang = $('#ledger-page-title');
      if (tieuDeTrang) {
        tieuDeTrang.textContent = catMoi === 'Cổ phiếu' ? 'CỔ PHIẾU' : 'SỔ TIẾT KIỆM';
      }
```

### HTML — `templates/quanlydongtien.html`

```html
          <h1>Nguồn tiền</h1>
```

```html
          <button class="btn btn--primary" id="toggle-add-btn" type="button">+ Thêm giao dịch</button>
```

```html
          <h2 class="panel__title" id="add-panel-title">Thêm giao dịch</h2>
```

### HTML — `templates/sodautu.html`

```html
              data-src="{{ url_for('cash.trang_chu') }}?embed=1&v=202612231107"></iframe>
```

```html
<script src="{{ url_for('static', filename='ledger.js') }}?v=202612260100"></script>
```

## 2. Nội dung sau khi sửa

### JS — `static/ledger.js`

Thêm hàm ánh xạ tiêu đề theo đúng 4 kênh đầu tư:

```js
  function tieuDeTheoKen(cat) {
    var nhan = {
      'Cổ phiếu': 'CỔ PHIẾU',
      'Tiết kiệm': 'SỔ TIẾT KIỆM',
      'Chứng chỉ quỹ': 'CHỨNG CHỈ QUỸ',
      'Tự động sinh lời': 'TỰ ĐỘNG SINH LỜI'
    };
    return nhan[cat] || 'CỔ PHIẾU';
  }
```

Dùng khi bấm chọn kênh:

```js
      var tieuDeTrang = $('#ledger-page-title');
      if (tieuDeTrang) {
        tieuDeTrang.textContent = tieuDeTheoKen(catMoi);
      }
```

### HTML — `templates/quanlydongtien.html`

```html
          <h1>NGUỒN TIỀN</h1>
```

```html
          <button class="btn btn--primary" id="toggle-add-btn" type="button">+ Thêm nguồn tiền</button>
```

```html
          <h2 class="panel__title" id="add-panel-title">Thêm nguồn tiền</h2>
```

### HTML — `templates/sodautu.html`

Tăng cache cho iframe Nguồn tiền và `ledger.js`:

```html
              data-src="{{ url_for('cash.trang_chu') }}?embed=1&v=202612272018"></iframe>
```

```html
<script src="{{ url_for('static', filename='ledger.js') }}?v=202612272018"></script>
```

## 3. Thay đổi chi tiết

| Hạng mục | Trước | Sau |
|---|---|---|
| Tiêu đề kênh Cổ phiếu | `CỔ PHIẾU` | `CỔ PHIẾU` (giữ nguyên) |
| Tiêu đề kênh Tiết kiệm | `SỔ TIẾT KIỆM` | `SỔ TIẾT KIỆM` (giữ nguyên) |
| Tiêu đề kênh Chứng chỉ quỹ | `SỔ TIẾT KIỆM` (sai) | `CHỨNG CHỈ QUỸ` |
| Tiêu đề kênh Tự động sinh lời | `SỔ TIẾT KIỆM` (sai) | `TỰ ĐỘNG SINH LỜI` |
| Tiêu đề trang Nguồn tiền | `Nguồn tiền` | `NGUỒN TIỀN` |
| Nút thêm ở màn hình Nguồn tiền | `+ Thêm giao dịch` | `+ Thêm nguồn tiền` |
| Tiêu đề biểu mẫu thêm Nguồn tiền | `Thêm giao dịch` | `Thêm nguồn tiền` |
| Cache | `ledger.js?v=202612260100`, iframe `v=202612231107` | `ledger.js?v=202612272018`, iframe `v=202612272018` |

- Không đổi giá trị `data-cat`, dữ liệu, API hay quyền; chỉ đổi nhãn hiển thị và ánh xạ tiêu đề theo kênh.

## 4. Kiểm chứng

- Trình duyệt headless (Chromium), tài khoản `pb.ngocbich`, `/sodautu/`:
  - Bấm lần lượt 4 kênh: `Cổ phiếu` → `CỔ PHIẾU`; `Tiết kiệm` → `SỔ TIẾT KIỆM`; `Chứng chỉ quỹ` → `CHỨNG CHỈ QUỸ`; `Tự động sinh lời` → `TỰ ĐỘNG SINH LỜI`.
  - Mở `Nguồn Tiền` trong Sổ Đầu Tư: iframe `/sodautu/dong-tien/?embed=1&v=202612272018` có `h1` = `NGUỒN TIỀN`, nút = `+ Thêm nguồn tiền`, tiêu đề biểu mẫu = `Thêm nguồn tiền`.
  - Trang đứng riêng `/sodautu/dong-tien/`: cùng kết quả `NGUỒN TIỀN` / `+ Thêm nguồn tiền` / `Thêm nguồn tiền`.
  - Không lỗi console, không request thất bại.
- Ảnh chụp:
  - `docs/lich_su/anh/2026-12-27_06_chung-chi-quy-tieu-de.png`
  - `docs/lich_su/anh/2026-12-27_06_tu-dong-sinh-loi-tieu-de.png`
  - `docs/lich_su/anh/2026-12-27_06_nguon-tien-tieu-de-va-nut.png`
