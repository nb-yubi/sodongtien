# Bảng Giá Cổ Phiếu — chuyển cột Giá mua trung bình về trước Giá hiện tại

- **Thời gian:** 2026-12-28 20:46
- **Loại:** Điều chỉnh UI
- **Tệp liên quan:** `templates/bc_banggia.html`, `static/bc_banggia.js`
- **Trạng thái:** Hoàn tất

## Yêu cầu (nguyên văn)

> tôi bị lộn, cột giá trung bình để trước cột hiện tại

## 1. Nội dung hiện tại (trước khi sửa)

Sau lần chỉnh trước (lịch sử 14), cột `Giá mua trung bình` đang nằm sau `Giá hiện tại`.

Trích đoạn `templates/bc_banggia.html`:

```html
              <col style="width:10.2%">
              <col style="width:10.2%">
              <col style="width:10%">
              <col style="width:5.6%">
...
                <th class="ta-r">Giá<br>hiện tại</th>
                <th class="ta-r">Giá mua<br>trung bình</th>
                <th class="ta-c">Xóa</th>
```

```html
<script src="{{ url_for('static', filename='bc_banggia.js') }}?v=202612282043"></script>
```

Trích đoạn `static/bc_banggia.js`:

```js
      if (dangTai) {
        for (var i = 0; i < 7; i++) {
          html += '<td class="ta-r bc-num muted">…</td>';
        }
        html += '<td class="ta-r bc-num bc-current muted">…</td>';
      } else {
...
        html += d && d.ok
          ? oSo(d.current, true, ngayHienTai, titleNguon)
          : '<td class="ta-r bc-num bc-current">—</td>';
      }

      html += oMua;
      html += '<td class="bc-col-action">' +
```

## 2. Nội dung sau khi sửa

Cột `Giá mua trung bình` nằm ngay trước `Giá hiện tại` (sau `Giá TB 6 tháng`), cột `Xóa` vẫn ở cuối.

Trích đoạn `templates/bc_banggia.html`:

```html
              <col style="width:10.2%">
              <col style="width:10%">
              <col style="width:10.2%">
              <col style="width:5.6%">
...
                <th class="ta-r">Giá mua<br>trung bình</th>
                <th class="ta-r">Giá<br>hiện tại</th>
                <th class="ta-c">Xóa</th>
```

```html
<script src="{{ url_for('static', filename='bc_banggia.js') }}?v=202612282046"></script>
```

Trích đoạn `static/bc_banggia.js`:

```js
      if (dangTai) {
        for (var i = 0; i < 7; i++) {
          html += '<td class="ta-r bc-num muted">…</td>';
        }
        html += oMua;
        html += '<td class="ta-r bc-num bc-current muted">…</td>';
      } else {
...
        html += oMua;
        html += d && d.ok
          ? oSo(d.current, true, ngayHienTai, titleNguon)
          : '<td class="ta-r bc-num bc-current">—</td>';
      }

      html += '<td class="bc-col-action">' +
```

## 3. Kiểm chứng

- `node --check static/bc_banggia.js` đạt; `git diff --check` sạch.
- Trình duyệt headless (`pb.ngocbich`, 1680×900): không lỗi console/request; 6 dòng mã hiển thị đủ 11 cột.
- Thứ tự cột sau khi sửa: `Mã CP · Cao nhất 6T · 5T · 4T · 3T · 2T · 1T · Giá TB 6 tháng · Giá mua trung bình · Giá hiện tại · Xóa`.
- Dòng BSR: `26.101` (Giá TB 6 tháng) → `25.330` (Giá mua trung bình) → `17.800` (Giá hiện tại) → nút Xóa.
