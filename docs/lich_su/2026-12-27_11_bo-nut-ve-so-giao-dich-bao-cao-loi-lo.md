# Bỏ nút "Về sổ giao dịch" ở màn hình Báo cáo lời lỗ cổ phiếu

- **Thời gian:** 2026-12-27 21:12
- **Loại:** Điều chỉnh UI
- **Tệp liên quan:** `templates/baocaoloilocophieu.html`
- **Trạng thái:** Hoàn tất

## Yêu cầu (nguyên văn)

> xóa bỏ chức năng này giúp tôi [Image 1]

Ảnh chụp màn hình **Báo cáo lời lỗ cổ phiếu** (nền tối), gạch đỏ X lên nút `← Về sổ giao dịch` ở góc phải phần đầu trang.

## 1. Nội dung trước khi sửa

### `templates/baocaoloilocophieu.html`

```html
        <div class="page-head__actions">
          <label class="theme-pick" title="Chọn màu giao diện">
            <svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><use href="#i-theme"></use></svg>
            <select class="theme-select" aria-label="Màu giao diện">
              <option value="sang">Sáng</option>
              <option value="toi">Tối</option>
            </select>
          </label>
          <a class="btn btn--ghost" href="{{ url_for('sodautu.trang_chu') }}">
            <svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><use href="#i-back"></use></svg>Về sổ giao dịch
          </a>
        </div>
```

Biểu tượng `i-back` chỉ dùng cho nút này:

```html
  <symbol id="i-back" viewBox="0 0 24 24">
    <path d="M19 12H5"/><path d="m12 19-7-7 7-7"/>
  </symbol>
```

## 2. Nội dung sau khi sửa

### `templates/baocaoloilocophieu.html`

Bỏ nút liên kết `Về sổ giao dịch`, chỉ còn nút chuyển đổi nền Sáng/Tối:

```html
        <div class="page-head__actions">
          <label class="theme-pick" title="Chọn màu giao diện">
            <svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><use href="#i-theme"></use></svg>
            <select class="theme-select" aria-label="Màu giao diện">
              <option value="sang">Sáng</option>
              <option value="toi">Tối</option>
            </select>
          </label>
        </div>
```

Bỏ luôn symbol `i-back` không còn sử dụng trong bộ icon của template.

## 3. Thay đổi chi tiết

| Hạng mục | Trước | Sau |
|---|---|---|
| Nút `← Về sổ giao dịch` ở đầu trang | Có, liên kết về `/sodautu/` | Đã xóa khỏi HTML |
| Symbol `#i-back` | Có trong sprite | Đã xóa (không còn nơi dùng) |
| Nút chuyển đổi nền Sáng/Tối | Có | Giữ nguyên, vẫn nằm góc phải đầu trang |
| Bảng KPI, biểu đồ, bảng giao dịch | Có | Không thay đổi |

## 4. Kiểm chứng

- Trình duyệt headless (Chromium, tài khoản `pb.ngocbich`):
  - Mở `/sodautu/` → menu **Báo cáo → Cổ Phiếu** (iframe nhúng):
    - Không còn chữ `Về sổ giao dịch`; không còn liên kết nào trong `.page-head`; `#i-back` không còn.
    - Vẫn còn nút chuyển đổi nền Sáng/Tối, đủ 6 thẻ KPI, biểu đồ và bảng giao dịch hiển thị bình thường.
  - Mở trực tiếp `/sodautu/bao-cao-loi-lo`: cũng không còn nút `Về sổ giao dịch`, vẫn đủ nội dung.
  - Không lỗi console/request.
- Ảnh chụp: `docs/lich_su/anh/2026-12-27_11_bo-nut-ve-so-giao-dich-bao-cao-loi-lo.png`
