# Điều chỉnh biểu đồ Lời / Lỗ theo từng mã và thêm Cơ cấu tài sản, Dòng tiền giao dịch theo tháng

- **Thời gian:** 2026-12-28 13:00
- **Loại:** Điều chỉnh UI
- **Tệp liên quan:** `templates/baocaoloilocophieu.html`, `static/pnl-report.css`, `static/pnl-report.js`
- **Trạng thái:** Hoàn tất

## Yêu cầu (nguyên văn)

> điều chỉnh Lời / Lỗ theo từng mã như hình này và thêm Cơ cấu tài sản và Dòng tiền giao dịch theo tháng

## 1. Nội dung hiện tại (trước khi sửa)

Biểu đồ `Lời / Lỗ theo từng mã` vẽ tất cả thanh từ mép trái sang phải:

```js
'<span class="chart__track"><span class="chart__bar chart__bar--' + loai + '" style="width:' + w + '%"></span></span>'
```

```css
.chart__bar { position: absolute; top: 0; bottom: 0; left: 0; border-radius: 9999px; }
.chart__bar--pos { background: linear-gradient(90deg, #137333, #3aa862); }
.chart__bar--neg { background: linear-gradient(90deg, #9c1414, #d95c5c); }
```

Sau hàng phân tích `Lời / Lỗ theo từng mã` + `Chỉ số hiệu suất` chưa có hai khối `Cơ cấu tài sản` và `Dòng tiền giao dịch theo tháng`.

## 2. Nội dung sau khi sửa

### Biểu đồ Lời / Lỗ theo từng mã

Chia trục ngang tại gốc 0 ở giữa: lời vẽ sang bên phải (xanh), lỗ vẽ sang bên trái (đỏ), mỗi mã có nhãn và giá trị lời/lỗ ròng:

```js
var w = p.netPnl === 0 ? 0 : Math.max(2, (Math.abs(p.netPnl) / maxAbs) * 50);
var loai = p.netPnl > 0 ? 'pos' : p.netPnl < 0 ? 'neg' : 'zero';
```

```css
.chart__track { position: relative; height: 16px; border-radius: 4px; background: var(--surface-low); }
.chart__track::before { content: ""; position: absolute; top: -3px; bottom: -3px; left: 50%; width: 1px; background: var(--outline-variant); z-index: 2; }
.chart__bar--pos { left: 50%; border-radius: 0 9999px 9999px 0; background: linear-gradient(90deg, #137333, #3aa862); }
.chart__bar--neg { right: 50%; border-radius: 9999px 0 0 9999px; background: linear-gradient(270deg, #9c1414, #d95c5c); }
```

### Thêm 2 khối mới

Chèn hàng phân tích bổ sung ngay dưới hàng phân tích cũ và trên bảng chi tiết:

```html
<section class="analysis-grid analysis-grid--even">
  <article class="panel">
    <div class="panel__head">
      <h2 class="panel__title">Cơ cấu tài sản</h2>
      <span class="panel__hint" id="asset-mix-hint">Theo giá trị thị trường hiện tại</span>
    </div>
    <div class="panel__body"><div class="asset-mix" id="asset-mix"></div></div>
  </article>
  <article class="panel">
    <div class="panel__head">
      <h2 class="panel__title">Dòng tiền giao dịch theo tháng</h2>
      <span class="panel__hint" id="monthly-flow-hint">Tiền mua / bán theo tháng</span>
    </div>
    <div class="panel__body"><div class="monthly-flow" id="monthly-flow"></div></div>
  </article>
</section>
```

- **Cơ cấu tài sản**: gom giá trị thị trường hiện tại (giá hiện tại × số lượng còn giữ, thiếu giá thì dùng giá vốn BQ) theo từng mã, cộng thêm tiền mặt riêng của kênh Cổ phiếu; hiển thị thanh chồng màu, tổng tài sản và danh sách tỷ trọng từng khoản.
- **Dòng tiền giao dịch theo tháng**: gom theo tháng giao dịch `Cổ phiếu` trong khoảng ngày đang lọc; cột xanh là tiền vào (bán, cổ tức, nhận lãi), cột đỏ là tiền ra (mua), dưới mỗi cột là số ròng tháng; hiển thị tối đa 12 tháng gần nhất.
- Tăng cache `pnl-report.css` và `pnl-report.js` lên `?v=202612281300`.

## 3. Thay đổi chi tiết

| Hạng mục | Trước | Sau |
|---|---|---|
| Biểu đồ Lời / Lỗ theo từng mã | Thanh cùng bắt đầu từ mép trái | Gốc 0 ở giữa: lời sang phải, lỗ sang trái |
| Cơ cấu tài sản | Chưa có | Thanh chồng + danh sách tỷ trọng theo mã và tiền mặt |
| Dòng tiền giao dịch theo tháng | Chưa có | Cột tiền vào/ra và số ròng theo từng tháng |

## 4. Kiểm chứng

- `node --check static/pnl-report.js`: đạt.
- Render template `baocaoloilocophieu.html` qua Jinja2: đạt.
- `git diff --check`: đạt.

## 5. Ghi chú / việc còn lại

- Hai khối mới dùng dữ liệu và bộ lọc sẵn có của màn hình nên tự cập nhật khi đổi khoảng ngày/hành động/trạng thái.
- Chỉ tác động tầng thống kê của màn hình Báo cáo lời lỗ Cổ phiếu.
