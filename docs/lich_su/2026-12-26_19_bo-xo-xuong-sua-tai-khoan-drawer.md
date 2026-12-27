# Bỏ xổ xuống chi tiết trong bảng; nhấn chỉnh sửa mở ngăn kéo sửa tài khoản giống menu Chi tiêu

- **Thời gian:** 2026-12-26 21:26
- **Loại:** Điều chỉnh UI
- **Tệp liên quan:** `templates/phanquyen.html`, `static/phanquyen.css`, `static/phanquyen.js`
- **Trạng thái:** Hoàn tất

## Yêu cầu (nguyên văn)

> bỏ chức năng xổ xuống, khi nhấn chỉnh sửa thì hiển thị poup chỉnh sửa như menu chi tiêu

Kèm ảnh chụp:
- Ảnh 1: cột `THAO TÁC` của bảng tài khoản, hai icon mũi tên xổ xuống cạnh icon bút chì bị gạch X đỏ.
- Ảnh 2: màn hình menu Chi tiêu với ngăn kéo bên phải `Sửa giao dịch` (nền mờ, tiêu đề + nút ×, lưới biểu mẫu 2 cột, chân có `Lưu giao dịch` / `Hủy bỏ`).

## 1. Nội dung hiện tại (trước khi sửa)

### `templates/phanquyen.html`

Cột `Thao tác` có nút mũi tên xổ xuống và nút bút chì sửa; không có ngăn kéo sửa:

```html
              <th class="ta-c">Thao tác</th>
...
<td><div class="actions">
  <button class="icon-btn icon-btn--sm pq-expand-btn" type="button" data-mo-chi-tiet="..." title="Hiển thị chi tiết">
    <svg ...><path d="m6 9 6 6 6-6"/></svg>
  </button>
  <button class="icon-btn icon-btn--sm" type="button" data-sua="..." title="Sửa tài khoản">
    <svg class="icon" ...>...</svg>
  </button>
</div></td>
```

Cuối trang chỉ có `#pq-toast-wrap`, không có hộp thoại/ngăn kéo sửa. Cache CSS/JS là `?v=202612262119`.

### `static/phanquyen.css`

Có CSS nút xổ xuống và hàng sửa/chi tiết nội tuyến trong bảng:

```css
.pq-expand-btn { color: var(--primary); }
.icon-btn--sm { width: 24px; height: 24px; font-size: 15px; }
.icon-btn--sm .icon { width: 14px; height: 14px; }

/* --- Sửa / xem chi tiết nội tuyến trong bảng --- */
.edit-row td {
  padding: 0 !important;
  border-bottom: 1px solid var(--outline-variant);
  background: transparent !important;
  text-align: left !important;
}
.edit-card {
  padding: 16px;
  background: var(--surface-low);
  border-left: 3px solid var(--primary);
}
.edit-card__head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 12px;
  font-size: 12px;
  font-weight: 600;
  color: var(--primary);
}
.detail-card { border-left-color: var(--outline); }
```

```css
.pq-users-table tbody tr.pq-user-row.is-editing td { background: rgba(0, 50, 75, 0.04); }
```

Chưa có CSS `.drawer*` trong trang Phân quyền (chỉ menu Chi tiêu có trong `expense.css`).

### `static/phanquyen.js`

State có `moRongId` (dòng chi tiết đang xổ xuống):

```javascript
    nguoiDangChon: null,
    dangSuaId: null,
    moRongId: null,
    dirty: false,
```

Có hàm dựng hàng chi tiết chỉ đọc và hàng sửa nội tuyến:

```javascript
  function chiTietNguoiDungHTML(u) {
    return '<div class="edit-card detail-card">' +
      '<div class="edit-card__head"><span>Chi tiết tài khoản</span>' +
      '<button class="icon-btn icon-btn--sm" type="button" data-huy-chi-tiet title="Đóng">×</button></div>' +
      formNguoiDungHTML(u, 'view', 'view') +
      '</div>';
  }

  function suaNguoiDungHTML(u) {
    return '<div class="edit-card">' +
      '<div class="edit-card__head"><span>Sửa tài khoản</span>' +
      '<button class="icon-btn icon-btn--sm" type="button" data-huy-sua title="Đóng">×</button></div>' +
      formNguoiDungHTML(u, 'edit', 'edit') +
      '<div class="form-actions">' +
      '<button class="btn btn--primary btn--sm" type="button" data-luu-sua>Lưu thay đổi</button>' +
      '<button class="btn btn--ghost btn--sm" type="button" data-huy-sua>Hủy bỏ</button>' +
      '<span class="form-hint" data-hint-sua></span></div>' +
      '</div>';
  }
```

