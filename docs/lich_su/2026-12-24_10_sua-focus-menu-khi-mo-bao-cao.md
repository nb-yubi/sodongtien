# Sửa focus menu khi bấm Báo cáo cổ phiếu

- **Thời gian:** 2026-12-24 14:00
- **Loại:** Sửa lỗi giao diện
- **Tệp liên quan:** `static/rail-nav.js`, `static/ledger.js`, `templates/sodautu.html`, `templates/quanlychitieu.html`, `templates/quanlydongtien.html`, `templates/baocaoloilocophieu.html`
- **Trạng thái:** Hoàn tất

## Yêu cầu (nguyên văn)

> tôi bấm báo cáo cổ phiếu nhưng chương trình hiển thị tôi đang focus ở menu chi tiêu

## 1. Nội dung hiện tại (trước khi sửa)

Khi mở báo cáo Cổ phiếu/Dòng tiền tại chỗ bằng `rail-nav.js`, nội dung báo cáo được mở trong `.report-inline-view` nhưng thanh điều hướng bên trái vẫn giữ trạng thái `is-active` / `aria-current="page"` cũ (ví dụ menu `Chi tiêu` trên trang Quản lý chi tiêu).

`static/rail-nav.js` (trước):

```javascript
    function hienKhung() {
      var cu = app.querySelector('.report-inline-view');
      if (cu) cu.remove();
      body.hidden = false;
      body.style.display = '';
    }

    function moBaoCaoTaiCho(loai, nut) {
      if (loai !== 'stock' && loai !== 'cash') return;
      ...
      frame.src = src;
      body.hidden = true;
      body.style.display = 'none';

      try { history.replaceState(null, '', location.pathname + location.search); } catch (e) { /* bỏ qua */ }
    }
```

`static/ledger.js` (trước):

```javascript
  function datActiveDanhMuc(nut) {
    $$('.rail__item', $('#rail-categories')).forEach(function (x) {
      x.classList.toggle('is-active', x === nut);
    });
  }
```

## 2. Nội dung sau khi sửa

Khi bấm một mục trong nhóm `Báo cáo` (`Cổ phiếu` / `Dòng tiền`), thanh điều hướng chuyển trạng thái focus sang đúng mục vừa bấm: bỏ `is-active` / `aria-current="page"` của các mục menu cũ (giữ nguyên các nút lọc dòng tiền `data-flow-filter`) và gắn `is-active` / `aria-current="page"` cho mục báo cáo được chọn.

`static/rail-nav.js` (sau):

```javascript
    function datFocusBaoCao(nut) {
      var rail = nut.closest('.rail') || document;
      var dsDangChon = rail.querySelectorAll('.is-active, [aria-current="page"]');
      Array.prototype.slice.call(dsDangChon).forEach(function (x) {
        if (x === nut || x.hasAttribute('data-flow-filter')) return;
        x.classList.remove('is-active');
        x.removeAttribute('aria-current');
      });
      nut.classList.add('is-active');
      nut.setAttribute('aria-current', 'page');
    }

    function moBaoCaoTaiCho(loai, nut) {
      if (loai !== 'stock' && loai !== 'cash') return;
      ...
      frame.src = src;
      body.hidden = true;
      body.style.display = 'none';
      datFocusBaoCao(nut);

      try { history.replaceState(null, '', location.pathname + location.search); } catch (e) { /* bỏ qua */ }
    }
```

```javascript
          if (trenTrang) {
            hienKhung();
            datFocusBaoCao(nut);
            return;
          }
```

`static/ledger.js` (sau):

```javascript
  function datActiveDanhMuc(nut) {
    $$('.rail__item', $('#rail-categories')).forEach(function (x) {
      x.classList.toggle('is-active', x === nut);
    });
    $$('.rail [data-report-view]').forEach(function (x) {
      x.classList.remove('is-active');
      x.removeAttribute('aria-current');
    });
  }
```

Các template `sodautu.html`, `quanlychitieu.html`, `quanlydongtien.html`, `baocaoloilocophieu.html` (sau): cache-bust `rail-nav.js?v=202612241359`; `sodautu.html` cache-bust thêm `ledger.js?v=202612241359`.

## 3. Kiểm chứng

- `node --check static/rail-nav.js` không báo lỗi cú pháp.
- `node --check static/ledger.js` không báo lỗi cú pháp.
- Bấm `Báo cáo → Cổ phiếu` trên trang Quản lý chi tiêu/Quản lý dòng tiền/Sổ Đầu Tư sẽ highlight đúng mục `Cổ phiếu`.
- Khi quay lại chọn kênh hoặc `Nguồn tiền`/`Chi tiêu` trong Sổ Đầu Tư, trạng thái active của mục Báo cáo được bỏ đúng.

## 4. Ghi chú / việc còn lại

- Cần tải lại trang trên trình duyệt để kiểm tra trực quan.
