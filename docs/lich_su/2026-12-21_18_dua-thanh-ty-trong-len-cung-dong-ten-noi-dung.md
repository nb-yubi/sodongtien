# Chi tiêu: đưa thanh tỷ trọng lên cùng dòng với tên nội dung ở 2 khối Cơ cấu chi tiêu và Nguồn tiền chi trả

- **Thời gian:** 2026-12-21 20:38
- **Loại:** Điều chỉnh UI
- **Tệp liên quan:** `static/expense.css`, `templates/quanlychitieu.html`, `templates/sodautu.html`, `docs/3.quanlychitieu.md`
- **Trạng thái:** Hoàn tất

## Yêu cầu (nguyên văn)

> điều chỉnh các thanh hiển thị lên vị trí tên nội dung

(Ảnh: mũi tên đỏ chỉ từ thanh tiến độ bên dưới đi lên cùng dòng với tên danh mục / tên nguồn tiền ở cả 2 khối `Cơ cấu chi tiêu theo danh mục` và `Nguồn tiền chi trả`.)

## 1. Nội dung hiện tại (trước khi sửa)

`static/expense.css` — thanh tiến độ nằm dòng riêng bên dưới tên và số tiền:

```css
.breakdown__row {
  display: grid;
  grid-template-columns: minmax(0, 1fr) auto;
  gap: 2px 10px;
}

.breakdown__label {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 12px;
  font-weight: 500;
  color: var(--on-surface);
  min-width: 0;
}
```

```css
.breakdown__val {
  font-family: var(--font-mono);
  font-size: 12px;
  font-variant-numeric: tabular-nums;
  text-align: right;
  color: var(--on-surface);
  white-space: nowrap;
}
```

```css
.breakdown__track {
  grid-column: 1 / -1;
  height: 8px;
  border-radius: 9999px;
  background: var(--surface-low);
  overflow: hidden;
}
```

`static/expense.css` — media query mobile:

```css
@media (max-width: 720px) {
  .page-embed .main { padding: 12px; }
  .expense-analysis { grid-template-columns: 1fr; }
```

`templates/quanlychitieu.html` và `templates/sodautu.html`:

```html
?v=202612212024
...
?embed=1&v=202612212024
```

## 2. Nội dung sau khi sửa

`static/expense.css` — mỗi dòng là 1 hàng ngang: `tên nội dung | thanh tỷ trọng | số tiền + %`:

```css
.breakdown__row {
  display: grid;
  grid-template-columns: 140px minmax(48px, 1fr) auto;
  grid-template-areas: "label track val";
  align-items: center;
  gap: 10px;
}

.breakdown__label {
  grid-area: label;
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 12px;
  font-weight: 500;
  color: var(--on-surface);
  min-width: 0;
}
```

```css
.breakdown__val {
  grid-area: val;
  font-family: var(--font-mono);
  font-size: 12px;
  font-variant-numeric: tabular-nums;
  text-align: right;
  color: var(--on-surface);
  white-space: nowrap;
}
```

```css
.breakdown__track {
  grid-area: track;
  height: 8px;
  border-radius: 9999px;
  background: var(--surface-low);
  overflow: hidden;
}
```

`static/expense.css` — media query mobile:

```css
@media (max-width: 720px) {
  .breakdown__row { grid-template-columns: 112px minmax(36px, 1fr) auto; gap: 8px; }
  .page-embed .main { padding: 12px; }
  .expense-analysis { grid-template-columns: 1fr; }
```

`templates/quanlychitieu.html` và `templates/sodautu.html`:

```html
?v=202612212038
...
?embed=1&v=202612212038
```

`docs/3.quanlychitieu.md`:

```md
       - **Cơ cấu chi tiêu theo danh mục** (`#category-breakdown-list`): Thanh tỷ trọng `%` và tổng tiền của 5 nhóm chi, thanh tỷ trọng nằm cùng dòng với tên danh mục và số tiền (giữa tên và số tiền).
       - **Nguồn tiền chi trả** (`#source-breakdown-list`): Thống kê chi tiêu theo ví/tài khoản, thanh tỷ trọng nằm cùng dòng với tên nguồn tiền và số tiền.
```

## 3. Thay đổi chi tiết

| Hạng mục | Trước | Sau |
|---|---|---|
| Bố cục dòng breakdown | 2 hàng: tên + số tiền ở trên, thanh tỷ trọng chiếm cả dòng bên dưới | 1 hàng: tên (140px) → thanh tỷ trọng co giãn → số tiền + % |
| Thanh tỷ trọng | `grid-column: 1 / -1` | `grid-area: track` (giữa tên và số tiền) |
| Mobile ≤ 720px | Tên và số tiền co theo nội dung | Cột tên 112px, thanh tối thiểu 36px, khoảng cách 8px |
| Cache-busting | `?v=202612212024` | `?v=202612212038` |

## 4. Kiểm chứng

- `.\WPy64-3.13.12.0\python\python.exe -m unittest discover -s tests` — 26/26 test đạt.
- Rà soát `static/expense.css`: `.breakdown__row`, `.breakdown__label`, `.breakdown__val`, `.breakdown__track` khớp `grid-template-areas: "label track val"`.

## 5. Ghi chú / việc còn lại

- Tải lại trang (Ctrl+F5) và khởi động lại `app.py` nếu iframe nhúng vẫn giữ CSS phiên bản cũ.
