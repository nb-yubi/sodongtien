# Ẩn thanh trên cùng của trang Phân quyền khi nhúng, tự nhận diện liên kết Phân quyền

- **Thời gian:** 2026-12-26 12:35
- **Loại:** Sửa lỗi UI / điều hướng
- **Tệp liên quan:** `static/rail-nav.js`, `templates/phanquyen.html`, `templates/sodautu.html`, `templates/quanlydongtien.html`, `templates/quanlychitieu.html`, `templates/baocaoloilocophieu.html`, `templates/bc_banggia.html`
- **Trạng thái:** Hoàn tất

## Yêu cầu (nguyên văn)

> bỏ mục gạch chéo, làm giống UI Cổ Phiếu [ảnh trang PHÂN QUYỀN HỆ THỐNG còn thanh trên cùng: Sổ Đầu Tư / Trang chủ / Sổ giao dịch … Tối / pb.ngocbich / Đăng xuất]

## Nguyên nhân

- Trang Phân quyền vẫn hiển thị thanh trên cùng riêng (logo, liên kết nhanh, tài khoản, Đăng xuất) khi được mở trong khung nội dung.
- Việc mở tại chỗ trước đó phụ thuộc hoàn toàn vào thuộc tính `data-report-view="phanquyen"` trong template và cờ `embed` do `phanquyen.py` truyền; nếu trình duyệt còn HTML/JS cũ hoặc máy chủ chưa nạp lại mã Python thì liên kết đi thẳng sang trang `/phan-quyen/` riêng (mất thanh điều hướng, còn thanh trên cùng).

## 1. Trước khi sửa

`templates/phanquyen.html`:

```html
<body{% if embed %} class="page-embed"{% endif %}>
<div class="shell">
```

`static/rail-nav.js`: chỉ gắn sự kiện cho các liên kết có sẵn `data-report-view` trong HTML.

## 2. Sau khi sửa

`templates/phanquyen.html`: tự nhận biết đang bị nhúng trong iframe để thêm `page-embed` (ẩn thanh trên cùng) ngay cả khi máy chủ chưa nạp lại mã:

```html
<body{% if embed %} class="page-embed"{% endif %}>
<script>
  // Khi trang được nhúng trong iframe của thanh điều hướng: ẩn thanh trên cùng
  // để giữ nguyên giao diện như báo cáo Cổ phiếu (kể cả khi máy chủ chưa nạp lại mã).
  try {
    if (window.self !== window.top) document.body.classList.add('page-embed');
  } catch (e) { document.body.classList.add('page-embed'); }
</script>
<div class="shell">
```

`static/rail-nav.js`: tự gắn `data-report-view="phanquyen"` cho bất kỳ liên kết nào trong thanh điều hướng trỏ tới `/phan-quyen/` (kể cả HTML cũ):

```javascript
    // Tự nhận diện liên kết Phân quyền trong thanh điều hướng (kể cả khi
    // template đang dùng bản cũ) để luôn mở tại chỗ, giữ nguyên thanh menu.
    document.querySelectorAll('.rail a[href]').forEach(function (nut) {
      if (nut.hasAttribute('data-report-view')) return;
      var href = nut.getAttribute('href') || '';
      if (/\/phan-quyen\/?(\?|#|$)/.test(href)) nut.setAttribute('data-report-view', 'phanquyen');
    });

    document.querySelectorAll('[data-report-view]').forEach(function (nut) {
```

- Tăng phiên bản cache `rail-nav.js?v=202612260220` ở 5 template.

## 3. Kiểm tra

- `node --check static/rail-nav.js`: đạt; `py_compile app.py phanquyen.py`: đạt.
- Flask test client (`pb.ngocbich`): cả 5 trang đều có `data-report-view="phanquyen"`; `GET /phan-quyen/?embed=1` trả 200 có `body.page-embed`; `GET /phan-quyen/` trực tiếp vẫn 200.
- Kết quả: bấm **PHÂN QUYỀN HỆ THỐNG** mở ngay trong vùng nội dung bên cạnh thanh điều hướng, không còn thanh trên cùng riêng (logo/liên kết nhanh/tài khoản/Đăng xuất) — giống UI Cổ phiếu.
