# Bỏ menu Trạng thái vị thế

- **Thời gian:** 2026-12-15 14:17
- **Loại:** Điều chỉnh UI
- **Tệp liên quan:** `templates/sodautu.html`, `templates/quanlychitieu.html`, `templates/baocaoloilocophieu.html`, `static/pnl-report.js`
- **Trạng thái:** Hoàn tất

## Yêu cầu (nguyên văn)

> bỏ menu TRẠNG THÁI VỊ THẾ giúp tôi

## 1. Nội dung hiện tại (trước khi sửa)

Trong `sodautu.html` và `quanlychitieu.html`:

```html
<div class="rail__nav" data-rail-nav>
  <button class="rail__parent rail__parent--sub" type="button" data-rail-parent aria-expanded="true" aria-controls="rail-con-co-phieu">
    <span>Cổ phiếu</span>
    <span class="rail__chev" aria-hidden="true"></span>
  </button>
  <div class="rail__children is-open" id="rail-con-co-phieu" data-rail-children>
    <div class="rail__label">Trạng thái vị thế</div>
    <a class="rail__item" href="{{ url_for('sodautu.bao_cao_loi_lo') }}"><span>Tất cả mã</span></a>
    <a class="rail__item" href="{{ url_for('sodautu.bao_cao_loi_lo', status='open') }}"><span>Đang nắm giữ</span></a>
    <a class="rail__item" href="{{ url_for('sodautu.bao_cao_loi_lo', status='closed') }}"><span>Đã chốt lời / lỗ</span></a>
  </div>
</div>
```

Trong `baocaoloilocophieu.html`:

```html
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
```

## 2. Nội dung sau khi sửa

```html
<a class="rail__item" href="{{ url_for('sodautu.bao_cao_loi_lo') }}"><span>Cổ phiếu</span></a>
```

Trên màn hình Báo cáo lời lỗ cổ phiếu, mục Cổ phiếu được đánh dấu đang hoạt động:

```html
<a class="rail__item is-active" href="{{ url_for('sodautu.bao_cao_loi_lo') }}" aria-current="page"><span>Cổ phiếu</span></a>
```

Trong `static/pnl-report.js`, phần gắn sự kiện lọc trạng thái được bảo vệ để không truy cập phần tử menu đã bị bỏ:

```javascript
var statusFilter = $('#status-filter');
if (statusFilter) {
  // Gắn sự kiện lọc chỉ khi menu trạng thái vẫn tồn tại.
}
```

## 3. Thay đổi chi tiết

| Hạng mục | Trước | Sau |
|---|---|---|
| Nhãn `Trạng thái vị thế` | Hiển thị trong menu con Cổ phiếu | Đã bỏ |
| `Tất cả mã`, `Đang nắm giữ`, `Đã chốt lời / lỗ` | Hiển thị dưới Cổ phiếu | Đã bỏ khỏi thanh điều hướng |
| Truy cập báo cáo Cổ phiếu | Qua ba lựa chọn trạng thái | Một mục `Cổ phiếu` truy cập trực tiếp |
| Xử lý JavaScript `status-filter` | Gắn trực tiếp vào phần tử menu | Bỏ qua an toàn khi phần tử menu không tồn tại |

## 4. Kiểm chứng

- Đã tìm lại chuỗi `Trạng thái vị thế` trong ba template liên quan.
- Cả hai template nằm ngoài màn hình báo cáo đều giữ một mục `Cổ phiếu` truy cập trực tiếp.
- Đã bổ sung guard trong `pnl-report.js` để trang báo cáo không lỗi khi `status-filter` không còn tồn tại.

## 5. Ghi chú / việc còn lại

Không thay đổi route, dữ liệu báo cáo hoặc logic lọc phía máy chủ.
