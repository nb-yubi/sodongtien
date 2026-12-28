# Thống Kê Tài Sản — thống kê tài sản của 4 kênh đầu tư

- **Thời gian:** 2026-12-28 14:55
- **Loại:** Điều chỉnh UI / logic
- **Tệp liên quan:** `templates/thongketaisan.html`, `static/thongketaisan.js`, `thongketaisan.py`
- **Trạng thái:** Hoàn tất

## Yêu cầu (nguyên văn)

> menu thống kê tài sản điều chỉnh thành thống kê tài sản của 4 mục này

(4 mục = 4 kênh đầu tư: Cổ phiếu, Tiết kiệm, Chứng chỉ quỹ, Tự động sinh lời)

## Nội dung hiện tại (trước khi sửa)

- `static/thongketaisan.js` chỉ đọc giao dịch `category === 'Cổ phiếu'`, tính theo mã/đợt cổ phiếu; API trả toàn bộ giao dịch.
- Template tiêu đề/mô tả chỉ nói về cổ phiếu, bộ lọc chỉ có ô tìm mã cổ phiếu + hành động; bảng chi tiết 12 cột kiểu cổ phiếu.
- 6 KPI: Tổng vốn đầu tư, Giá trị thị trường, Lãi/Lỗ chưa chốt, Lãi/Lỗ đã chốt, Tổng lãi/lỗ, Tiền mặt (chỉ kênh Cổ phiếu).

Trích đoạn trước khi sửa:

```html
<p class="page-sub">Bảng thống kê dạng Power BI lấy nguồn từ Báo cáo lời lỗ cổ phiếu: vốn đầu tư, giá trị thị trường, lời/lỗ, dòng tiền và hiệu suất theo mã.</p>
...
<thead><tr><th>Mã CP</th>...<th>Hiệu suất</th></tr></thead>
```

```js
state.records.forEach(function (r) {
  if (r.category !== 'Cổ phiếu') return;
  ...
});
```

## Nội dung sau khi sửa

- `static/thongketaisan.js` viết lại để tổng hợp cả 4 kênh:
  - **Cổ phiếu / Chứng chỉ quỹ:** giữ cách tách đợt, giá vốn BQ, phí, lãi/lỗ đã chốt; giá trị hiện tại theo bảng giá (`stock_market_prices`), CCQ chưa có giá thì tạm tính theo giá vốn.
  - **Tiết kiệm:** mỗi sổ (`asset`) là một tài sản; tính vốn đang gửi / đã tất toán theo `Gửi mới` – `Rút gốc` và kỳ hạn (`term_months`, `due_date`), lãi theo `actual_interest`; trạng thái `Chưa tất toán` / `Đã tất toán`.
  - **Tự động sinh lời:** mỗi ví là một tài sản; số dư = `Nạp tiền` + `Tái đầu tư` − `Rút tiền`, lãi đã ghi nhận; trạng thái `Đang sinh lời` / `Đã rút`.
- KPI hợp nhất 4 kênh: Tổng vốn đầu tư, Giá trị hiện tại, Lãi/Lỗ chưa chốt, Lãi/Lỗ đã chốt, Tổng lãi/lỗ, Tiền mặt (cộng số dư tiền mặt riêng của 4 kênh).
- Cơ cấu tài sản (donut) theo giá trị hiện tại của tài sản 4 kênh + tiền mặt; Lời/Lỗ theo từng tài sản/đợt; Dòng tiền theo tháng gồm Mua/Gửi mới/Nạp tiền/Tái đầu tư (tiền ra) và Bán/Rút gốc/Rút tiền/Cổ tức/Nhận lãi (tiền vào).
- Tầng tra tìm: thêm bộ lọc **Kênh đầu tư** (`#tkt-cat-filter`), ô tìm theo mã CP / sổ TK / quỹ / ví, trạng thái `Đang nắm giữ` / `Đã chốt / tất toán`.
- Bảng chi tiết 9 cột: Tài sản, Kênh, Trạng thái, Vốn đầu tư, Giá trị hiện tại, Lãi/Lỗ chưa chốt, Lãi/Lỗ đã chốt, Lời/Lỗ ròng, Hiệu suất; footer tổng theo các tài sản đang lọc. Mũi tên đầu dòng vẫn chỉ đọc, xem chi tiết giao dịch.
- `thongketaisan.py`: API `/api/data` lọc giao dịch và số dư tiền mặt theo kênh người dùng được xem (`phanquyen.danh_muc_duoc_xem()`, thêm `Cổ phiếu` nếu có quyền `report-stock-pnl`).
- Tăng cache: `thongketaisan.css?v=202612281455`, `thongketaisan.js?v=202612281455`.

Trích đoạn sau khi sửa:

```html
<p class="page-sub">Bảng thống kê dạng Power BI tổng hợp tài sản của 4 kênh đầu tư: Cổ phiếu, Tiết kiệm, Chứng chỉ quỹ và Tự động sinh lời — vốn đầu tư, giá trị hiện tại, lời/lỗ, dòng tiền và hiệu suất theo từng tài sản.</p>
...
<thead><tr><th>Tài sản</th><th>Kênh</th><th>Trạng thái</th><th class="ta-r">Vốn đầu tư</th><th class="ta-r">Giá trị hiện tại</th><th class="ta-r">Lãi/Lỗ<br>chưa chốt</th><th class="ta-r">Lãi/Lỗ<br>đã chốt</th><th class="ta-r">Lời / Lỗ ròng</th><th class="ta-r">Hiệu suất</th></tr></thead>
```

```js
function gop() {
  ...
  state.records.forEach(function (r) {
    if (KENH_DAU_TU.indexOf(r.category) < 0) return;
    ...
  });
}
```

## Kiểm chứng

- `node --check static/thongketaisan.js` đạt; render Jinja2 đạt; `git diff --check` đạt.
- Trình duyệt headless (session `pb.ngocbich`, 1630×1200): không lỗi console/request.
  - Tất cả 4 kênh hiện có: 15 tài sản/đợt (13 cổ phiếu + 8 sổ tiết kiệm gộp theo đợt/mã; thực tế 15 dòng gồm 7 dòng cổ phiếu + 8 sổ tiết kiệm).
  - KPI: Tổng vốn đầu tư 679.599.913 ₫, Giá trị hiện tại 687.187.623 ₫, Lãi/Lỗ chưa chốt +7.587.710 ₫, Lãi/Lỗ đã chốt +2.202.760 ₫, Tổng lãi/lỗ +9.790.470 ₫, Tiền mặt 0 ₫.
  - Lọc `Tiết kiệm`: 8 sổ, tổng vốn 356.000.000 ₫, giá trị hiện tại 378.833.373 ₫, lãi +22.833.373 ₫.
  - Tìm `TCB`: còn 2 đợt TCB; bấm mũi tên mở chi tiết chỉ đọc hoạt động; Reset bộ lọc hoạt động.
  - Đã khởi động lại `app.py` sau khi sửa `thongketaisan.py`.
