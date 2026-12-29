# Thống Kê Tài Sản — rê chuột dòng ở Cơ cấu tài sản hiển thị rõ màu nhóm

- **Thời gian:** 2026-12-28 21:16
- **Loại:** Điều chỉnh UI
- **Tệp liên quan:** `static/thongketaisan.js`, `static/thongketaisan.css`, `templates/thongketaisan.html`
- **Trạng thái:** Hoàn tất

## Yêu cầu (nguyên văn)

> bạn có thể điều chỉnh khi chuột rê dòng nào thì màu của dòng đó hiển thị lên, thị tại thì đã có chức năng này nhưng màu không rỏ lắm, bạn điều chỉnh giúp nhé

## 1. Nội dung hiện tại (trước khi sửa)

- Danh sách chú thích của biểu đồ **Cơ cấu tài sản** (`.donut-legend__row`) đã có rê chuột đổi nền nhưng chỉ là `--surface-low` (xám rất nhạt) nên gần như không thấy màu của nhóm; chấm màu đứng yên, không liên kết với vòng donut.
- Dòng chưa có thuộc tính `data-cat` nên CSS không biết màu riêng của từng dòng.

Trích đoạn `static/thongketaisan.js` trước khi sửa:

```js
      return '<div class="donut-legend__row' + (rong ? ' is-zero' : '') + '" title="' + esc(it.label) + ' · ' +
        esc(tien(it.value)) + '">' +
```

Trích đoạn `static/thongketaisan.css` trước khi sửa:

```css
.donut-svg__seg {
  transition: stroke-dasharray var(--t-enter), stroke-dashoffset var(--t-enter);
}
```

```css
.donut-legend__row {
  display: grid;
  grid-template-columns: 10px minmax(42px, auto) minmax(0, 1fr) auto;
  align-items: center;
  gap: 8px;
  padding: 4px 2px;
  border-radius: var(--r-xs);
  font-size: 11px;
}

.donut-legend__row:hover { background: var(--surface-low); }
```

```css
.donut-legend__dot {
  width: 9px;
  height: 9px;
  border-radius: 9999px;
  flex: 0 0 auto;
}
```

Trích đoạn `templates/thongketaisan.html` trước khi sửa:

```html
<link rel="stylesheet" href="{{ url_for('static', filename='thongketaisan.css') }}?v=202612282056">
...
<script src="{{ url_for('static', filename='thongketaisan.js') }}?v=202612282106"></script>
```

## 2. Nội dung sau khi sửa

- Rê chuột vào dòng nào ở **Cơ cấu tài sản** thì dòng đó hiện rõ màu nhóm:
  - Nền dòng pha loãng theo màu nhóm (`color-mix` 18% màu nhóm), kèm vạch màu bên trái 2px.
  - Tên nhóm và số tiền đổi sang màu nhóm.
  - Chấm màu phóng to 1.35 lần + quầng màu nhóm.
- Đồng thời cung tròn tương ứng trên vòng donut sáng 100%, dày lên 27px, các cung còn lại mờ đi còn 30% để thấy rõ phần đang trỏ.
- Dòng `0 ₫` (nhóm 0%) vẫn mờ 60% mặc định, khi rê chuột cũng hiện màu nhóm nhưng không làm mờ vòng donut (vì không có cung).
- Màu lấy từ token `--cat-cp/tk/ccq/td/tm` nên tự đổi theo nền Sáng/Tối.
- Tăng cache CSS/JS `?v=202612282116`.

Trích đoạn `static/thongketaisan.js` sau khi sửa:

```js
      return '<div class="donut-legend__row' + (rong ? ' is-zero' : '') + '" data-cat="' + esc(it.category) +
        '" title="' + esc(it.label) + ' · ' + esc(tien(it.value)) + '">' +
```

Trích đoạn `static/thongketaisan.css` sau khi sửa:

```css
.donut-svg__seg {
  transition: stroke-dasharray var(--t-enter), stroke-dashoffset var(--t-enter),
    opacity var(--t-enter), stroke-width var(--t-enter);
}
```

