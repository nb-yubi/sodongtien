# Hiển thị rõ trạng thái vị thế dưới Cổ phiếu

- **Thời gian:** 2026-12-14 13:48
- **Loại:** Điều chỉnh UI
- **Tệp liên quan:** `templates/sodautu.html`, `templates/quanlychitieu.html`
- **Trạng thái:** Hoàn tất

## Yêu cầu (nguyên văn)

> menu vẫn như cũ, không gì thay đổi

## 1. Nội dung hiện tại (trước khi sửa)

Nhánh `Cổ phiếu` trong menu `BÁO CÁO` vẫn có các mục:

```html
<div class="rail__children is-open" id="rail-con-co-phieu" data-rail-children>
  <a class="rail__item" href="{{ url_for('sodautu.bao_cao_loi_lo') }}"><span>Báo cáo lời lỗ CP</span></a>
  <a class="rail__item" href="{{ url_for('sodautu.bao_cao_loi_lo') }}"><span>Tất cả các vị thế</span></a>
  <a class="rail__item" href="{{ url_for('sodautu.bao_cao_loi_lo', status='open') }}"><span>Đang nắm giữ</span></a>
  <a class="rail__item" href="{{ url_for('sodautu.bao_cao_loi_lo', status='closed') }}"><span>Đã chốt lời / lỗ</span></a>
</div>
```

## 2. Nội dung sau khi sửa

Nhánh `Cổ phiếu` hiển thị nhãn con `Trạng thái vị thế` và ba lựa chọn lọc:

```html
<div class="rail__children is-open" id="rail-con-co-phieu" data-rail-children>
  <div class="rail__label">Trạng thái vị thế</div>
  <a class="rail__item" href="{{ url_for('sodautu.bao_cao_loi_lo') }}"><span>Tất cả mã</span></a>
  <a class="rail__item" href="{{ url_for('sodautu.bao_cao_loi_lo', status='open') }}"><span>Đang nắm giữ</span></a>
  <a class="rail__item" href="{{ url_for('sodautu.bao_cao_loi_lo', status='closed') }}"><span>Đã chốt lời / lỗ</span></a>
</div>
```

## 3. Thay đổi chi tiết

| Hạng mục | Trước | Sau |
|---|---|---|
| Nhánh Cổ phiếu | Có mục "Báo cáo lời lỗ CP" và "Tất cả các vị thế" | Hiển thị nhóm "Trạng thái vị thế" |
| Mục lọc | 4 mục hỗn hợp | 3 mục rõ ràng: Tất cả mã, Đang nắm giữ, Đã chốt lời/lỗ |
| Menu Dòng tiền | Giữ nguyên | Giữ nguyên |

## 4. Kiểm chứng

- Hai template Sổ giao dịch và Chi tiêu đã dùng cùng cấu trúc Cổ phiếu.
- Ba liên kết điều hướng giữ URL lọc `open` và `closed`.
- Kiểm tra cú pháp/diff template trước khởi động lại máy chủ.
