# Giữ nguyên thanh điều hướng khi mở Phân quyền hệ thống từ menu

- **Thời gian:** 2026-12-26 12:05
- **Loại:** Điều chỉnh UI / điều hướng
- **Tệp liên quan:** `static/rail-nav.js`, `phanquyen.py`, `templates/phanquyen.html`, `static/phanquyen.css`, `templates/sodautu.html`, `templates/quanlydongtien.html`, `templates/quanlychitieu.html`, `templates/baocaoloilocophieu.html`, `templates/bc_banggia.html`
- **Trạng thái:** Hoàn tất

## Yêu cầu (nguyên văn)

> khi hiển thị menu này bạn phải giữ lại thanh menu, làm giống UI cổ phiếu, tiết kiệm .. giúp tôi [ảnh màn hình PHÂN QUYỀN HỆ THỐNG]

## Nguyên nhân

- Mục **PHÂN QUYỀN HỆ THỐNG** (nhóm `DỮ LIỆU HỆ THỐNG`) là liên kết thường `href="/phan-quyen/"`, nên trình duyệt chuyển hẳn sang trang Phân quyền có thanh trên cùng riêng và **không có thanh điều hướng trái** (kênh đầu tư / thu chi / báo cáo / dữ liệu hệ thống).
- Các mục Cổ phiếu / Bảng giá mở tại chỗ bằng iframe (`data-report-view` + `?embed=1`) nên vẫn giữ thanh điều hướng.

## 1. Trước khi sửa

`templates/sodautu.html` (và 4 template còn lại):

```html
          <a class="rail__item" href="{{ url_for('phanquyen.trang_chu') }}"><span>PHÂN QUYỀN HỆ THỐNG</span></a>
```

`static/rail-nav.js`:

```javascript
    var NHAN_BAO_CAO = {
      stock: 'Báo cáo cổ phiếu',
      cash: 'Quản lý dòng tiền',
      price: 'Bảng giá cổ phiếu'
    };
    ...
      nut.addEventListener('click', function (e) {
        // Đang đứng ngay tại trang đích thì để trình duyệt tải bình thường.
        if (nut.getAttribute('aria-current') === 'page') return;
        e.preventDefault();
        var loai = nut.getAttribute('data-report-view');
```

`phanquyen.py`:

```python
    return render_template(
        "phanquyen.html",
        csrf_token=auth.tao_csrf(session),
    )
```

`templates/phanquyen.html`:

```html
<body>
<div class="shell">
```

## 2. Sau khi sửa

Các template thêm thuộc tính `data-report-view="phanquyen"` cho mục **PHÂN QUYỀN HỆ THỐNG**:

```html
          <a class="rail__item" href="{{ url_for('phanquyen.trang_chu') }}" data-report-view="phanquyen"><span>PHÂN QUYỀN HỆ THỐNG</span></a>
```

`static/rail-nav.js`: thêm nhãn cho loại `phanquyen`; khi mục đang chọn được mở tại chỗ bằng iframe thì bấm lại vẫn giữ nguyên khung, không chuyển hẳn sang trang riêng làm mất thanh điều hướng:

```javascript
    var NHAN_BAO_CAO = {
      stock: 'Báo cáo cổ phiếu',
      cash: 'Quản lý dòng tiền',
      price: 'Bảng giá cổ phiếu',
      phanquyen: 'Phân quyền hệ thống'
    };
    ...
      nut.addEventListener('click', function (e) {
        // Đang là mục chọn: nếu đang mở tại chỗ bằng iframe thì giữ nguyên khung,
        // không chuyển hẳn sang trang riêng làm mất thanh điều hướng.
        if (nut.getAttribute('aria-current') === 'page') {
          if (app.querySelector('.report-inline-view')) e.preventDefault();
          return;
        }
        e.preventDefault();
        var loai = nut.getAttribute('data-report-view');
```

`phanquyen.py`: truyền cờ `embed` khi có `?embed=1`:

```python
    return render_template(
        "phanquyen.html",
        csrf_token=auth.tao_csrf(session),
        embed=request.args.get("embed") == "1",
    )
```

`templates/phanquyen.html`:

```html
<body{% if embed %} class="page-embed"{% endif %}>
<div class="shell">
```

`static/phanquyen.css`:

```css
/* --- Khi mở trong khung iframe từ thanh điều hướng: bỏ thanh trên cùng --- */
.page-embed .topbar { display: none !important; }
.page-embed .workspace { max-width: none; padding: 20px 24px 28px; }
```

- Tăng phiên bản cache: `rail-nav.js?v=202612260200` ở 5 template; `phanquyen.css?v=202612260200` ở `templates/phanquyen.html`.

## 3. Kiểm tra

- `node --check static/rail-nav.js`: đạt; `py_compile phanquyen.py app.py`: đạt.
- Flask test client (`pb.ngocbich`): cả 5 trang (`/sodautu/`, `/sodautu/dong-tien/`, `/sodautu/chi-tieu/`, `/sodautu/bao-cao-loi-lo`, `/sodautu/bang-gia/`) đều có `data-report-view="phanquyen"` cho mục Phân quyền.
- `GET /phan-quyen/` (trực tiếp): 200, không có `page-embed`; `GET /phan-quyen/?embed=1`: 200, `body.page-embed` và vẫn hiển thị nội dung `PHÂN QUYỀN HỆ THỐNG`.
- Kết quả: bấm **PHÂN QUYỀN HỆ THỐNG** từ thanh điều hướng sẽ mở ngay trong vùng nội dung (ẩn thanh trên cùng riêng của trang Phân quyền), thanh điều hướng trái giữ nguyên; nếu mở trực tiếp `/phan-quyen/` (đang đứng tại trang đó) thì vẫn hoạt động bình thường.
