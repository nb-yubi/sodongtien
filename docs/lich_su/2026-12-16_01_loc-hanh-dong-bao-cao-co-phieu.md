# Thêm bộ lọc hành động cho báo cáo cổ phiếu

- **Thời gian:** 2026-12-16 10:47
- **Loại:** Điều chỉnh UI
- **Tệp liên quan:** `templates/baocaoloilocophieu.html`, `static/pnl-report.js`, `static/ledger.css`
- **Trạng thái:** Hoàn tất

## Yêu cầu (nguyên văn)

> menu báo cáo/cổ phiếu , chức năng tra tìm thêm điều kiện tra tìm là "Mọi hành động" làm giống menu kênh đầu tư/cổ phiếu

## 1. Nội dung hiện tại (trước khi sửa)

HTML bộ lọc trong báo cáo cổ phiếu:

```html
          <div class="filters">
            <select id="report-sort" aria-label="Sắp xếp báo cáo">
              <option value="pnl-desc">Lời cao nhất trước</option>
              <option value="pnl-asc">Lỗ / Thấp nhất trước</option>
              <option value="cost-desc">Vốn đầu tư lớn nhất</option>
              <option value="ticker-asc">Theo mã A–Z</option>
            </select>
            <div class="date-range">
              <label for="rep-date-from">Từ</label>
              <input type="text" id="rep-date-from" placeholder="YYYY/MM/DD" autocomplete="off" size="10">
              <label for="rep-date-to">Đến</label>
              <input type="text" id="rep-date-to" placeholder="YYYY/MM/DD" autocomplete="off" size="10">
              <button class="icon-btn icon-btn--sm" type="button" id="rep-date-clear" title="Xóa khoảng ngày">×</button>
            </div>
```

CSS dùng chung trong `static/ledger.css`:

```css
.filters { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }

.filters select,
.date-range input {
  height: 34px;
  padding: 0 8px;
  font-family: var(--font-body);
  font-size: 12px;
  color: var(--on-surface);
  background: var(--surface-lowest);
  border: 1px solid var(--outline-variant);
  border-radius: var(--r-sm);
  transition: border-color var(--t-fast), box-shadow var(--t-fast);
}
```

## 2. Nội dung sau khi sửa

HTML bộ lọc báo cáo cổ phiếu:

```html
          <div class="filters">
            <select id="report-action-filter" aria-label="Lọc theo hành động">
              <option value="">Mọi hành động</option>
            </select>
            <select id="report-sort" aria-label="Sắp xếp báo cáo">
              <option value="pnl-desc">Lời cao nhất trước</option>
              <option value="pnl-asc">Lỗ / Thấp nhất trước</option>
              <option value="cost-desc">Vốn đầu tư lớn nhất</option>
              <option value="ticker-asc">Theo mã A–Z</option>
            </select>
            <div class="date-range">
              <label for="rep-date-from">Từ</label>
              <input type="text" id="rep-date-from" placeholder="YYYY/MM/DD" autocomplete="off" size="10">
              <label for="rep-date-to">Đến</label>
              <input type="text" id="rep-date-to" placeholder="YYYY/MM/DD" autocomplete="off" size="10">
              <button class="icon-btn icon-btn--sm" type="button" id="rep-date-clear" title="Xóa khoảng ngày">×</button>
            </div>
```

CSS sau sửa không đổi; bộ lọc mới dùng cùng quy tắc `.filters select` ở trên.

Đã thêm điều kiện lọc hành động trong `gop()` và sự kiện `change` cập nhật báo cáo; danh sách lựa chọn được tạo từ các hành động có trong giao dịch kênh Cổ phiếu.

## 3. Thay đổi chi tiết

| Hạng mục | Trước | Sau |
|---|---|---|
| Lọc theo hành động | Chưa có | Có `Mọi hành động` và từng hành động phát sinh ở kênh Cổ phiếu |
| Phạm vi lọc | Ngày, trạng thái, mã và sắp xếp | Kết hợp thêm hành động; các KPI, biểu đồ và bảng được cập nhật theo dữ liệu lọc |

## 4. Kiểm chứng

- `node --check static\pnl-report.js`: đạt.
- `git diff --check`: đạt.

## 5. Ghi chú / việc còn lại

- Không thay đổi CSS; áp dụng giao diện bộ lọc có sẵn.