`veDanhSach()` vẽ nút mũi tên, hàng xổ xuống và hàng sửa dưới dòng:

```javascript
      var moRong = String(state.moRongId) === id;
      var dangSua = String(state.dangSuaId) === id;
...
      html += '<td><div class="actions">' +
        '<button class="icon-btn icon-btn--sm pq-expand-btn" type="button" data-mo-chi-tiet="' + esc(id) + '" ' +
        'title="' + (moRong ? 'Thu gọn chi tiết' : 'Hiển thị chi tiết') + '">' +
        '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
        (moRong ? '<path d="m18 15-6-6-6 6"/>' : '<path d="m6 9 6 6 6-6"/>') +
        '</svg></button>' +
        (coSua ? '<button class="icon-btn icon-btn--sm" type="button" data-sua="' + esc(id) + '" title="Sửa tài khoản">' +
          ICON_EDIT + '</button>' : '') +
        '</div></td></tr>';

      if (moRong) {
        html += '<tr class="edit-row detail-row"><td colspan="' + COT_BANG + '">' +
          chiTietNguoiDungHTML(u) + '</td></tr>';
      } else if (dangSua) {
        html += '<tr class="edit-row"><td colspan="' + COT_BANG + '">' +
          suaNguoiDungHTML(u) + '</td></tr>';
      }
```

`moSuaNguoiDung()` và `luuSuaNguoiDung()` thao tác trên `tr.edit-row`:

```javascript
    state.nguoiDangChon = String(id);
    state.moRongId = null;
    state.dangSuaId = state.dangSuaId === String(id) ? null : String(id);
    veDanhSach();
    veChiTiet();
    if (state.dangSuaId) {
      setTimeout(function () {
        var inp = document.querySelector('tr.edit-row [data-form="edit"] [data-f="full_name"]');
        if (inp) inp.focus();
      }, 30);
    }
```

```javascript
    var scope = document.querySelector('tr.edit-row [data-form="edit"]');
    if (!scope) return;
    var hang = scope.closest('tr.edit-row');
    var hint = hang ? hang.querySelector('[data-hint-sua]') : null;
    var nut = hang ? hang.querySelector('[data-luu-sua]') : null;
```

Lưu sửa khi API lỗi còn có nhánh `.catch` báo thành công và đóng hàng sửa (che mất lỗi):

```javascript
    }).catch(function (loi) {
      toast(matKhauMoi ? 'Đã cập nhật tài khoản và mật khẩu mới.' : 'Đã cập nhật tài khoản.', 'ok');
      state.dangSuaId = null;
      return taiDuLieu(true);
    }).catch(function (loi) {
      baoLoi(loi.message || 'Không lưu được tài khoản.');
    })
```

Sự kiện trong `#pq-user-list` xử lý `[data-mo-chi-tiet]`, `[data-huy-chi-tiet]`, `[data-huy-sua]`, `[data-luu-sua]`; Escape luôn đóng panel thêm.

## 2. Nội dung sau khi sửa

### `templates/phanquyen.html`

Cột `Thao tác` chỉ còn nút bút chì sửa (mũi tên xổ xuống và hàng chi tiết đã bỏ). Thêm ngăn kéo bên phải `#pq-edit-drawer` cùng cấu trúc với `#expense-drawer` của menu Chi tiêu (overlay + card + head dính + body + foot):

