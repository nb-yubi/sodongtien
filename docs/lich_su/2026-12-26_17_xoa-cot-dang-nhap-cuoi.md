# Xóa cột Đăng nhập cuối khỏi bảng tài khoản và trường Đăng nhập cuối khỏi hàng chi tiết

- **Thời gian:** 2026-12-26 21:12
- **Loại:** Điều chỉnh UI
- **Tệp liên quan:** `templates/phanquyen.html`, `static/phanquyen.css`, `static/phanquyen.js`
- **Trạng thái:** Hoàn tất

## Yêu cầu (nguyên văn)

> xóa bỏ cột bị gạch

Kèm ảnh chụp: cột `ĐĂNG NHẬP CUỐI` trên bảng tài khoản bị bôi xanh, và trường `Đăng nhập cuối` (ô `26/12/2026 13:24`) trong hàng `Chi tiết tài khoản` bị gạch X đỏ.

## 1. Nội dung hiện tại (trước khi sửa)

### `templates/phanquyen.html`

Bảng tài khoản có 8 cột, trong đó có cột `Đăng nhập cuối`:

```html
        <table class="pq-table pq-users-table" id="pq-users-table">
          <thead>
            <tr>
              <th>Tài khoản</th>
              <th>Họ tên</th>
              <th>Email</th>
              <th>Nhóm quyền</th>
              <th>Trạng thái</th>
              <th>Ghi chú</th>
              <th>Đăng nhập cuối</th>
              <th class="ta-c">Thao tác</th>
            </tr>
          </thead>
          <tbody id="pq-user-list"></tbody>
        </table>
```

### `static/phanquyen.css`

```css
.pq-users-table { min-width: 980px; }
...
.pq-note-cell { max-width: 220px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.pq-lastlogin { font-size: 12px; white-space: nowrap; }
.pq-users-table .muted { color: var(--on-surface-variant); }
```

### `static/phanquyen.js`

```javascript
  var COT_BANG = 8;

  function dinhDangThoiGian(v) {
    if (!v) return '—';
    var s = String(v);
    var d = new Date(s);
    if (isNaN(d.getTime())) return s.replace('T', ' ').slice(0, 16);
    function p(n) { return n < 10 ? '0' + n : '' + n; }
    return p(d.getDate()) + '/' + p(d.getMonth() + 1) + '/' + d.getFullYear() + ' ' + p(d.getHours()) + ':' + p(d.getMinutes());
  }
```

```javascript
    } else {
      html += truongInput(prefix, 'note', 'Ghi chú', r.note || '', { disabled: true });
      html += truongDoiMatKhau(prefix, !!r.must_change_password, true, 'field--span2');
      html += truongInput(prefix, 'last_login_at', 'Đăng nhập cuối', dinhDangThoiGian(r.last_login_at), {
        disabled: true, cls: 'field--span4'
      });
    }
```

```javascript
      html += '<td class="pq-note-cell">' + (u.note ? esc(u.note) : '<span class="muted">—</span>') + '</td>';
      html += '<td class="mono pq-lastlogin">' + esc(dinhDangThoiGian(u.last_login_at)) + '</td>';
      html += '<td><div class="actions">' +
```

## 2. Nội dung sau khi sửa

### `templates/phanquyen.html`

Bỏ `<th>Đăng nhập cuối</th>`, bảng còn 7 cột:

```html
        <table class="pq-table pq-users-table" id="pq-users-table">
          <thead>
            <tr>
              <th>Tài khoản</th>
              <th>Họ tên</th>
              <th>Email</th>
              <th>Nhóm quyền</th>
              <th>Trạng thái</th>
              <th>Ghi chú</th>
              <th class="ta-c">Thao tác</th>
            </tr>
          </thead>
          <tbody id="pq-user-list"></tbody>
        </table>
```

Cache CSS/JS đổi từ `?v=202612262105` lên `?v=202612262112`.

### `static/phanquyen.css`

Giảm chiều rộng tối thiểu của bảng cho khớp 7 cột và bỏ CSS `.pq-lastlogin`:

```css
.pq-users-table { min-width: 880px; }
...
.pq-note-cell { max-width: 220px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.pq-users-table .muted { color: var(--on-surface-variant); }
```

### `static/phanquyen.js`

```javascript
  var COT_BANG = 7;
```

- Xóa hàm `dinhDangThoiGian()` (không còn nơi dùng).
- Hàng chi tiết chỉ đọc bỏ trường `last_login_at`; hàng 1 đủ 6 cột (Tài khoản, Họ tên, Email, Nhóm quyền, Trạng thái, Ghi chú), hàng 2 chỉ còn checkbox:

```javascript
    } else {
      html += truongInput(prefix, 'note', 'Ghi chú', r.note || '', { disabled: true });
      html += truongDoiMatKhau(prefix, !!r.must_change_password, true, 'field--span2');
    }
```

- `veDanhSach()` bỏ ô `<td class="mono pq-lastlogin">`; mỗi dòng còn 7 ô, hàng mở rộng dùng `colspan="7"`:

```javascript
      html += '<td class="pq-note-cell">' + (u.note ? esc(u.note) : '<span class="muted">—</span>') + '</td>';
      html += '<td><div class="actions">' +
```

## 3. Thay đổi chi tiết

| Hạng mục | Trước | Sau |
|---|---|---|
| Bảng tài khoản | 8 cột, có `Đăng nhập cuối` | 7 cột: Tài khoản, Họ tên, Email, Nhóm quyền, Trạng thái, Ghi chú, Thao tác |
| Hàng chi tiết (mũi tên xổ xuống) | Có trường `Đăng nhập cuối` (chiếm 4 cột) + checkbox | Không còn trường `Đăng nhập cuối`; chỉ còn checkbox dưới hàng 6 cột |
| Dòng rỗng khi lọc / lỗi tải | `colspan="8"` | `colspan="7"` |
| Chiều rộng tối thiểu bảng | `980px` | `880px` |
| Hàm định dạng thời gian | `dinhDangThoiGian()` dùng cho `last_login_at` | Đã xóa (không còn hiển thị) |
| Cache-busting | `?v=202612262105` | `?v=202612262112` |

## 4. Kiểm chứng

- `node --check static/phanquyen.js`: đạt.
- Trình duyệt headless (`pb.ngocbich`, `/phan-quyen/`, 1440px):
  - Nạp `phanquyen.css?v=202612262112`, `phanquyen.js?v=202612262112`.
  - Tiêu đề bảng đúng 7 cột (không còn `Đăng nhập cuối`), mỗi dòng dữ liệu có 7 ô.
  - Mở chi tiết dòng đầu: 7 input/select đều disabled (Tài khoản, Họ tên, Email, Nhóm quyền, Trạng thái, Ghi chú, checkbox); không còn trường `Đăng nhập cuối`.
  - Hàng sửa inline vẫn 6 cột, đủ trường gồm `Mật khẩu mới`; form thêm mới vẫn 6 cột.
  - Không lỗi console, không request thất bại.
- Ảnh chụp (thư mục tạm): `pq4-01-main.png`, `pq4-02-detail.png` tại `C:\Users\HP\AppData\Local\Temp\opencode\`.

## 5. Ghi chú

- Backend `phanquyen.py` và API vẫn trả `last_login_at`; chỉ bỏ hiển thị trên giao diện.
- Không thay đổi dữ liệu thật trong lúc kiểm tra.
