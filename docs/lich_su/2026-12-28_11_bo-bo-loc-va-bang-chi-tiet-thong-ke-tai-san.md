# Thống Kê Tài Sản — bỏ khối Bộ lọc và Bảng thống kê chi tiết

- **Thời gian:** 2026-12-28 15:20
- **Loại:** Điều chỉnh UI
- **Tệp liên quan:** `templates/thongketaisan.html`, `static/thongketaisan.js`
- **Trạng thái:** Hoàn tất

## Yêu cầu (nguyên văn)

> bạn bỏ 2 mục này đi [Image 1]

(Ảnh gạch chéo 2 khối: **Bộ lọc** và **Bảng thống kê chi tiết**)

## Nội dung hiện tại (trước khi sửa)

- Sau 6 thẻ KPI và 4 khối phân tích còn 2 khối:
  - `<section class="panel tkt-filter" id="tkt-filter-panel">` — Bộ lọc (kênh đầu tư, tài sản, hành động, trạng thái, khoảng ngày, nút Xóa bộ lọc / Làm mới dữ liệu / Làm mới giá).
  - `<section class="panel" aria-label="Bảng thống kê chi tiết">` — bảng 9 cột `#tkt-table`, tbody `#tkt-tbody`, footer tổng, select sắp xếp `#tkt-sort`.
- `static/thongketaisan.js` có `renderTable`, `renderStatusCounts`, `napHanhDong`, `lamMoiGia`, `ganSuKien` gắn sự kiện cho các phần tử của 2 khối trên.

Trích đoạn trước khi sửa:

```html
<!-- Tầng 2 — Tra tìm: bộ lọc dạng slicer -->
<section class="panel tkt-filter" id="tkt-filter-panel" aria-label="Bộ lọc thống kê">
...
</section>

<!-- Tầng 3 — Thao tác: bảng thống kê chi tiết (chỉ đọc) -->
<section class="panel" aria-label="Bảng thống kê chi tiết">
...
</section>
```

## Nội dung sau khi sửa

- Xóa hoàn toàn 2 khối khỏi `templates/thongketaisan.html`; trang chỉ còn 6 thẻ KPI + lưới 4 khối phân tích (Cơ cấu tài sản, Lời/Lỗ theo từng tài sản, Dòng tiền giao dịch theo tháng, Chỉ số hiệu suất).
- Bỏ `<script>` flatpickr (chỉ dùng cho ô ngày của bộ lọc).
- `static/thongketaisan.js`: bỏ `renderTable`, `renderStatusCounts`, `napHanhDong`, `lamMoiGia` và toàn bộ sự kiện gắn với bộ lọc/bảng; `renderTatCa` chỉ render rail + KPI + 4 khối phân tích; `nap()` chỉ tải dữ liệu và render.
- Tăng cache: `thongketaisan.css?v=202612281520`, `thongketaisan.js?v=202612281520`.

Trích đoạn sau khi sửa:

```html
      </section>

    </main>
```

```js
function renderTatCa() {
  state.all = gop();
  var ds = state.all;
  renderRail(ds);
  renderKPI(ds);
  renderDonut(ds);
  renderBarChart(ds);
  renderFlowChart(ds);
  renderHighlights(ds);
}
```

## Kiểm chứng

- `node --check static/thongketaisan.js` đạt; render Jinja2 đạt.
- Trình duyệt headless (session `pb.ngocbich`, 1630×1000): không lỗi console/request; `hasFilter: false`, `hasTable: false`; 4 khối phân tích còn đủ; KPI giữ nguyên (Tổng vốn đầu tư 679.599.913 ₫, Giá trị hiện tại 687.187.623 ₫, Tổng lãi/lỗ +9.790.470 ₫).
