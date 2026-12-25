# Quản lý chi tiêu — thêm chức năng Sáng/Tối khi xem nhúng trong Sổ đầu tư

- **Thời gian:** 2026-12-23 21:30
- **Loại:** Điều chỉnh UI
- **Tệp liên quan:** `static/expense.css`, `static/theme.js`, `templates/quanlychitieu.html`, các template có nạp `theme.js`, `docs/3.quanlychitieu.md`
- **Trạng thái:** Hoàn tất

## Yêu cầu (nguyên văn)

> thêm chức năng sáng tối

Diễn giải: bổ sung chức năng chọn giao diện **Sáng/Tối** cho màn hình Quản lý chi tiêu khi mở qua menu **Chi tiêu** trong Sổ đầu tư (chế độ nhúng `?embed=1`), vốn trước đây bị ẩn; đồng bộ giao diện hai chiều giữa trang Sổ đầu tư và iframe Chi tiêu để đổi ở đâu cũng giữ đúng lựa chọn.

## 1. Nội dung hiện tại (trước khi sửa)

`static/expense.css` — ẩn ô chọn giao diện khi nhúng:

```css
.page-embed .rail,
.page-embed .rail-overlay,
.page-embed .topbar,
.page-embed .theme-pick,
.page-embed #btn-back-so { display: none !important; }
```

`static/theme.js` — chỉ nghe sự kiện `change` của select trong cùng trang, không đồng bộ khi trang cha/iframe đổi giao diện:

```javascript
  function gan() {
    Array.prototype.forEach.call(document.querySelectorAll('.theme-select'), function (o) {
      o.addEventListener('change', function () { apDung(o.value); });
    });
    apDung(GOC.getAttribute('data-theme') === 'dark' ? 'toi' : 'sang');
  }
```

Các template nạp `theme.js` không có tham số phiên bản:

```html
<script src="{{ url_for('static', filename='theme.js') }}"></script>
```

## 2. Nội dung sau khi sửa

`static/expense.css` — bỏ ẩn `.theme-pick` khi nhúng, để ô Sáng/Tối hiển thị trong trang Chi tiêu nhúng:

```css
.page-embed .rail,
.page-embed .rail-overlay,
.page-embed .topbar,
.page-embed #btn-back-so { display: none !important; }
```

`static/theme.js` — thêm lắng nghe sự kiện `storage` để đồng bộ Sáng/Tối giữa trang cha và iframe (cùng origin):

```javascript
  function gan() {
    Array.prototype.forEach.call(document.querySelectorAll('.theme-select'), function (o) {
      o.addEventListener('change', function () { apDung(o.value); });
    });
    window.addEventListener('storage', function (e) {
      if (e.key !== KHOA) return;
      apDung(e.newValue === 'toi' ? 'toi' : 'sang');
    });
    apDung(GOC.getAttribute('data-theme') === 'dark' ? 'toi' : 'sang');
  }
```

Các template nạp `theme.js` kèm phiên bản cache mới:

```html
<script src="{{ url_for('static', filename='theme.js') }}?v=202612232130"></script>
```

`templates/quanlychitieu.html` — tăng phiên bản cache CSS:

```html
<link rel="stylesheet" href="{{ url_for('static', filename='expense.css') }}?v=202612232130">
```

## 3. Thay đổi chi tiết

| Hạng mục | Trước | Sau |
|---|---|---|
| Ô chọn Sáng/Tối khi xem Chi tiêu nhúng trong Sổ đầu tư | Bị ẩn (`display:none` do `.page-embed .theme-pick`) | Hiển thị ở góc phải tiêu đề cạnh nút `Thêm khoản chi` |
| Đổi giao diện trong iframe Chi tiêu | Chỉ đổi trong iframe/localStorage, trang cha không đổi | Trang cha nhận `storage` và đổi theo (nền tối `rgb(16, 20, 21)` / sáng `rgb(248, 249, 251)`) |
| Đổi giao diện ở trang Sổ đầu tư | Iframe nhận qua `MutationObserver` của `ledger.js` | Vẫn đồng bộ, và iframe cũng nhận `storage` |
| Cache | `expense.css ?v=202612232103`, `theme.js` không version | `expense.css ?v=202612232130`, `theme.js ?v=202612232130` ở cả 6 template |

## 4. Kiểm chứng

- `node --check static/theme.js`: cú pháp hợp lệ.
- Trình duyệt headless (đã đăng nhập), mở `/sodautu/`, bấm menu **Chi tiêu** để mở iframe:
  - `.theme-pick` trong iframe: `pickDisplay = flex`, `pickVisible = true`, giá trị ban đầu `sang`.
  - Đổi sang **Tối** trong iframe: trang cha `data-theme="dark"`, iframe `data-theme="dark"`, nền `rgb(16, 20, 21)`, `localStorage['giao-dien'] = 'toi'`, select trang cha cũng chuyển `toi`.
  - Đổi lại **Sáng** ở trang cha: iframe `data-theme` bị gỡ, nền `rgb(248, 249, 251)`, select trong iframe về `sang`.
  - 0 lỗi console, 0 request thất bại.
- Ảnh chụp xác nhận ô `Sáng` hiển thị cạnh nút `Thêm khoản chi` trong menu Chi tiêu nhúng.

## 5. Ghi chú / việc còn lại

- Chức năng Sáng/Tối đã có sẵn ở các trang đầy đủ; thay đổi lần này giúp nó hiển thị và đồng bộ cả khi Chi tiêu được nhúng trong Sổ đầu tư.
- Người dùng tải lại trang (Ctrl+F5) để nhận CSS/JS phiên bản mới.
