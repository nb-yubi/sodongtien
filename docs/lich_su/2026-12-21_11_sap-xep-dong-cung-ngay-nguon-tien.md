# Sắp xếp dòng cùng ngày tại Nguồn tiền: dòng thêm sau hiển thị bên trên

- **Thời gian:** 2026-12-21 10:25
- **Loại:** Điều chỉnh UI / Sắp xếp dữ liệu
- **Tệp liên quan:** `cash.py`, `static/cashflow.js`, `templates/quanlydongtien.html`, `templates/sodautu.html`, `specs/spec-menu-nguon-tien.md`
- **Trạng thái:** Hoàn tất

## Yêu cầu (nguyên văn)

> 2 dòng này được thêm vào cùng 1 ngày nhưng dòng rút ra thêm vào trước, dòng Tiền vào vô sau, tôi yêu cầu dòng nào vô trước sẽ hiển thị bên dưới, dòng nào vào sao

## 1. Nội dung trước khi sửa

Hai dòng cùng ngày tại menu Nguồn tiền giữ nguyên thứ tự dữ liệu trả về, dòng thêm trước nằm trên nên dòng `Rút ra` (thêm trước) đang ở trên dòng `Tiền vào` (thêm sau).

`cash.py` — `doc_su_kien()` chưa lấy `created_at` và chưa sắp theo thời điểm thêm:

```python
    cot = "id,tx_date,category,action,asset,total_amount,cash_source,cash_purpose,note,linked_expense_id,linked_cash_flow_id"
    if co_use_cash():
        cot += ",use_cash"
    res = supabase.table(BANG_DAU_TU).select(cot).order("tx_date", desc=True).execute()
```

`static/cashflow.js` — sắp xếp chỉ so sánh `tx_date`:

```javascript
    ds.sort(function (a, b) {
      if (state.sort === 'amount-desc') return so(b.amount) - so(a.amount);
      if (state.sort === 'amount-asc') return so(a.amount) - so(b.amount);
      if (state.sort === 'date-asc') return String(a.tx_date).localeCompare(String(b.tx_date));
      return String(b.tx_date).localeCompare(String(a.tx_date));
    });
```

## 2. Nội dung sau khi sửa

- Backend `doc_su_kien()` lấy thêm `created_at`, trả về trong từng sự kiện và sắp mặc định `tx_date` giảm dần rồi `created_at` giảm dần.
- Frontend khi sắp xếp theo ngày (`Ngày mới nhất` / `Ngày cũ nhất`): nếu hai dòng cùng `tx_date` thì so `created_at` giảm dần — dòng thêm sau nằm trên, dòng thêm trước nằm dưới.

`cash.py`:

```python
    cot = "id,tx_date,category,action,asset,total_amount,cash_source,cash_purpose,note,linked_expense_id,linked_cash_flow_id,created_at"
    if co_use_cash():
        cot += ",use_cash"
    res = (
        supabase.table(BANG_DAU_TU)
        .select(cot)
        .order("tx_date", desc=True)
        .order("created_at", desc=True)
        .execute()
    )
```

```python
                "note": row.get("note") or row.get("cash_purpose"),
                "linked_expense_id": row.get("linked_expense_id"),
                "created_at": row.get("created_at"),
```

`static/cashflow.js`:

```javascript
    ds.sort(function (a, b) {
      if (state.sort === 'amount-desc') return so(b.amount) - so(a.amount);
      if (state.sort === 'amount-asc') return so(a.amount) - so(b.amount);
      /* Cùng ngày: dòng thêm sau hiển thị bên trên (created_at giảm dần). */
      var taoMoi = function (x, y) {
        var taoA = String(x.created_at || '');
        var taoB = String(y.created_at || '');
        if (taoA && taoB && taoA !== taoB) return taoB.localeCompare(taoA);
        return 0;
      };
      if (state.sort === 'date-asc') {
        return String(a.tx_date).localeCompare(String(b.tx_date)) || taoMoi(a, b);
      }
      return String(b.tx_date).localeCompare(String(a.tx_date)) || taoMoi(a, b);
    });
```

`templates/quanlydongtien.html`:

```html
<script src="{{ url_for('static', filename='cashflow.js') }}?v=202612211025"></script>
```

`templates/sodautu.html`:

```html
              data-src="{{ url_for('cash.trang_chu') }}?embed=1&v=202612211025"></iframe>
```

## 3. Kiểm chứng

- `node --check static/cashflow.js`, `py_compile cash.py` — không lỗi.
- `.\\WPy64-3.13.12.0\\python\\python.exe -m unittest discover -s tests` — 25/25 test đạt.
- Cập nhật `specs/spec-menu-nguon-tien.md` mục sắp xếp.
- Khởi động lại `app.py`.