```html
<!-- Ngăn kéo sửa tài khoản (giống ngăn kéo Sửa giao dịch của menu Chi tiêu) -->
<div class="drawer" id="pq-edit-drawer" hidden>
  <div class="drawer__overlay" data-pq-edit-close></div>
  <div class="drawer__card" role="dialog" aria-modal="true" aria-labelledby="pq-edit-title">
    <div class="drawer__head">
      <h2 class="drawer__title" id="pq-edit-title">Sửa tài khoản</h2>
      <button class="icon-btn" type="button" data-pq-edit-close aria-label="Đóng biểu mẫu">×</button>
    </div>
    <form id="pq-edit-form" class="drawer__body" autocomplete="off" novalidate>
      <input type="hidden" id="pq-edit-id">
      <div id="pq-edit-fields"></div>
      <div class="drawer__foot">
        <button class="btn btn--primary" type="submit" id="pq-edit-save">Lưu thay đổi</button>
        <button class="btn btn--ghost" type="button" data-pq-edit-close>Hủy bỏ</button>
        <span class="form-hint" id="pq-edit-hint" data-hint-sua></span>
      </div>
    </form>
  </div>
</div>
```

Cache CSS/JS tăng từ `?v=202612262119` lên `?v=202612262135`.

### `static/phanquyen.css`

Bỏ `.pq-expand-btn`, toàn bộ `.edit-row`, `.edit-card`, `.edit-card__head`, `.detail-card` và `.pq-users-table ... .is-editing` (hàng xổ xuống/sửa nội tuyến không còn). Thêm CSS ngăn kéo giống `expense.css`, có `[hidden]` để ẩn đúng và lưới 2 cột trong ngăn kéo:

```css
/* --- Ngăn kéo sửa tài khoản (giống ngăn kéo Sửa giao dịch của menu Chi tiêu) --- */
.drawer {
  position: fixed;
  inset: 0;
  z-index: 60;
  display: flex;
  justify-content: flex-end;
}

.drawer[hidden] { display: none !important; }

.drawer__overlay {
  position: absolute;
  inset: 0;
  background: rgba(25, 28, 30, 0.45);
}

.drawer__card {
  position: relative;
  width: min(440px, 100%);
  height: 100%;
  display: flex;
  flex-direction: column;
  background: var(--surface-lowest);
  border-left: 1px solid var(--outline-variant);
  box-shadow: -12px 0 32px rgba(0, 0, 0, 0.18);
  transform: translateX(100%);
  transition: transform var(--t-enter);
  overflow-y: auto;
}

.drawer.is-open .drawer__card { transform: none; }
/* .drawer__head, .drawer__title, .drawer__body, .drawer__foot: giống expense.css */
.drawer__body .form-grid.pq-form-grid {
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 12px;
}
```

Responsive `≤720px`:

```css
  .drawer__body .form-grid.pq-form-grid { grid-template-columns: 1fr; }
  .drawer__card { width: 100%; }
```

### `static/phanquyen.js`

1. Bỏ `state.moRongId`, nhánh `'view'` trong `formNguoiDungHTML()`, hai hàm `chiTietNguoiDungHTML()` / `suaNguoiDungHTML()`. Form sửa dùng lưới ngăn kéo: `Ghi chú` và checkbox `field--full`:

```javascript
    } else {
      html += truongInput(prefix, 'password', 'Mật khẩu mới', '', {
        type: 'password', placeholder: 'Để trống nếu giữ nguyên'
      });
      html += truongInput(prefix, 'note', 'Ghi chú', r.note || '', {
        maxlength: 255, placeholder: 'Ghi chú nội bộ (không bắt buộc)', cls: 'field--full'
      });
      html += truongDoiMatKhau(prefix, !!r.must_change_password, false, 'field--full');
    }
```

2. `veDanhSach()` chỉ vẽ một nút bút chì trong cột `Thao tác`, mỗi tài khoản luôn là một dòng:

```javascript
      html += '<td><div class="actions">' +
        (coSua ? '<button class="icon-btn icon-btn--sm" type="button" data-sua="' + esc(id) + '" title="Sửa tài khoản">' +
          ICON_EDIT + '</button>' : '') +
        '</div></td></tr>';
      return html;
```

3. `moSuaNguoiDung()` mở ngăn kéo sửa; thêm `moSuaDrawer()` / `dongSuaNguoiDung()`:

