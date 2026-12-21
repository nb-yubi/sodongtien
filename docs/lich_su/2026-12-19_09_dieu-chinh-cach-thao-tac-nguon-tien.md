# Điều chỉnh cách thao tác menu Nguồn tiền theo Tiết kiệm

- **Thời gian:** 2026-12-19 13:47
- **Loại:** Điều chỉnh UI
- **Tệp liên quan:** `templates/quanlydongtien.html`, `static/cashflow.js`, `static/cashflow.css`
- **Trạng thái:** Hoàn tất

## Yêu cầu (nguyên văn)

> cách theo tác Nguồn tiền bạn điều chỉnh cách thao tác của UI tiết kiệm nha

## 1. Nội dung hiện tại (trước khi sửa)

Nguồn tiền hiển thị form ghi nhận cố định ngay trên bảng và thao tác bảng dùng emoji riêng.

```html
<section class="panel cash-entry">
  <div class="panel__head">
    <h2 class="panel__title">Ghi nhận nguồn tiền</h2>
    <div class="quick-actions">
      <button class="chip chip--in" type="button" data-quick="Nạp tiền">Nạp tiền</button>
      <button class="chip chip--out" type="button" data-quick="Rút tiền">Rút tiền</button>
    </div>
  </div>
</section>
```

Thao tác từng dòng trước đây dùng emoji trực tiếp:

```html
<button data-xem>👁</button>
<button data-sua>✎</button>
<button data-xoa>🗑</button>
```

## 2. Nội dung sau khi sửa

Nguồn tiền dùng nút thêm giao dịch và form inline đồng dạng menu Tiết kiệm.

```html
<button class="btn btn--primary" id="toggle-add-btn" type="button">+ Thêm giao dịch</button>
<section class="panel" id="inline-add-panel" hidden>
  <div class="panel__head">
    <h2 class="panel__title" id="add-panel-title">Thêm giao dịch</h2>
    <button class="icon-btn" type="button" id="close-add-btn" aria-label="Đóng biểu mẫu">×</button>
  </div>
</section>
```

Thao tác từng dòng đồng nhất với Tiết kiệm bằng SVG mở chi tiết, sửa và xóa.

```html
<button class="icon-btn" data-xem title="Hiển thị chi tiết">
  <svg><path d="m6 9 6 6 6-6"/></svg>
</button>
<button class="icon-btn" data-sua title="Sửa giao dịch">
  <svg><use href="#i-edit"></use></svg>
</button>
<button class="icon-btn icon-btn--danger" data-xoa title="Xóa giao dịch">
  <svg><use href="#i-trash"></use></svg>
</button>
```

## 3. Thay đổi chi tiết

| Hạng mục | Trước | Sau |
|---|---|---|
| Tạo giao dịch | Form luôn mở + chip Nạp/Rút | Nút `+ Thêm giao dịch`, form inline mở/đóng |
| Mở chi tiết | Hàng chi tiết dạng grid riêng | Hàng chi tiết chỉ đọc mở/đóng đồng bộ mẫu Tiết kiệm |
| Sửa dòng | Nạp dữ liệu vào form ngoài bảng | Hàng sửa inline với `Lưu thay đổi` / `Hủy bỏ` |
| Icon thao tác | Emoji | SVG đồng nhất với menu Tiết kiệm |

## 4. Kiểm chứng

- Compile JavaScript không thể kiểm tra bằng Python; đã rà soát cú pháp các hàm sửa/thêm/xem/xóa.
- Chạy test dữ liệu liên quan.

## 5. Ghi chú / việc còn lại

- Cần tải lại trang sau khi server nạp template và JavaScript mới.
