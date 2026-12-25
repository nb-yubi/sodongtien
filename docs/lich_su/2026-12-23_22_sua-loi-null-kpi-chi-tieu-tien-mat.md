# Sửa lỗi Quản lý chi tiêu không tải được dữ liệu (null textContent)

- **Thời gian:** 2026-12-23 20:20
- **Loại:** Sửa lỗi
- **Tệp liên quan:** `static/expense.js`, `templates/quanlychitieu.html`
- **Trạng thái:** Hoàn tất

## Yêu cầu (nguyên văn)

> xử lý vấn đề này giúp tôi

Kèm ảnh màn hình Quản lý chi tiêu hiển thị toast đỏ: "Không tải được dữ liệu. Cannot set properties of null (setting 'textContent')"; các thẻ KPI và bảng để trống.

## 1. Nội dung hiện tại (trước khi sửa)

`static/expense.js` — trong `renderKPI`, danh sách nguồn chi dùng id không còn tồn tại trong template (`#kpi-total-spent`, `#kpi-spent-meta`), trong khi `templates/quanlychitieu.html` chỉ có `id="kpi-cash-spent"` và `id="kpi-cash-spent-meta"`. Khi `renderKPI` tới `$(n.value).textContent = ...`, `$(n.value)` trả về `null` nên phát sinh lỗi và dừng toàn bộ quá trình render:

```javascript
    // 3 thẻ chi tiêu theo nguồn thanh toán + thẻ tổng của 3 nguồn đó.
    var nguonChi = [
      { value: '#kpi-total-spent', meta: '#kpi-spent-meta', ten: 'Ví tiền mặt' },
      { value: '#kpi-bank-spent', meta: '#kpi-bank-spent-meta', ten: 'Tài khoản ngân hàng' },
      { value: '#kpi-card-spent', meta: '#kpi-card-spent-meta', ten: 'Thẻ tín dụng' }
    ];
```

`templates/quanlychitieu.html` — thẻ KPI tiền mặt:

```html
        <article class="kpi">
          <div class="kpi__head">
            <div class="kpi__label">CHI TIÊU TIỀN MẶT</div>
            <span class="kpi__icon" aria-hidden="true"><svg class="icon" viewBox="0 0 24 24"><use href="#i-coins"></use></svg></span>
          </div>
          <div class="kpi__value" id="kpi-cash-spent">0 ₫</div>
          <div class="kpi__meta" id="kpi-cash-spent-meta">Chưa có khoản chi</div>
        </article>
```

## 2. Nội dung sau khi sửa

`static/expense.js` — trỏ đúng id của thẻ KPI tiền mặt trong template:

```javascript
    // 3 thẻ chi tiêu theo nguồn thanh toán + thẻ tổng của 3 nguồn đó.
    var nguonChi = [
      { value: '#kpi-cash-spent', meta: '#kpi-cash-spent-meta', ten: 'Ví tiền mặt' },
      { value: '#kpi-bank-spent', meta: '#kpi-bank-spent-meta', ten: 'Tài khoản ngân hàng' },
      { value: '#kpi-card-spent', meta: '#kpi-card-spent-meta', ten: 'Thẻ tín dụng' }
    ];
```

`templates/quanlychitieu.html` — đổi tham số cache-busting của `expense.js` để trình duyệt nạp bản JS mới:

```html
<script src="{{ url_for('static', filename='expense.js') }}?v=202612232020"></script>
```

## 3. Thay đổi chi tiết

| Hạng mục | Trước | Sau |
|---|---|---|
| Id thẻ KPI tiền mặt trong `expense.js` | `#kpi-total-spent`, `#kpi-spent-meta` | `#kpi-cash-spent`, `#kpi-cash-spent-meta` |
| Query phiên bản `expense.js` trong template | `?v=202612231114` | `?v=202612232020` |

## 4. Kiểm chứng

- Kiểm tra toàn bộ selector `#...` trong `static/expense.js` đối chiếu với `id` trong `templates/quanlychitieu.html`: không còn id KPI nào bị thiếu (chỉ còn `#page-sub` vốn đã được kiểm tra `if (!el) return;` từ trước, không gây lỗi).
- `node --check static/expense.js`: cú pháp hợp lệ.

## 5. Ghi chú / việc còn lại

- Nguyên nhân gốc: khi đổi tên/ id thẻ KPI tiền mặt trong template (các lần điều chỉnh KPI trước đó) nhưng chưa cập nhật selector tương ứng trong `static/expense.js`.
- Người dùng chỉ cần tải lại trang Quản lý chi tiêu để thấy dữ liệu hiển thị bình thường.
