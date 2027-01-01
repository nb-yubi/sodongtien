# Sửa thông báo chặn thao tác khi đang thêm/sửa: không lặp toast và ghi rõ tài khoản đang sửa

- **Thời gian:** 2026-12-26 21:19
- **Loại:** Sửa lỗi UI
- **Tệp liên quan:** `static/phanquyen.js`, `templates/phanquyen.html`
- **Trạng thái:** Hoàn tất

## Yêu cầu (nguyên văn)

> kiểm tra thông báo lỗi giúp tôi

Kèm ảnh chụp: hàng `Sửa tài khoản` của `pb.ngocbich` đang mở, ô `Mật khẩu mới` đã nhập `••••••`; góc dưới bên phải hiện **2 thông báo đỏ giống hệt nhau**:
`Bạn đang sửa tài khoản. Hãy bấm Lưu thay đổi hoặc Hủy bỏ trước khi thực hiện thao tác khác.`

## 1. Kiểm tra nguyên nhân

- Chuỗi thông báo trên chỉ nằm trong `chanViChuaLuu()` của `static/phanquyen.js`. Hàm này được gọi khi **đang sửa tài khoản chưa lưu** mà người dùng thao tác ở phần khác: nút `Áp dụng`, `Lưu phân quyền`, tick checkbox ma trận, ô tìm kiếm, lọc trạng thái, `Tải lại`, `Xuất CSV`.
- Nút `Lưu thay đổi` (`[data-luu-sua]`) và `Hủy bỏ` không gọi `chanViChuaLuu()`. Khi bấm `Lưu thay đổi`, code kiểm tra mật khẩu mới (≥ 6 ký tự), gọi `PATCH` thông tin rồi `POST reset-password` nếu có nhập mật khẩu; không sinh thông báo chặn này.
- Hai toast giống hệt nhau xuất hiện do người dùng bấm thao tác bị chặn 2 lần trong vòng 3,2 giây; hàm `toast()` cũ mỗi lần đều thêm một thẻ mới nên xếp chồng.
- Thông báo cũ chỉ ghi chung chung "Bạn đang sửa tài khoản", không nêu tài khoản nào.

### Nội dung hiện tại (trước khi sửa)

`static/phanquyen.js`:

```javascript
  function toast(thongDiep, loai) {
    var wrap = $('#pq-toast-wrap');
    if (!wrap) return;
    var el = document.createElement('div');
    el.className = 'pq-toast' + (loai === 'error' ? ' pq-toast--error' : (loai === 'ok' ? ' pq-toast--ok' : ''));
    el.textContent = thongDiep;
    wrap.appendChild(el);
    setTimeout(function () {
      if (el.parentNode) el.parentNode.removeChild(el);
    }, 3200);
  }
```

```javascript
  function chanViChuaLuu() {
    if (dangThemMoi()) {
      toast('Bạn đang thêm tài khoản. Hãy bấm Tạo tài khoản hoặc Hủy bỏ trước khi thực hiện thao tác khác.', 'error');
      return true;
    }
    if (state.dangSuaId) {
      toast('Bạn đang sửa tài khoản. Hãy bấm Lưu thay đổi hoặc Hủy bỏ trước khi thực hiện thao tác khác.', 'error');
      return true;
    }
    return false;
  }
```

`templates/phanquyen.html`: nạp `phanquyen.js?v=202612262112`.

## 2. Nội dung sau khi sửa

`static/phanquyen.js`:

```javascript
  function toast(thongDiep, loai) {
    var wrap = $('#pq-toast-wrap');
    if (!wrap) return;
    /* Không xếp chồng nhiều thông báo giống hệt nhau khi người dùng bấm lặp. */
    for (var i = 0; i < wrap.children.length; i++) {
      if (wrap.children[i].textContent === thongDiep) return;
    }
    var el = document.createElement('div');
    el.className = 'pq-toast' + (loai === 'error' ? ' pq-toast--error' : (loai === 'ok' ? ' pq-toast--ok' : ''));
    el.textContent = thongDiep;
    wrap.appendChild(el);
    setTimeout(function () {
      if (el.parentNode) el.parentNode.removeChild(el);
    }, 3200);
  }
```

