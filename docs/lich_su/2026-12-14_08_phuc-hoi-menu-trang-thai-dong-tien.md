# Phục hồi menu Trạng thái vị thế và Loại dòng tiền

- **Thời gian:** 2026-12-14 13:34
- **Loại:** Điều chỉnh UI
- **Tệp liên quan:** `templates/baocaoloilocophieu.html`, `templates/quanlydongtien.html`
- **Trạng thái:** Hoàn tất

## Yêu cầu (nguyên văn)

> lịch sửa này đã xóa các menu này của tôi, phiền bạn phục hồi lại

## 1. Nội dung hiện tại (trước khi sửa)

`templates/baocaoloilocophieu.html` sử dụng cấu trúc menu mẹ/con đã thay thế khối
Trạng thái vị thế:

```html
<nav class="rail__group" aria-label="Báo cáo">
  <!-- Cổ phiếu / Dòng tiền và các mục con -->
</nav>
```

`templates/quanlydongtien.html` sử dụng cấu trúc menu mẹ/con đã thay thế khối
Loại dòng tiền:

```html
<nav class="rail__group" aria-label="Báo cáo">
  <!-- Cổ phiếu / Dòng tiền và các mục con -->
</nav>
```

## 2. Nội dung sau khi sửa

`templates/baocaoloilocophieu.html`:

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

`templates/quanlydongtien.html`:

```html
<nav class="rail__group" id="rail-flow-filters" aria-label="Lọc loại dòng tiền">
  <div class="rail__label">Loại dòng tiền</div>
  <button class="rail__item is-active" type="button" data-flow-filter="all">
    <span>Tất cả dòng tiền</span><span class="rail__count" data-count="all">0</span>
  </button>
  <button class="rail__item" type="button" data-flow-filter="inflow">
    <span>Tiền vào quỹ</span><span class="rail__count" data-count="inflow">0</span>
  </button>
  <button class="rail__item" type="button" data-flow-filter="reinvest">
    <span>Tái đầu tư</span><span class="rail__count" data-count="reinvest">0</span>
  </button>
  <button class="rail__item" type="button" data-flow-filter="withdraw">
    <span>Rút ra ngoài</span><span class="rail__count" data-count="withdraw">0</span>
  </button>
</nav>
```

## 3. Thay đổi chi tiết

| Hạng mục | Trước | Sau |
|---|---|---|
| Trang Báo cáo lời lỗ cổ phiếu | Không còn khối đứng riêng "Trạng thái vị thế" | Khôi phục đủ 3 nút lọc trạng thái |
| Trang Quản lý dòng tiền | Không còn khối đứng riêng "Loại dòng tiền" | Khôi phục đủ 4 nút lọc loại dòng tiền |
| Bộ đếm | Dữ liệu đếm còn chạy trong JS | Tiếp tục hiển thị đếm trên từng nút |

## 4. Kiểm chứng

- Nút lọc trên trang Cổ phiếu dùng đúng ID `status-filter`.
- Nút lọc trên trang Dòng tiền dùng đúng ID `rail-flow-filters`.
- Số đếm tiếp tục cập nhật qua `pnl-report.js` và `cashflow.js`.

## 5. Ghi chú / việc còn lại

- Cần `Ctrl + F5` để nạp template mới.
