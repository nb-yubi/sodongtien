# Menu con Cổ phiếu trong BÁO CÁO

- **Thời gian:** 2026-12-14 13:40
- **Loại:** Điều chỉnh UI
- **Tệp liên quan:** `templates/baocaoloilocophieu.html`
- **Trạng thái:** Hoàn tất

## Yêu cầu (nguyên văn)

> về phần BÁO CÁO/ CỔ PHIẾU tôi chưa thấy menu con này

## 1. Nội dung hiện tại (trước khi sửa)

Khối `Trạng thái vị thế` được hiển thị độc lập trong thanh bên trái:

```html
<nav class="rail__group" id="status-filter" aria-label="Lọc theo trạng thái vị thế">
  <div class="rail__label">Trạng thái vị thế</div>
  <button class="rail__item is-active" type="button" data-status="">
    <span>Tất cả mã</span><span class="rail__count" data-count="all">0</span>
  </button>
  <button class="rail__item" type="button" data-status="open">
    <span>Đang nắm giữ</span><span class="rail__count" data-count="open">0</span>
  </button>
  <button class="rail__item" type="button" data-status="closed">
    <span>Đã chốt lời / lỗ</span><span class="rail__count" data-count="closed">0</span>
  </button>
</nav>
```

## 2. Nội dung sau khi sửa

Khối lọc nằm dưới hai cấp menu `Báo cáo` và `Cổ phiếu`:

```html
<nav class="rail__group" aria-label="Báo cáo">
  <div class="rail__nav" data-rail-nav>
    <button class="rail__parent" type="button" data-rail-parent aria-expanded="true" aria-controls="rail-bao-cao">
      <span class="rail__label">Báo cáo</span>
      <span class="rail__chev" aria-hidden="true"></span>
    </button>
    <div class="rail__children is-open" id="rail-bao-cao" data-rail-children>
      <div class="rail__nav" data-rail-nav>
        <button class="rail__parent rail__parent--sub" type="button" data-rail-parent aria-expanded="true" aria-controls="status-filter">
          <span>Cổ phiếu</span>
          <span class="rail__chev" aria-hidden="true"></span>
        </button>
        <div class="rail__children is-open" id="status-filter" data-rail-children>
          <div class="rail__label">Trạng thái vị thế</div>
          <button class="rail__item is-active" type="button" data-status="">
            <span>Tất cả mã</span><span class="rail__count" data-count="all">0</span>
          </button>
          <button class="rail__item" type="button" data-status="open">
            <span>Đang nắm giữ</span><span class="rail__count" data-count="open">0</span>
          </button>
          <button class="rail__item" type="button" data-status="closed">
            <span>Đã chốt lời / lỗ</span><span class="rail__count" data-count="closed">0</span>
          </button>
        </div>
      </div>
    </div>
  </div>
</nav>
```

## 3. Thay đổi chi tiết

| Hạng mục | Trước | Sau |
|---|---|---|
| Vị trí menu | Khối `Trạng thái vị thế` độc lập | Nằm dưới `Báo cáo > Cổ phiếu` |
| Menu con | Không có cấp `Cổ phiếu` | Có menu con sổ xuống tại chỗ |
| Nút lọc | Tất cả mã, Đang nắm giữ, Đã chốt lời/lỗ | Giữ nguyên đủ 3 nút và số đếm |
| Hành vi lọc | Lọc trạng thái trên bảng | Giữ nguyên lọc trạng thái trên bảng |

## 4. Kiểm chứng

- Template sử dụng đúng ID `status-filter` cho JS lọc dữ liệu.
- Đã nạp `rail-nav.js` để xử lý sổ xuống menu mẹ.
- Kiểm tra cú pháp template/JS sau khi sửa.

## 5. Ghi chú / việc còn lại

- Cần `Ctrl + F5` để nạp template và JS mới.