```css
.donut-legend__row {
  --row-color: var(--on-surface-variant);
  display: grid;
  grid-template-columns: 10px minmax(42px, auto) minmax(0, 1fr) auto;
  align-items: center;
  gap: 8px;
  padding: 4px 2px;
  border-radius: var(--r-xs);
  font-size: 11px;
  transition: background var(--t-enter), box-shadow var(--t-enter), opacity var(--t-enter);
}

/* Màu nhận diện từng dòng = màu nhóm tài sản, dùng khi rê chuột */
.donut-legend__row[data-cat="Cổ phiếu"] { --row-color: var(--cat-cp); }
.donut-legend__row[data-cat="Tiết kiệm"] { --row-color: var(--cat-tk); }
.donut-legend__row[data-cat="Chứng chỉ quỹ"] { --row-color: var(--cat-ccq); }
.donut-legend__row[data-cat="Tự động sinh lời"] { --row-color: var(--cat-td); }
.donut-legend__row[data-cat="Tiền mặt"] { --row-color: var(--cat-tm); }

.donut-legend__row:hover {
  background: var(--surface-low);
  background: color-mix(in srgb, var(--row-color) 18%, transparent);
  box-shadow: inset 2px 0 0 var(--row-color);
}

.donut-legend__row:hover .donut-legend__name,
.donut-legend__row:hover .donut-legend__val { color: var(--row-color); }

/* Rê chuột dòng nào thì tô sáng cung tương ứng trong vòng donut */
.donut-wrap:has(.donut-legend__row:not(.is-zero):hover) .donut-svg__seg { opacity: 0.3; }
.donut-wrap:has(.donut-legend__row[data-cat="Cổ phiếu"]:not(.is-zero):hover) .donut-svg__seg[data-cat="Cổ phiếu"],
.donut-wrap:has(.donut-legend__row[data-cat="Tiết kiệm"]:not(.is-zero):hover) .donut-svg__seg[data-cat="Tiết kiệm"],
.donut-wrap:has(.donut-legend__row[data-cat="Chứng chỉ quỹ"]:not(.is-zero):hover) .donut-svg__seg[data-cat="Chứng chỉ quỹ"],
.donut-wrap:has(.donut-legend__row[data-cat="Tự động sinh lời"]:not(.is-zero):hover) .donut-svg__seg[data-cat="Tự động sinh lời"],
.donut-wrap:has(.donut-legend__row[data-cat="Tiền mặt"]:not(.is-zero):hover) .donut-svg__seg[data-cat="Tiền mặt"] {
  opacity: 1;
  stroke-width: 27;
}
```

```css
.donut-legend__dot {
  width: 9px;
  height: 9px;
  border-radius: 9999px;
  flex: 0 0 auto;
  transition: transform var(--t-enter), box-shadow var(--t-enter);
}

.donut-legend__row:hover .donut-legend__dot {
  transform: scale(1.35);
  box-shadow: 0 0 0 3px color-mix(in srgb, var(--row-color) 32%, transparent);
}
```

Trích đoạn `templates/thongketaisan.html` sau khi sửa:

```html
<link rel="stylesheet" href="{{ url_for('static', filename='thongketaisan.css') }}?v=202612282116">
...
<script src="{{ url_for('static', filename='thongketaisan.js') }}?v=202612282116"></script>
```

## 3. Kiểm chứng

- `node --check static/thongketaisan.js` đạt; `git diff --check` sạch.
- Trình duyệt headless (`pb.ngocbich`, 1440×1000, mở Sổ Đầu Tư → Thống Kê Tài Sản): không lỗi console/request.
- Rê chuột dòng `Cổ phiếu` (nền sáng): nền dòng `rgb(27,73,101)` pha 18%, vạch trái + chữ màu `#1b4965`, chấm phóng 1.35 kèm quầng; cung `Cổ phiếu` dày 27px sáng 100%, cung `Tiết kiệm` mờ 30%.
- Rê chuột dòng `Tiết kiệm`: nền pha `#006a60` 18%, chữ `#006a60`, cung `Tiết kiệm` dày 27px sáng 100%.
- Nền tối (`data-theme="dark"`): dòng `Cổ phiếu` nền pha `#a1cced` 18%, chữ `#a1cced`, vẫn rõ.
- Ảnh chụp: `tkt_hover_cp.png`, `tkt_hover_tk.png`, `tkt_hover_dark.png` (thư mục tạm).
