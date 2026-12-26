# Thêm tên đăng nhập và nút đăng xuất dưới tiêu đề thanh điều hướng trái

- **Thời gian:** 2026-12-26 11:15
- **Loại:** Điều chỉnh UI
- **Tệp liên quan:** `templates/sodautu.html`, `templates/quanlydongtien.html`, `templates/quanlychitieu.html`, `templates/baocaoloilocophieu.html`, `templates/bc_banggia.html`, `static/ledger.css`, `app.py`, `templates/khong_co_quyen.html`
- **Trạng thái:** Hoàn tất

## Yêu cầu (nguyên văn)

> [ảnh vùng dưới tiêu đề Quản Lý Dòng Tiền] , bạn thêm tên đăng nhập và chức năng đăng xuất giúp tôi

## 1. Trước khi sửa

Chỉ có tiêu đề thương hiệu trong `.rail__head`, chưa hiển thị tài khoản và chưa có nút đăng xuất trên các trang có thanh điều hướng:

```html
      <span class="rail__mark" aria-hidden="true">SĐ</span>
      <div>
        <div class="rail__name">Quản Lý Dòng Tiền</div>
      </div>
      <button class="rail__close" id="rail-close" type="button" aria-label="Đóng thanh điều hướng">×</button>
    </div>
```

## 2. Sau khi sửa

Thêm khối tài khoản + nút **Đăng xuất** ngay dưới `.rail__head` (áp dụng cho cả 5 trang: Sổ giao dịch, Nguồn tiền, Chi tiêu, Báo cáo lời lỗ CP, Bảng giá):

```html
    </div>

    <div class="rail__user" aria-label="Tài khoản đang đăng nhập">
      <span class="rail__user-name" title="{{ nguoi_dung_ten }}">
        <span class="rail__user-mark" aria-hidden="true">{{ (nguoi_dung_ten or '?')[:1]|upper }}</span>
        <span class="rail__user-text">{{ nguoi_dung_ten }}</span>
      </span>
      <form method="post" action="{{ url_for('logout') }}">
        <input type="hidden" name="csrf_token" value="{{ csrf_token }}">
        <button class="rail__logout" type="submit" title="Đăng xuất khỏi hệ thống">Đăng xuất</button>
      </form>
    </div>
```

CSS bổ sung trong `static/ledger.css`:

```css
/* Tài khoản đang đăng nhập + nút đăng xuất ngay dưới tiêu đề thanh điều hướng */
.rail__user {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  padding: 6px 8px;
  border: 1px solid var(--outline-variant);
  border-radius: var(--r-sm);
  background: var(--surface-low);
  font-size: 12px;
}
/* ... (kèm .rail__user-name, .rail__user-mark, .rail__user-text, .rail__logout) */
```

- `app.py`: context processor bổ sung `csrf_token` cho mọi template (dùng cho form đăng xuất ở thanh điều hướng).
- `templates/khong_co_quyen.html`: đổi `csrf_token() if csrf_token is defined else ''` thành `{{ csrf_token }}`.
- `templates/sodautu.html`: tăng cache `ledger.css?v=202612260120`.

## 3. Kiểm tra

- `py_compile app.py`: đạt.
- Flask test client với `pb.ngocbich`: cả 6 trang (`/sodautu/`, `/sodautu/dong-tien/`, `/sodautu/chi-tieu/`, `/sodautu/bao-cao-loi-lo`, `/sodautu/bang-gia/`, `/phan-quyen/`) đều hiển thị tên tài khoản `pb.ngocbich` và nút `Đăng xuất` có CSRF.
- Gửi form đăng xuất: `302 → /login`; sau đó truy cập `/sodautu/` bị chuyển về `/login`.