```javascript
  function moSuaDrawer(u) {
    var drawer = $('#pq-edit-drawer');
    if (!drawer) return;
    $('#pq-edit-id').value = u && u.id != null ? String(u.id) : '';
    $('#pq-edit-fields').innerHTML = formNguoiDungHTML(u, 'edit', 'edit');
    var hint = $('#pq-edit-hint');
    if (hint) {
      hint.textContent = '';
      hint.className = 'form-hint';
    }
    var nut = $('#pq-edit-save');
    if (nut) nut.disabled = false;
    drawer.hidden = false;
    requestAnimationFrame(function () { drawer.classList.add('is-open'); });
    setTimeout(function () {
      var inp = document.querySelector('#pq-edit-fields [data-f="full_name"]');
      if (inp) inp.focus();
    }, 120);
  }

  function dongSuaNguoiDung() {
    var drawer = $('#pq-edit-drawer');
    if (!drawer || drawer.hidden) return;
    drawer.classList.remove('is-open');
    state.dangSuaId = null;
    setTimeout(function () {
      if (drawer.classList.contains('is-open')) return;
      drawer.hidden = true;
      var slot = $('#pq-edit-fields');
      if (slot) slot.innerHTML = '';
      var idEl = $('#pq-edit-id');
      if (idEl) idEl.value = '';
    }, 200);
    veDanhSach();
  }
```

4. `luuSuaNguoiDung()` đọc form trong `#pq-edit-form`, hiển thị lỗi tại `#pq-edit-hint`, đóng ngăn kéo khi lưu xong; sửa nhánh lỗi để API lỗi thì báo lỗi và giữ ngăn kéo thay vì báo thành công:

```javascript
    var scope = document.querySelector('#pq-edit-form [data-form="edit"]');
    if (!scope) return;
    var hint = $('#pq-edit-hint');
    var nut = $('#pq-edit-save');
...
    }).then(function () {
      toast(matKhauMoi ? 'Đã cập nhật tài khoản và mật khẩu mới.' : 'Đã cập nhật tài khoản.', 'ok');
      state.dangSuaId = null;
      dongSuaNguoiDung();
      return taiDuLieu(true);
    }).catch(function (loi) {
      baoLoi(loi.message || 'Không lưu được tài khoản.');
    }).then(function () {
      state.dangLuu = false;
      if (nut) nut.disabled = false;
    });
```

5. Sự kiện: bỏ xử lý `[data-mo-chi-tiet]`, `[data-huy-chi-tiet]`, `[data-huy-sua]`, `[data-luu-sua]`; thêm submit cho `#pq-edit-form`, đóng ngăn kéo khi bấm `[data-pq-edit-close]` (nút ×, overlay, `Hủy bỏ`), Escape ưu tiên đóng ngăn kéo sửa:

```javascript
    $('#pq-edit-form').addEventListener('submit', function (e) {
      e.preventDefault();
      luuSuaNguoiDung();
    });
    $$('[data-pq-edit-close]').forEach(function (nut) {
      nut.addEventListener('click', dongSuaNguoiDung);
    });

    document.addEventListener('keydown', function (e) {
      if (e.key !== 'Escape') return;
      var drawer = $('#pq-edit-drawer');
      if (drawer && !drawer.hidden) {
        dongSuaNguoiDung();
        return;
      }
      dongPanelNguoiDung();
    });
```

## 3. Thay đổi chi tiết

