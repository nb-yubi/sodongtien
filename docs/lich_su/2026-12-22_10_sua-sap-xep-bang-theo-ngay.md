# Chi tiêu (tầng thao tác): sửa sắp xếp theo ngày, cùng ngày giữ dòng thêm trước

- **Thời gian:** 2026-12-22 11:58
- **Loại:** Sửa lỗi / Điều chỉnh UI
- **Tệp liên quan:** `static/expense.js`, `templates/quanlychitieu.html`, `docs/3.quanlychitieu.md`
- **Trạng thái:** Hoàn tất

## Yêu cầu (nguyên văn)

> nội dung này chưa sắp xếp theo ngày
>
> [Image 1: bảng hiện 21/12, 21/12, 22/12 — select đang là "Thêm trước → trên cùng"]

## 1. Nội dung hiện tại (trước khi sửa)

Sau mục 148, mặc định là `added-asc` — sắp thuần theo `created_at`, nên dòng 22/12 (thêm sau) bị đẩy xuống cuối dù ngày mới hơn:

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
      ...
      return String(b.tx_date).localeCompare(String(a.tx_date));
    });
```

Select: `<option value="added-asc">Thêm trước → trên cùng</option>` đứng đầu. Version JS `?v=202612221150`.

## 2. Nội dung sau khi sửa

`static/expense.js`:

```javascript
    sort: 'date-desc',
```

```javascript
    ds.sort(function (a, b) {
      if (state.sort === 'amount-desc') return so(b.amount) - so(a.amount);
      if (state.sort === 'amount-asc') return so(a.amount) - so(b.amount);
      if (state.sort === 'date-asc') return String(a.tx_date).localeCompare(String(b.tx_date));
      // Ngày mới nhất trước; cùng ngày thì dòng thêm trước lên trên.
      var c = String(b.tx_date).localeCompare(String(a.tx_date));
      if (c !== 0) return c;
      var ca = a.created_at || '', cb = b.created_at || '';
      if (ca === cb) return 0;
      if (!ca) return 1;
      if (!cb) return -1;
      return ca.localeCompare(cb);
    });
```

`templates/quanlychitieu.html` — bỏ lựa chọn `added-asc`; `Ngày mới nhất` đứng đầu và là mặc định. Version JS `?v=202612221155`.

## 3. Thay đổi chi tiết

| Hạng mục | Trước | Sau |
|---|---|---|
| Tiêu chí chính | `created_at` tăng dần (thứ tự thêm) | `tx_date` giảm dần (ngày mới trước) |
| Tiêu chí phụ | không có | cùng ngày → `created_at` tăng dần (dòng thêm trước lên trên) |
| Select mặc định | `Thêm trước → trên cùng` | `Ngày mới nhất` |
| Số lựa chọn | 5 | 4 |

Ý định mục 148 (dòng thêm trước nằm trên cùng) vẫn được giữ **trong phạm vi cùng một ngày**; khác ngày thì ưu tiên ngày mới hơn.

## 4. Kiểm chứng

- `node --check static/expense.js`: không lỗi cú pháp.
- Trình duyệt headless, 0 lỗi console, 0 request thất bại:
  - `#sort-select.value = 'date-desc'`, nhãn `Ngày mới nhất`.
  - Thứ tự dòng: `2026/12/22 — Ăn sáng` → `2026/12/21 — Ăn + Uống Tối` (thêm 13:31) → `2026/12/21 — Nạp tiền` (thêm 14:11). Ngày mới lên đầu; trong ngày 21/12 dòng thêm trước vẫn trên cùng.
- Ảnh chụp: `docs/lich_su/anh/2026-12-22_10_bang-sap-xep-theo-ngay.png`.

## 5. Ghi chú / việc còn lại

- `docs/3.quanlychitieu.md` đã cập nhật mô tả lựa chọn `date-desc` kèm luật cùng ngày.
- Nếu muốn sắp ngày tăng dần (cũ trước), chọn `Ngày cũ nhất` trong select; lựa chọn này sắp theo `tx_date` thuần, không áp dụng tie-break `created_at`.