```javascript
  function chanViChuaLuu() {
    if (dangThemMoi()) {
      toast('Đang thêm tài khoản mới. Hãy bấm "Tạo tài khoản" hoặc "Hủy bỏ" trước khi thực hiện thao tác khác.', 'error');
      return true;
    }
    if (state.dangSuaId) {
      var uSua = timNguoiDung(state.dangSuaId);
      var ten = uSua ? (uSua.username ? '@' + uSua.username : (uSua.full_name || '')) : '';
      toast('Đang sửa tài khoản' + (ten ? ' ' + ten : '') +
        '. Hãy bấm "Lưu thay đổi" hoặc "Hủy bỏ" trước khi thực hiện thao tác khác.', 'error');
      return true;
    }
    return false;
  }
```

`templates/phanquyen.html`: đổi cache `phanquyen.css` và `phanquyen.js` từ `?v=202612262112` lên `?v=202612262119`. CSS không đổi.

## 3. Thay đổi chi tiết

| Hạng mục | Trước | Sau |
|---|---|---|
| Toast trùng nội dung | Mỗi lần báo đều thêm thẻ mới, có thể xếp chồng 2–3 thẻ giống nhau | Nếu đã có toast cùng nội dung đang hiển thị thì bỏ qua, chỉ hiện 1 thẻ |
| Thông báo khi đang sửa | `Bạn đang sửa tài khoản. Hãy bấm Lưu thay đổi hoặc Hủy bỏ trước khi thực hiện thao tác khác.` | `Đang sửa tài khoản @<username>. Hãy bấm "Lưu thay đổi" hoặc "Hủy bỏ" trước khi thực hiện thao tác khác.` |
| Thông báo khi đang thêm | `Bạn đang thêm tài khoản. Hãy bấm Tạo tài khoản hoặc Hủy bỏ trước khi thực hiện thao tác khác.` | `Đang thêm tài khoản mới. Hãy bấm "Tạo tài khoản" hoặc "Hủy bỏ" trước khi thực hiện thao tác khác.` |
| Cache-busting | `?v=202612262112` | `?v=202612262119` |

## 4. Kiểm chứng

- `node --check static/phanquyen.js`: đạt.
- Trình duyệt headless (`pb.ngocbich`, `/phan-quyen/`, 1440px, giả lập API `PATCH`/`reset-password` thành công để không ghi dữ liệu thật):
  - Đang mở hàng sửa `pb.ngocbich`, bấm `Áp dụng` 2 lần: chỉ còn **1** toast lỗi với nội dung `Đang sửa tài khoản @pb.ngocbich. Hãy bấm "Lưu thay đổi" hoặc "Hủy bỏ" trước khi thực hiện thao tác khác.`
  - Bấm `Lưu thay đổi` khi đã nhập mật khẩu mới: hàng sửa đóng, toast xanh `Đã cập nhật tài khoản và mật khẩu mới.`, không sinh toast chặn; gọi đúng `PATCH` → `POST /reset-password` → `PATCH`.
  - Đang mở form thêm mới, bấm `Áp dụng` 2 lần: chỉ còn **1** toast `Đang thêm tài khoản mới. Hãy bấm "Tạo tài khoản" hoặc "Hủy bỏ" trước khi thực hiện thao tác khác.`
  - Nạp đúng `phanquyen.js?v=202612262119`; không lỗi console, không request thất bại.
- Ảnh chụp (thư mục tạm): `pq5-01-toast.png` tại `C:\Users\HP\AppData\Local\Temp\opencode\`.

## 5. Ghi chú

- Đây không phải lỗi lưu tài khoản: thông báo chỉ xuất hiện khi đang sửa chưa lưu mà thao tác ở chỗ khác (theo quy tắc chặn chuyển thao tác khi chưa lưu). Nếu muốn tiếp tục thì bấm `Lưu thay đổi` hoặc `Hủy bỏ` trước.
- Không thay đổi dữ liệu thật trong lúc kiểm tra.
