# Chi tiêu: gộp số tiền và tỷ lệ trên một dòng, bỏ dòng "Tiền rút từ đầu tư" ở Nguồn tiền chi trả

- **Thời gian:** 2026-12-21 10:59
- **Loại:** Điều chỉnh UI
- **Tệp liên quan:** `static/expense.css`, `static/expense.js`, `templates/quanlychitieu.html`, `templates/sodautu.html`
- **Trạng thái:** Hoàn tất

## Yêu cầu (nguyên văn)

> 1.số tiền và tỷ lệ chiếm bao nhiêu bạn điều chỉnh để trên một dòng
> 2.tiền rút từ đầu tư xóa bỏ dòng này

(Ảnh: hai bảng Cơ cấu chi tiêu theo danh mục và Nguồn tiền chi trả; cột phải đang hiển thị `0 ₫` và `0,0%` trên hai dòng, dòng `Tiền rút từ đầu tư` bị gạch đỏ.)

## 1. Nội dung trước khi sửa

`static/expense.css` — tỷ lệ nằm dưới số tiền do `display: block`:

```css
.breakdown__val small {
  display: block;
  font-family: var(--font-body);
  font-size: 10px;
  color: var(--on-surface-variant);
}
```

`static/expense.js` — bảng Nguồn tiền chi trả lấy toàn bộ nguồn tiền, gồm cả `Tiền rút từ đầu tư`:

```javascript
    var nguon = state.meta.nguon_tien || [];
```

`templates/quanlychitieu.html`:

```html
<link rel="stylesheet" href="{{ url_for('static', filename='expense.css') }}">
...
<script src="{{ url_for('static', filename='expense.js') }}?v=202612211040"></script>
```

`templates/sodautu.html`:

```html
              data-src="{{ url_for('chitieu.trang_chu') }}?embed=1&v=202612211040"></iframe>
```

## 2. Nội dung sau khi sửa

- Số tiền và tỷ lệ `%` hiển thị cùng một dòng ở cả hai bảng phân tích (Cơ cấu chi tiêu theo danh mục, Nguồn tiền chi trả).
- Bảng **Nguồn tiền chi trả** bỏ dòng `Tiền rút từ đầu tư`.

`static/expense.css`:

```css
.breakdown__val small {
  display: inline;
  margin-left: 6px;
  font-family: var(--font-body);
  font-size: 10px;
  color: var(--on-surface-variant);
}
```

`static/expense.js`:

```javascript
    var nguon = (state.meta.nguon_tien || []).filter(function (n) {
      return n !== 'Tiền rút từ đầu tư';
    });
```

`templates/quanlychitieu.html`:

```html
<link rel="stylesheet" href="{{ url_for('static', filename='expense.css') }}?v=202612211059">
...
<script src="{{ url_for('static', filename='expense.js') }}?v=202612211059"></script>
```

`templates/sodautu.html`:

```html
              data-src="{{ url_for('chitieu.trang_chu') }}?embed=1&v=202612211059"></iframe>
```

## 3. Kiểm chứng

- `node --check static/expense.js` — không lỗi.
- `.\\WPy64-3.13.12.0\\python\\python.exe -m unittest discover -s tests` — 26/26 test đạt.
- Khởi động lại `app.py`.
