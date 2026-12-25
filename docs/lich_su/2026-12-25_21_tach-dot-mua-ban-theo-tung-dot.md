# Tách giao dịch theo từng đợt: bán hết (về 0) rồi mua lại thì mở đợt mới

- **Thời gian:** 2026-12-25 12:00
- **Loại:** Điều chỉnh UI / logic tính toán
- **Tệp liên quan:** `static/pnl-report.js`, `templates/baocaoloilocophieu.html`, `docs/2.baocaoloilocophieu.md`
- **Trạng thái:** Hoàn tất

## Yêu cầu (nguyên văn)

> đến thời điểm đã chốt hết số lượng mà mã cp đó mua lại bạn phải mở một đợt mới để tính lại giá trung bình, bạn có làm được không

Xác nhận lại với người dùng:
- Mỗi đợt là **1 dòng riêng** trong bảng (cùng mã, mỗi dòng tính giá vốn TB / chênh lệch / lời lỗ riêng của đợt đó).
- Mốc mở đợt mới: **khối lượng đang giữ về 0** rồi lần `Mua` kế tiếp.

## 1. Nội dung hiện tại (trước khi sửa)

`gop()` gom toàn bộ giao dịch của một mã thành 1 danh sách duy nhất và gọi `tinhMa(ma, list)` một lần → `avgBuyPrice = buyVal / buyQty` tính trên **tất cả** lệnh Mua của mã từ trước tới nay, kể cả các đợt đã bán hết.

`static/pnl-report.js` (trước):

```javascript
  function tinhMa(ma, list) {
```

```javascript
  function gop() {
    ...
    return Object.keys(map).map(function (ma) { return tinhMa(ma, map[ma]); });
  }
```

```javascript
    var moRong = !!state.expanded[p.ticker];
```

```javascript
      '<button class="ticker-toggle' + (moRong ? ' is-open' : '') + '" type="button" data-toggle-ticker="' + esc(p.ticker) + '" ' +
```

## 2. Nội dung sau khi sửa

Thêm `tachDot(list)` sắp giao dịch theo ngày (giữ thứ tự gốc trong cùng ngày), theo dõi khối lượng đang giữ; khi khối lượng về `0` thì lần `Mua` kế tiếp cắt sang đợt mới. Mỗi đợt được tính bằng `tinhMa` riêng, có khóa duy nhất `key = ma + '#' + index` (dùng cho trạng thái mở rộng dòng chi tiết) và `dot`, `dotCount` để hiển thị `Đợt 1`, `Đợt 2`…

`static/pnl-report.js` (sau):

```javascript
  function tinhMa(ma, list, dotIndex, dotTotal) {
```

```javascript
    return {
      key: ma + '#' + dotIndex,
      ticker: ma,
      dot: dotIndex + 1,
      dotCount: dotTotal,
      list: list,
```

```javascript
  function tachDot(list) {
    var sx = list.map(function (r, i) { return { r: r, i: i }; })
      .sort(function (a, b) {
        return String(a.r.tx_date || '').localeCompare(String(b.r.tx_date || '')) || a.i - b.i;
      })
      .map(function (x) { return x.r; });

    var dots = [];
    var cur = [];
    var giu = 0;

    sx.forEach(function (r) {
      var qty = so(r.quantity);
      var laMua = r.action === 'Mua';
      var laBan = r.action === 'Bán';
      var laCoTucCp = r.action === 'Cổ tức' && qty > 0 && so(r.total_amount) === 0;

      if (giu <= 0 && laMua && cur.length) {
        var coGiaoDich = cur.some(function (x) { return x.action === 'Mua' || x.action === 'Bán'; });
        if (coGiaoDich) { dots.push(cur); cur = []; }
      }
      cur.push(r);
      if (laMua || laCoTucCp) giu += qty;
      else if (laBan) giu = Math.max(0, giu - qty);
    });
    if (cur.length) dots.push(cur);
    return dots;
  }
```

```javascript
    var ds = [];
    Object.keys(map).forEach(function (ma) {
      var dots = tachDot(map[ma]);
      dots.forEach(function (dotList, i) {
        ds.push(tinhMa(ma, dotList, i, dots.length));
      });
    });
    return ds;
```

Sửa liên quan:
- `dongHTML`: dùng `p.key` cho `state.expanded`, `data-toggle-ticker`, `data-ticker`; dòng phụ dưới mã hiển thị `Đợt N · X lệnh` khi mã có nhiều đợt.
- `sapXep`: sắp theo mã thì tie-break theo số đợt; các kiểu sắp khác tie-break theo mã rồi số đợt.
- `renderChart` / `renderHighlights`: nhãn dùng `nhanDot(p)` → `TCB (đợt 1)`, `TCB (đợt 2)` khi mã có nhiều đợt.
- `renderTable`: ô trống `colspan="12"`, dòng đếm `X / Y mã/đợt`.
- `templates/baocaoloilocophieu.html`: cache-bust `pnl-report.js?v=202612251200`.

`docs/2.baocaoloilocophieu.md` (sau): mục 1 và mục 2 mô tả quy tắc tách đợt.

## 3. Thay đổi chi tiết

| Hạng mục | Trước | Sau |
|---|---|---|
| Đơn vị một dòng bảng | Mỗi mã 1 dòng | Mỗi đợt 1 dòng (cùng mã có thể nhiều dòng) |
| Giá vốn TB | Bình quân tất cả lệnh Mua của mã | Bình quân các lệnh Mua trong đợt |
| Mở đợt mới | Không | Khi khối lượng đang giữ về 0, lần Mua kế tiếp mở đợt mới |
| Trạng thái mở rộng chi tiết | Theo mã | Theo `key` = mã + số đợt |
| Biểu đồ / mã hiệu quả | Chỉ tên mã | `MÃ (đợt N)` khi mã có nhiều đợt |

## 4. Kiểm chứng

- `node --check static/pnl-report.js` không báo lỗi cú pháp.
- Logic `tachDot`: Mua 300 → Bán 300 (giữ = 0) → Mua 200 tạo 2 đợt; đợt 2 có `avgBuyPrice` chỉ tính từ lệnh Mua 200.

## 5. Ghi chú / việc còn lại

- Cần tải lại trang trên trình duyệt (Ctrl+F5) để kiểm tra trực quan với dữ liệu thật.
- Bộ lọc khoảng ngày / hành động vẫn lọc trước khi tách đợt như trước đây.
