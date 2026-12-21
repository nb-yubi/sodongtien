# Cập nhật realtime thẻ Tiền mặt Cổ phiếu và bỏ liên kết "Từ Sổ GD"

- **Thời gian:** 2026-12-21 09:11
- **Loại:** Điều chỉnh UI / Sửa dữ liệu
- **Tệp liên quan:** `sodautu.py`, `static/cashflow.js`, `templates/quanlydongtien.html`, `templates/sodautu.html`, `tests/test_rut_tien_co_phieu.py`, `specs/spec-menu-co-phieu.md`
- **Trạng thái:** Hoàn tất

## Yêu cầu (nguyên văn)

> cột tiền mặt bạn phải cập nhật realtime giúp tôi
> bỏ chức năng này giúp tôi (ảnh khoanh nút "Từ Sổ GD" ở cột Thao tác menu Nguồn tiền)

## 1. Nội dung trước khi sửa

### 1.1. Thẻ Tiền mặt chưa giảm sau khi Rút tiền Cổ phiếu

Trong cơ sở dữ liệu chưa có cột `investment_transactions.use_cash` nên `co_use_cash()` trả `False`; toàn bộ vòng tính số dư tiền mặt kênh bị bỏ qua, kể cả phần trừ các dòng Cổ phiếu `Rút tiền`. Vì vậy thẻ `Tiền mặt` vẫn giữ số cũ sau khi lưu Rút tiền.

`sodautu.py`:

```python
    if co_use_cash():
        try:
            res = supabase.table(BANG).select(
                "id,category,action,total_amount,use_cash"
            ).execute()
            for row in res.data or []:
                if loai_tru_ma and str(row.get("id") or "") == str(loai_tru_ma):
                    continue
                kenh = (row.get("category") or "").strip()
                if kenh not in so_du:
                    continue
                act = (row.get("action") or "").strip()
                if kenh == "Cổ phiếu" and act == "Rút tiền":
                    so_du[kenh] = max(
                        0.0,
                        so_du[kenh] - float(row.get("total_amount") or 0),
                    )
                    continue
                if not bool(row.get("use_cash")):
                    continue
                if act in ("Mua", "Gửi mới", "Nạp tiền", "Tái đầu tư"):
                    so_du[kenh] = max(
                        0.0,
                        so_du[kenh] - float(row.get("total_amount") or 0),
                    )
        except Exception:
            pass
```

### 1.2. Liên kết "Từ Sổ GD" ở menu Nguồn tiền

`static/cashflow.js`:

```javascript
  var SO_DAU_TU = window.CASH_SO_DAU_TU || '/sodautu';
...
    if (r.origin === 'investment') {
      html += '<td class="ta-c"><a class="row-link" href="' + SO_DAU_TU + '" title="Mở Sổ giao dịch">' +
        '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><use href="#i-link"></use></svg>Từ Sổ GD</a></td>';
    } else {
```

`templates/quanlydongtien.html`:

```html
<script src="{{ url_for('static', filename='cashflow.js') }}?v=202612191525"></script>
```

## 2. Nội dung sau khi sửa

### 2.1. Thẻ Tiền mặt Cổ phiếu cập nhật ngay sau khi lưu/sửa/xóa

Luôn đọc `investment_transactions` để trừ các dòng Cổ phiếu `Rút tiền` (kể cả khi không có cột `use_cash`); phần trừ theo `use_cash` cho Mua/Gửi mới/Nạp tiền/Tái đầu tư chỉ chạy khi cột `use_cash` tồn tại. Sau mỗi lần lưu/sửa/xóa, `nap()` tải lại `/api/data` và `renderKPI()` vẽ lại thẻ `Tiền mặt`.

`sodautu.py`:

```python
    try:
        cot = "id,category,action,total_amount"
        if co_use_cash():
            cot += ",use_cash"
        res = supabase.table(BANG).select(cot).execute()
        for row in res.data or []:
            if loai_tru_ma and str(row.get("id") or "") == str(loai_tru_ma):
                continue
            kenh = (row.get("category") or "").strip()
            if kenh not in so_du:
                continue
            act = (row.get("action") or "").strip()
            if kenh == "Cổ phiếu" and act == "Rút tiền":
                so_du[kenh] = max(
                    0.0,
                    so_du[kenh] - float(row.get("total_amount") or 0),
                )
                continue
            if not bool(row.get("use_cash")):
                continue
            if act in ("Mua", "Gửi mới", "Nạp tiền", "Tái đầu tư"):
                so_du[kenh] = max(
                    0.0,
                    so_du[kenh] - float(row.get("total_amount") or 0),
                )
    except Exception:
        pass
```

### 2.2. Bỏ nút "Từ Sổ GD" ở menu Nguồn tiền

Dòng đồng bộ từ Sổ đầu tư chỉ hiển thị ở chế độ xem, cột Thao tác để trống; không còn liên kết `Từ Sổ GD`.

`static/cashflow.js`:

```javascript
  var GOC = (window.CASH_GOC || '/sodautu/dong-tien').replace(/\/+$/, '');
  var API = { data: GOC + '/api/data', records: GOC + '/api/records' };
...
    if (r.origin === 'investment') {
      // Dòng đồng bộ từ Sổ đầu tư chỉ xem tại Nguồn tiền, không có thao tác.
      html += '<td class="ta-c"></td>';
    } else {
```

`templates/quanlydongtien.html`:

```html
<script src="{{ url_for('static', filename='cashflow.js') }}?v=202612210911"></script>
```

`templates/sodautu.html` — iframe Nguồn tiền tăng phiên bản:

```html
data-src="{{ url_for('cash.trang_chu') }}?embed=1&v=202612210911"></iframe>
```

## 3. Kiểm chứng

- Thêm test `test_channel_balance_subtracts_stock_withdraw_without_use_cash_column` vào `tests/test_rut_tien_co_phieu.py`.
- `.\\WPy64-3.13.12.0\\python\\python.exe -m unittest discover -s tests` — 21/21 test đạt.
- `py_compile` các tệp Python và `node --check` `ledger.js`, `cashflow.js` — không lỗi.
- Đối chiếu dữ liệu thật: số dư Nguồn tiền rút cho Đầu Tư Cổ Phiếu 30.000 ₫ trừ dòng Cổ phiếu Rút tiền 30.000 ₫ → thẻ Tiền mặt Cổ phiếu hiển thị 0 ₫.
