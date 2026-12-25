# Nguồn tiền — bỏ nút "Về sổ giao dịch"

- **Thời gian:** 2026-12-23 21:32
- **Loại:** Điều chỉnh UI
- **Tệp liên quan:** `templates/quanlydongtien.html`
- **Trạng thái:** Hoàn tất

## Yêu cầu (nguyên văn)

> xóa chức năng này [Image 1]

Ảnh kèm theo: màn hình **Nguồn tiền**, nút **Về sổ giao dịch** ở góc phải bị gạch chéo đỏ → bỏ nút này khỏi cụm thao tác đầu trang.

## 1. Nội dung hiện tại (trước khi sửa)

`templates/quanlydongtien.html` — cụm thao tác đầu trang có nút `Về sổ giao dịch`:

```html
        <div class="page-head__actions">
          <label class="theme-pick" title="Chọn màu giao diện">
            <svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><use href="#i-theme"></use></svg>
            <select class="theme-select" aria-label="Màu giao diện">
              <option value="sang">Sáng</option>
              <option value="toi">Tối</option>
            </select>
          </label>
          <button class="btn btn--primary" id="toggle-add-btn" type="button">+ Thêm giao dịch</button>
          <a class="btn btn--ghost" href="{{ url_for('sodautu.trang_chu') }}">
            <svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><use href="#i-back"></use></svg>Về sổ giao dịch
          </a>
        </div>
```

Và biểu tượng SVG chỉ dùng cho nút này:

```html
  <symbol id="i-back" viewBox="0 0 24 24">
    <path d="M19 12H5"/><path d="m12 19-7-7 7-7"/>
  </symbol>
```

## 2. Nội dung sau khi sửa

`templates/quanlydongtien.html` — bỏ nút `Về sổ giao dịch` khỏi cụm thao tác, chỉ còn ô chọn Sáng/Tối và nút `+ Thêm giao dịch`:

```html
        <div class="page-head__actions">
          <label class="theme-pick" title="Chọn màu giao diện">
            <svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><use href="#i-theme"></use></svg>
            <select class="theme-select" aria-label="Màu giao diện">
              <option value="sang">Sáng</option>
              <option value="toi">Tối</option>
            </select>
          </label>
          <button class="btn btn--primary" id="toggle-add-btn" type="button">+ Thêm giao dịch</button>
        </div>
```

Bỏ luôn symbol SVG `i-back` không còn sử dụng trong template.

## 3. Thay đổi chi tiết

| Hạng mục | Trước | Sau |
|---|---|---|
| Nút `Về sổ giao dịch` ở màn hình Nguồn tiền | Có, nằm sau nút `+ Thêm giao dịch` | Đã bỏ |
| Cụm thao tác đầu trang Nguồn tiền | Sáng/Tối, `+ Thêm giao dịch`, `Về sổ giao dịch` | Sáng/Tối, `+ Thêm giao dịch` |
| Symbol SVG `#i-back` trong `quanlydongtien.html` | Có | Đã bỏ (không còn dùng) |

## 4. Kiểm chứng

- Trình duyệt headless (đã đăng nhập), mở màn hình **Nguồn tiền**: không còn nút/link `Về sổ giao dịch`; cụm thao tác chỉ còn ô chọn `Sáng/Tối` và nút `+ Thêm giao dịch`; 0 lỗi console, 0 request thất bại.
- Chức năng Sáng/Tối và `+ Thêm giao dịch` vẫn hoạt động bình thường.

## 5. Ghi chú / việc còn lại

- Chỉ chỉnh template Nguồn tiền; nút `Về sổ giao dịch` ở các màn hình khác (Chi tiêu, Báo cáo lời lỗ) giữ nguyên theo phạm vi ảnh.
- Người dùng tải lại trang Nguồn tiền (Ctrl+F5) để thấy thay đổi.
