# Bảng Giá Cổ Phiếu — chuyển cột Giá mua trung bình ra sau Giá hiện tại

- **Thời gian:** 2026-12-28 20:45
- **Loại:** Điều chỉnh UI
- **Tệp liên quan:** `templates/bc_banggia.html`, `static/bc_banggia.js`
- **Trạng thái:** Hoàn tất

## Yêu cầu (nguyên văn)

> chuyển giá trung bình sang sau cột giá hiện tại

(Ảnh chụp màn hình **Báo cáo → Cổ phiếu → Bảng Giá**, khoanh đỏ cột `GIÁ MUA TRUNG BÌNH` đang đứng ngay sau `MÃ CP`.)

## 1. Nội dung hiện tại (trước khi sửa)

Cột `Giá mua trung bình` nằm thứ 2 trong bảng (ngay sau `Mã CP`), trước 6 cột `Cao nhất` và `Giá hiện tại`.

Trích đoạn `templates/bc_banggia.html`:

```html
            <colgroup>
              <col style="width:7%">
              <col style="width:10%">
              <col style="width:9.5%">
              <col style="width:9.5%">
              <col style="width:9.5%">
              <col style="width:9.5%">
              <col style="width:9.5%">
              <col style="width:9.5%">
              <col style="width:10.2%">
              <col style="width:10.2%">
              <col style="width:5.6%">
            </colgroup>
            <thead>
              <tr>
                <th>Mã CP</th>
                <th class="ta-r">Giá mua<br>trung bình</th>
                <th class="ta-r">Cao nhất<br>6 tháng</th>
                <th class="ta-r">Cao nhất<br>5 tháng</th>
                <th class="ta-r">Cao nhất<br>4 tháng</th>
                <th class="ta-r">Cao nhất<br>3 tháng</th>
                <th class="ta-r">Cao nhất<br>2 tháng</th>
                <th class="ta-r">Cao nhất<br>1 tháng</th>
                <th class="ta-r">Giá TB<br>6 tháng</th>
                <th class="ta-r">Giá<br>hiện tại</th>
                <th class="ta-c">Xóa</th>
              </tr>
            </thead>
```

```html
<script src="{{ url_for('static', filename='bc_banggia.js') }}?v=202612260030"></script>
```

Trích đoạn `static/bc_banggia.js`:

```js
      var oMua = oGiaMua(ma, d);

      if (dangTai) {
        html += oMua;
        for (var i = 0; i < 7; i++) {
          html += '<td class="ta-r bc-num muted">…</td>';
        }
        html += '<td class="ta-r bc-num bc-current muted">…</td>';
      } else {
        html += oMua;
        var highs = (d && d.ok && d.highs) || {};
```

```js
      html += '<td class="bc-col-action">' +
```

## 2. Nội dung sau khi sửa

Cột `Giá mua trung bình` chuyển ra sau `Giá hiện tại`, ngay trước cột `Xóa`; độ rộng các cột và thứ tự ô dữ liệu đổi theo tương ứng.

Trích đoạn `templates/bc_banggia.html`:

```html
            <colgroup>
              <col style="width:7%">
              <col style="width:9.5%">
              <col style="width:9.5%">
              <col style="width:9.5%">
              <col style="width:9.5%">
              <col style="width:9.5%">
              <col style="width:9.5%">
              <col style="width:10.2%">
              <col style="width:10.2%">
              <col style="width:10%">
              <col style="width:5.6%">
            </colgroup>
            <thead>
              <tr>
                <th>Mã CP</th>
                <th class="ta-r">Cao nhất<br>6 tháng</th>
                <th class="ta-r">Cao nhất<br>5 tháng</th>
                <th class="ta-r">Cao nhất<br>4 tháng</th>
                <th class="ta-r">Cao nhất<br>3 tháng</th>
                <th class="ta-r">Cao nhất<br>2 tháng</th>
                <th class="ta-r">Cao nhất<br>1 tháng</th>
                <th class="ta-r">Giá TB<br>6 tháng</th>
                <th class="ta-r">Giá<br>hiện tại</th>
                <th class="ta-r">Giá mua<br>trung bình</th>
                <th class="ta-c">Xóa</th>
              </tr>
            </thead>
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
        var highs = (d && d.ok && d.highs) || {};
```

```js
      html += oMua;
      html += '<td class="bc-col-action">' +
```

## 3. Kiểm chứng

- `node --check static/bc_banggia.js` đạt; `git diff --check` sạch.
- Trình duyệt headless (`pb.ngocbich`, 1680×900): không lỗi console/request; 6 dòng mã hiển thị đủ 11 cột.
- Thứ tự cột sau khi sửa: `Mã CP · Cao nhất 6T · 5T · 4T · 3T · 2T · 1T · Giá TB 6 tháng · Giá hiện tại · Giá mua trung bình · Xóa`.
- Dòng BSR: `17.800` (Giá hiện tại) rồi `25.330` (Giá mua trung bình) rồi nút Xóa.
