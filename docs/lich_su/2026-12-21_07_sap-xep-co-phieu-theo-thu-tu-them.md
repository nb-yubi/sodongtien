# Sắp xếp mặc định menu Cổ phiếu theo thứ tự dòng được thêm vào

- **Thời gian:** 2026-12-21 09:53
- **Loại:** Điều chỉnh UI / Sắp xếp dữ liệu
- **Tệp liên quan:** `static/ledger.js`, `templates/sodautu.html`, `specs/spec-menu-co-phieu.md`
- **Trạng thái:** Hoàn tất

## Yêu cầu (nguyên văn)

> menu cổ phiếu bạn sort theo thứ tự dòng dữ liệu được thêm vào trước sẽ nằm trên cùng

## 1. Nội dung trước khi sửa

Menu Cổ phiếu dùng chung bộ sắp xếp với các kênh khác: khi vào Cổ phiếu, thứ tự mặc định là **ngày mới nhất trước** (`date-desc`), và chỉ sắp xếp theo `tx_date`, không xét thứ tự dòng được thêm vào.

`templates/sodautu.html`:

```html
<select id="sort-select" aria-label="Sắp xếp">
  <option value="savings-priority">Chưa tất toán, đáo hạn gần nhất</option>
  <option value="date-desc">Mới nhất trước</option>
  <option value="date-asc">Cũ nhất trước</option>
  <option value="amount-desc">Số tiền cao nhất</option>
```

`static/ledger.js`:

```javascript
      if (catMoi === 'Tiết kiệm') {
        state.sort = 'savings-priority';
      } else if (state.sort === 'savings-priority') {
        state.sort = 'date-desc';
      }
```

```javascript
      if (state.sort === 'amount-desc') return so(b.total_amount) - so(a.total_amount);
      if (state.sort === 'amount-asc') return so(a.total_amount) - so(b.total_amount);
      if (state.sort === 'date-asc') return String(a.tx_date).localeCompare(String(b.tx_date));
      return String(b.tx_date).localeCompare(String(a.tx_date));
```

## 2. Nội dung sau khi sửa

- Thêm kiểu sắp xếp `insertion-asc` — **Thứ tự thêm (trước lên trên)**: so sánh `created_at` tăng dần (`a` trước `b`), cùng thời điểm thì so `id`; dòng được thêm vào sớm hơn nằm trên cùng.
- Khi chuyển sang menu Cổ phiếu, mặc định chọn `insertion-asc`. Người dùng vẫn có thể đổi sang các kiểu sắp xếp khác trong hộp chọn.

`templates/sodautu.html`:

```html
<select id="sort-select" aria-label="Sắp xếp">
  <option value="savings-priority">Chưa tất toán, đáo hạn gần nhất</option>
  <option value="insertion-asc">Thứ tự thêm (trước lên trên)</option>
  <option value="date-desc">Mới nhất trước</option>
  <option value="date-asc">Cũ nhất trước</option>
  <option value="amount-desc">Số tiền cao nhất</option>
```

`static/ledger.js`:

```javascript
      if (catMoi === 'Tiết kiệm') {
        state.sort = 'savings-priority';
      } else if (catMoi === 'Cổ phiếu') {
        state.sort = 'insertion-asc';
      } else if (state.sort === 'savings-priority' || state.sort === 'insertion-asc') {
        state.sort = 'date-desc';
      }
```

```javascript
      if (state.sort === 'amount-desc') return so(b.total_amount) - so(a.total_amount);
      if (state.sort === 'amount-asc') return so(a.total_amount) - so(b.total_amount);
      if (state.sort === 'insertion-asc') {
        var taoA = String(a.created_at || '');
        var taoB = String(b.created_at || '');
        if (taoA && taoB && taoA !== taoB) return taoA.localeCompare(taoB);
        return String(a.id || '').localeCompare(String(b.id || ''));
      }
      if (state.sort === 'date-asc') return String(a.tx_date).localeCompare(String(b.tx_date));
```

`templates/sodautu.html` — tăng phiên bản cache:

```html
<script src="{{ url_for('static', filename='ledger.js') }}?v=202612210953"></script>
```

## 3. Kiểm chứng

- `node --check static/ledger.js` — không lỗi.
- Cập nhật `specs/spec-menu-co-phieu.md` mục P1 (sắp xếp mặc định theo thứ tự thêm).
- Khởi động lại `app.py` để nạp template mới.
