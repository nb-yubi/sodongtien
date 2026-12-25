# Tô màu Giá mua trung bình theo so sánh với giá hiện tại

- **Thời gian:** 2026-12-25 14:20
- **Loại:** Điều chỉnh UI
- **Tệp liên quan:** `static/bc_banggia.js`, `static/bc_banggia.css`, `templates/bc_banggia.html`, `specs/spec-menu-bang-gia.md`
- **Trạng thái:** Hoàn tất

## Yêu cầu (nguyên văn)

> thêm phán đoán, nếu giá trung bình cao hơn giá hiện tại thì hiển thị màu đỏ, nếu thấp thì hiển thị màu xanh lá

## 1. Nội dung hiện tại (trước khi sửa)

`static/bc_banggia.js` (trước): ô Giá mua trung bình chỉ render một màu, chưa so sánh với giá hiện tại.

```javascript
      var giaMua = state.giaMua[ma];
      var coGiaMua = giaMua !== null && giaMua !== undefined && !isNaN(Number(giaMua)) && Number(giaMua) > 0;
      var oGiaMua = coGiaMua
        ? '<td class="ta-r bc-num bc-avg-buy" title="Giá mua trung bình phần cổ phiếu còn nắm giữ">' + soGon(giaMua) + '</td>'
        : '<td class="ta-r bc-num bc-avg-buy muted" title="Không có giao dịch mua đang nắm giữ">-</td>';

      if (dangTai) {
        html += oGiaMua;
        for (var i = 0; i < 7; i++) {
          html += '<td class="ta-r bc-num muted">…</td>';
        }
        html += '<td class="ta-r bc-num bc-current muted">…</td>';
      } else {
        html += oGiaMua;
        var highs = (d && d.ok && d.highs) || {};
```

`static/bc_banggia.css` (trước): chưa có class màu cho ô giá mua.

## 2. Nội dung sau khi sửa

`static/bc_banggia.js` (thêm hàm `oGiaMua` và dùng khi render):

```javascript
  function oGiaMua(ma, d) {
    var giaMua = state.giaMua[ma];
    var coGiaMua = giaMua !== null && giaMua !== undefined && !isNaN(Number(giaMua)) && Number(giaMua) > 0;
    if (!coGiaMua) {
      return '<td class="ta-r bc-num bc-avg-buy muted" title="Không có giao dịch mua đang nắm giữ">-</td>';
    }
    var chenh = Number(d && d.ok ? d.current : NaN);
    var cls = '';
    var title = 'Giá mua trung bình phần cổ phiếu còn nắm giữ';
    if (!isNaN(chenh) && chenh > 0) {
      if (Number(giaMua) > chenh) {
        cls = ' bc-avg-buy--cao';
        title += ' · cao hơn giá hiện tại';
      } else if (Number(giaMua) < chenh) {
        cls = ' bc-avg-buy--thap';
        title += ' · thấp hơn giá hiện tại';
      } else {
        title += ' · bằng giá hiện tại';
      }
    }
    return '<td class="ta-r bc-num bc-avg-buy' + cls + '" title="' + esc(title) + '">' + soGon(giaMua) + '</td>';
  }
```

```javascript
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

`static/bc_banggia.css` (thêm mới):

```css
/* Giá mua TB so với giá hiện tại: cao hơn = đỏ, thấp hơn = xanh lá */
table.ledger.bc-price-table td.bc-avg-buy--cao {
  color: var(--error);
  font-weight: 700;
}

table.ledger.bc-price-table td.bc-avg-buy--thap {
  color: var(--success);
  font-weight: 700;
}
```

## 3. Thay đổi chi tiết

| Hạng mục | Trước | Sau |
|---|---|---|
| Giá mua TB so với giá hiện tại | Chỉ màu chữ thường | Cao hơn giá hiện tại → **đỏ** (`--error`, đậm); thấp hơn → **xanh lá** (`--success`, đậm) |
| Bằng giá hiện tại / đang tải / thiếu giá hiện tại | — | Giữ màu chữ thường |
| Mã không có giá mua | `-` màu muted | Giữ nguyên `-` màu muted |
| Tooltip | Chỉ ghi “Giá mua trung bình…” | Thêm “cao hơn / thấp hơn / bằng giá hiện tại” |
| Dark mode | — | Dùng biến `--error` / `--success` của `theme.css` nên tự đổi sắc độ đỏ hồng / xanh sáng dễ đọc |
| Cache bust | `v=202612251430` | `v=202612251450` |
| Đặc tả | Chưa có quy tắc màu | Bổ sung vào `specs/spec-menu-bang-gia.md` |

## 4. Kiểm chứng

- `node --check static\bc_banggia.js`: đạt.
- Trình duyệt headless kiểm tra class + màu thực tế (nền sáng):
  - BSR `25.330` > hiện tại `19.000` → `bc-avg-buy--cao`, màu `rgb(186, 26, 26)` (đỏ).
  - CTG `35.170` > `27.550`, DPG `36.700` > `26.050` → đỏ.
  - HCM `19.440` < `21.800` → `bc-avg-buy--thap`, màu `rgb(19, 115, 51)` (xanh lá).
  - TCB `18.000` < `18.400` → xanh lá; VAB `-` → muted.
- Chế độ tối: đỏ `rgb(255, 180, 171)`, xanh `rgb(123, 220, 157)`; 0 lỗi console/request.

## 5. Ghi chú / việc còn lại

- Chỉ sửa JS/CSS/template (không sửa Python) nên không cần khởi động lại server; chỉ cần Ctrl+F5 trên trình duyệt.