| Hạng mục | Trước | Sau |
|---|---|---|
| Xổ xuống chi tiết | Icon mũi tên mở hàng `Chi tiết tài khoản` chỉ đọc dưới dòng | Bỏ hẳn; cột `Thao tác` chỉ còn bút chì sửa |
| Sửa tài khoản | Hàng sửa inline dưới dòng, form 6 cột | Ngăn kéo bên phải giống `Sửa giao dịch` của menu Chi tiêu: rộng 440px, nền mờ, tiêu đề + ×, lưới 2 cột, `Lưu thay đổi`/`Hủy bỏ` ở chân |
| Đóng ngăn kéo | — | `Hủy bỏ`, nút ×, bấm nền mờ hoặc Escape; xóa nội dung form sau khi đóng |
| Form sửa | `Tài khoản` khóa; `Họ tên`, `Email`, `Nhóm quyền`, `Trạng thái`, `Mật khẩu mới`, `Ghi chú`, checkbox | Giữ nguyên đủ trường, bố cục 2 cột: hàng 1 Tài khoản/Họ tên, hàng 2 Email/Nhóm quyền, hàng 3 Trạng thái/Mật khẩu mới, `Ghi chú` và checkbox chiếm hết dòng |
| Chặn thao tác chưa lưu | Kiểm tra `state.dangSuaId` khi mở hàng sửa | Vẫn theo `state.dangSuaId` khi ngăn kéo mở; báo rõ `@username` |
| Lỗi API khi lưu sửa | Bị `.catch` đầu báo nhầm thành công và đóng form | Hiện lỗi `#pq-edit-hint` + toast, giữ ngăn kéo để sửa lại |
| Responsive | Hàng sửa 6 cột → 3 cột → 1 cột | 1440px ngăn kéo 440px lưới 2 cột; ≤720px ngăn kéo rộng 100%, lưới 1 cột |
| Cache-busting | `?v=202612262119` | `?v=202612262135` |

## 4. Kiểm chứng

- `node --check static/phanquyen.js`: đạt; `py_compile phanquyen.py`: đạt; backend không sửa.
- Trình duyệt headless (`pb.ngocbich`, `/phan-quyen/`, viewport 1440/640):
  - Nạp `phanquyen.css?v=202612262135` và `phanquyen.js?v=202612262135`.
  - Trang ban đầu: 3 nút bút chì, 3 dòng tài khoản, **0** nút xổ xuống, **0** hàng chi tiết/sửa inline; `#pq-edit-drawer` ẩn (`display: none`).
  - Nhấn bút chì: ngăn kéo mở từ bên phải (rộng 440px, cao đủ màn hình, `role="dialog"`, `aria-modal="true"`), tiêu đề `Sửa tài khoản`, lưới 2 cột; `Tài khoản` chứa `pb.ngocbich` và bị khóa, các trường còn lại đúng dữ liệu, `Mật khẩu mới` là `type=password`; footer có `Lưu thay đổi`/`Hủy bỏ`; không còn `tr.edit-row`/`tr.detail-row`.
  - Nhập mật khẩu `123` bấm lưu: hint `Mật khẩu mới phải có ít nhất 6 ký tự.`, ngăn kéo vẫn mở, không gọi API.
  - Giả lập API thành công (không ghi dữ liệu thật): nhập `123456`, bỏ tick checkbox → gọi `PATCH /api/users/pb.ngocbich` → `POST /api/users/pb.ngocbich/reset-password` → `PATCH` lại `must_change_password: false`; toast `Đã cập nhật tài khoản và mật khẩu mới.`; ngăn kéo đóng, form được xóa.
  - Bấm `Hủy bỏ`, bấm nền mờ, bấm Escape: ngăn kéo đóng, không gọi API.
  - Khi ngăn kéo đang mở, thao tác `Áp dụng` bị chặn bằng 1 toast `Đang sửa tài khoản @pb.ngocbich. Hãy bấm "Lưu thay đổi" hoặc "Hủy bỏ"...`.
  - Form thêm tài khoản vẫn mở dạng panel, 6 cột, đủ trường gồm `Mật khẩu ban đầu`.
  - Viewport 640px: ngăn kéo rộng 640px sát phải, lưới 1 cột, không tràn ngang.
  - Không lỗi console, không request thất bại.
- Ảnh chụp kiểm tra (thư mục tạm `C:\Users\HP\AppData\Local\Temp\opencode\`): `pq6-01-main.png`, `pq6-02-drawer.png`, `pq6-03-error.png`, `pq6-04-mobile.png`.

## 5. Ghi chú

- Không thay đổi API backend; các lần lưu trong kiểm tra đều được giả lập trong trình duyệt nên không thay đổi dữ liệu thật.
- Trang Phân quyền không tải `expense.css` nên CSS `.drawer*` được chép tương ứng vào `phanquyen.css`.
- Phần chọn dòng trong bảng để cấu hình ma trận quyền bên dưới giữ nguyên; chỉ bỏ hàng xổ xuống chi tiết và chuyển sửa tài khoản sang ngăn kéo.
