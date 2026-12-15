# Giữ menu Báo cáo cố định

- **Thời gian:** 2026-12-15 14:22
- **Loại:** Điều chỉnh UI
- **Tệp liên quan:** `templates/sodautu.html`, `templates/quanlychitieu.html`, `templates/baocaoloilocophieu.html`, `templates/quanlydongtien.html`
- **Trạng thái:** Hoàn tất

## Yêu cầu (nguyên văn)

> menu BÁO CÁO , khi tôi chọn các menu con thì không thay đổi thanh menu , cứ giữ y như cũ

## 1. Nội dung hiện tại (trước khi sửa)

Trong `sodautu.html` và `quanlychitieu.html`, mục con `Dòng tiền` vẫn là menu mẹ lồng thêm bốn lựa chọn:

```html
<button class="rail__parent rail__parent--sub" type="button" ...>
  <span>Dòng tiền</span>
</button>
<div class="rail__children is-open" ...>
  <a class="rail__item" ...><span>Tất cả dòng tiền</span></a>
  <a class="rail__item" ...><span>Tiền vào quỹ</span></a>
  <a class="rail__item" ...><span>Tái đầu tư</span></a>
  <a class="rail__item" ...><span>Rút ra ngoài</span></a>
</div>
```

Trong `baocaoloilocophieu.html`, menu `Báo cáo` chỉ còn riêng mục `Cổ phiếu`.

Trong `quanlydongtien.html`, chưa có nhóm menu `Báo cáo > Cổ phiếu / Dòng tiền`.

## 2. Nội dung sau khi sửa

Toàn bộ trang dùng cùng cấu trúc menu con:

```html
<nav class="rail__group" aria-label="Báo cáo">
  <div class="rail__nav" data-rail-nav>
    <button class="rail__parent" type="button" data-rail-parent aria-expanded="true" aria-controls="rail-bao-cao">
      <span class="rail__label">Báo cáo</span>
      <span class="rail__chev" aria-hidden="true"></span>
    </button>
    <div class="rail__children is-open" id="rail-bao-cao" data-rail-children>
      <a class="rail__item" href="{{ url_for('sodautu.bao_cao_loi_lo') }}"><span>Cổ phiếu</span></a>
      <a class="rail__item" href="{{ url_for('cash.trang_chu') }}"><span>Dòng tiền</span></a>
    </div>
  </div>
</nav>
```

Trang đang mở đánh dấu đúng mục con bằng `is-active` và `aria-current="page"`.

## 3. Thay đổi chi tiết

| Hạng mục | Trước | Sau |
|---|---|---|
| Menu mẹ `Báo cáo` | Khác cấu trúc giữa các trang | Luôn có và luôn mở |
| Menu con | Cổ phiếu/Dòng tiền không đồng nhất | Luôn có hai mục: Cổ phiếu, Dòng tiền |
| Mục con Dòng tiền | Có thêm bốn menu lọc | Chỉ là một mục truy cập trang Dòng tiền |
| Trạng thái mục đang mở | Chỉ một số trang có đánh dấu | Trang tương ứng đánh dấu `is-active` |

## 4. Kiểm chứng

- Kiểm tra tất cả template có chứa nhóm `Báo cáo`.
- Kiểm tra không còn cấu trúc menu con `Dòng tiền` lồng bốn lựa chọn trên ba trang Sổ đầu tư/Chi tiêu/Báo cáo.
- Kiểm tra trang Dòng tiền đã có menu `Báo cáo` với hai mục con.

## 5. Ghi chú / việc còn lại

Việc chuyển trang vẫn đổi nội dung chính theo route tương ứng; cấu trúc thanh điều hướng `BÁO CÁO` được giữ giống nhau.
