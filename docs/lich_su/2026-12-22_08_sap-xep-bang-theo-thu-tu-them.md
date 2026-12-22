# Chi tiêu (tầng thao tác): mặc định sắp dòng thêm trước lên trên cùng

- **Thời gian:** 2026-12-22 11:45
- **Loại:** Điều chỉnh UI
- **Tệp liên quan:** `static/expense.js`, `templates/quanlychitieu.html`, `docs/3.quanlychitieu.md`
- **Trạng thái:** Hoàn tất

## Yêu cầu (nguyên văn)

> tầng thao tác bạn sắp xếp dữ liệu nào vô trước thì sắp xếp trên cùng nhé

Hiểu theo cách diễn đạt trước đó trong dự án (mục 131): **dòng được thêm vào trước nằm trên cùng**, tức sắp theo `created_at` tăng dần.

## 1. Nội dung hiện tại (trước khi sửa)

`static/expense.js`:

```javascript
    sort: 'date-desc',
```

```javascript
    ds.sort(function (a, b) {
      if (state.sort === 'amount-desc') return so(b.amount) - so(a.amount);
      if (state.sort === 'amount-asc') return so(a.amount) - so(b.amount);
      if (state.sort === 'date-asc') return String(a.tx_date).localeCompare(String(b.tx_date));
      return String(b.tx_date).localeCompare(String(a.tx_date));
    });
```

`templates/quanlychitieu.html` — select không có lựa chọn theo thứ tự thêm:

```html
            <select id="sort-select" aria-label="Sắp xếp">
              <option value="date-desc">Ngày mới nhất</option>
              <option value="date-asc">Ngày cũ nhất</option>
              <option value="amount-desc">Số tiền cao → thấp</option>
              <option value="amount-asc">Số tiền thấp → cao</option>
            </select>
```

Version JS: `?v=202612221140`.

## 2. Nội dung sau khi sửa

`static/expense.js`:

```javascript
    sort: 'added-asc',
```

```javascript
    ds.sort(function (a, b) {
      if (state.sort === 'added-asc') {
        var ca = a.created_at || '', cb = b.created_at || '';
        if (ca === cb) return 0;
        if (!ca) return 1;
        if (!cb) return -1;
        return ca.localeCompare(cb);
      }
      if (state.sort === 'amount-desc') return so(b.amount) - so(a.amount);
      if (state.sort === 'amount-asc') return so(a.amount) - so(b.amount);
      if (state.sort === 'date-asc') return String(a.tx_date).localeCompare(String(b.tx_date));
      return String(b.tx_date).localeCompare(String(a.tx_date));
    });
```

`templates/quanlychitieu.html` — thêm lựa chọn mới làm mặc định:

```html
            <select id="sort-select" aria-label="Sắp xếp">
              <option value="added-asc">Thêm trước → trên cùng</option>
              <option value="date-desc">Ngày mới nhất</option>
              <option value="date-asc">Ngày cũ nhất</option>
              <option value="amount-desc">Số tiền cao → thấp</option>
              <option value="amount-asc">Số tiền thấp → cao</option>
            </select>
```

Version JS: `?v=202612221145`.

## 3. Thay đổi chi tiết

| Hạng mục | Trước | Sau |
|---|---|---|
| Sắp xếp mặc định | `date-desc` — ngày mới nhất trước | `added-asc` — dòng thêm trước lên đầu |
| Tiêu chí | `tx_date` giảm dần | `created_at` tăng dần (thiếu `created_at` → cuối) |
| Lựa chọn select | 4 lựa chọn | 5 lựa chọn, `Thêm trước → trên cùng` đứng đầu và được chọn |

Các lựa chọn cũ vẫn dùng được; bộ lọc tháng/danh mục/tìm kiếm/khoảng ngày không đổi.

## 4. Kiểm chứng

- `node --check static/expense.js`: không lỗi cú pháp.
- Trình duyệt headless (đã đăng nhập), 0 lỗi console, 0 request thất bại:
  - `#sort-select.value = 'added-asc'`, nhãn hiển thị `Thêm trước → trên cùng`.
  - Thứ tự 3 dòng trong `#expense-tbody`: `Ăn + Uống Tối` (thêm 13:31, 21/12) → `Rút tiền cho Chi tiêu` (thêm 14:11, 21/12) → `Ăn sáng` (thêm 22/12). Dòng thêm sớm nhất đứng đầu; dòng ngày mới hơn nhưng thêm sau đứng cuối — đúng yêu cầu.
- Ảnh chụp: `docs/lich_su/anh/2026-12-22_08_bang-sap-xep-them-truoc.png`.

## 5. Ghi chú / việc còn lại

- `sort_order` trong schema chỉ là cột của bảng danh mục tham chiếu `expense_reference_data`, không dùng cho giao dịch; thứ tự thêm của giao dịch lấy từ `created_at`.
- API `/api/data` trả bản ghi theo `created_at` giảm dần, nên `added-asc` thực chất đảo thứ tự trả về; JS vẫn sort lại rõ ràng để đảm bảo đúng khi dữ liệu thiếu `created_at`.
- `docs/3.quanlychitieu.md` đã cập nhật danh sách lựa chọn sắp xếp.
