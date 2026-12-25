# Quản lý chi tiêu — sắp xếp lại 6 thẻ KPI, tô đỏ tiêu đề 3-4-5, nền thẻ 2 giống thẻ 1

- **Thời gian:** 2026-12-23 21:03
- **Loại:** Điều chỉnh UI
- **Tệp liên quan:** `templates/quanlychitieu.html`, `static/expense.css`, `docs/3.quanlychitieu.md`
- **Trạng thái:** Hoàn tất

## Yêu cầu (nguyên văn)

> điều chỉnh vị trí như hình [Image 1]
> và tiêu đề 3,4,5 hiển thị màu đỏ
> nền của tiêu đê 2 làm giống tiêu đề 1

Theo số đỏ trên ảnh: thẻ `TIỀN MẶT ĐÃ NẠP` ở vị trí 1, `TIỀN MẶT CÒN LẠI` ở vị trí 2, `CHI TIÊU TIỀN MẶT` ở vị trí 3, các thẻ 4-5-6 giữ nguyên thứ tự. Tiêu đề các thẻ 3, 4, 5 màu đỏ; nền thẻ 2 (`TIỀN MẶT CÒN LẠI`) giống thẻ 1 (`TIỀN MẶT ĐÃ NẠP`).

## 1. Nội dung hiện tại (trước khi sửa)

`templates/quanlychitieu.html` — thứ tự cũ: thẻ `CHI TIÊU TIỀN MẶT` đứng thứ 2, thẻ `TIỀN MẶT CÒN LẠI` đứng thứ 3 và có lớp nền xanh `kpi--primary`; tiêu đề 3 thẻ chi tiêu không có lớp màu đỏ:

```html
        <article class="kpi">
          <div class="kpi__head">
            <div class="kpi__label">TIỀN MẶT ĐÃ NẠP</div>
            <span class="kpi__icon kpi__icon--pos" aria-hidden="true"><svg class="icon" viewBox="0 0 24 24"><use href="#i-outbox"></use></svg></span>
          </div>
          <div class="kpi__value" id="kpi-total-topup">0 ₫</div>
          <div class="kpi__meta" id="kpi-topup-sub">Số dư quỹ: 0 ₫</div>
        </article>
        <article class="kpi">
          <div class="kpi__head">
            <div class="kpi__label">CHI TIÊU TIỀN MẶT</div>
            <span class="kpi__icon" aria-hidden="true"><svg class="icon" viewBox="0 0 24 24"><use href="#i-coins"></use></svg></span>
          </div>
          <div class="kpi__value" id="kpi-cash-spent">0 ₫</div>
          <div class="kpi__meta" id="kpi-cash-spent-meta">Chưa có khoản chi</div>
        </article>
        <article class="kpi kpi--primary">
          <div class="kpi__head">
            <div class="kpi__label">TIỀN MẶT CÒN LẠI</div>
            <span class="kpi__icon" aria-hidden="true"><svg class="icon" viewBox="0 0 24 24"><use href="#i-wallet"></use></svg></span>
          </div>
          <div class="kpi__value" id="kpi-budget-remaining">0 ₫</div>
        </article>
        <article class="kpi">
          <div class="kpi__head">
            <div class="kpi__label">CHI TIÊU TK NGÂN HÀNG</div>
            <span class="kpi__icon" aria-hidden="true"><svg class="icon" viewBox="0 0 24 24"><use href="#i-bank"></use></svg></span>
          </div>
          <div class="kpi__value" id="kpi-bank-spent">0 ₫</div>
          <div class="kpi__meta" id="kpi-bank-spent-meta">Chưa có khoản chi</div>
        </article>
        <article class="kpi">
          <div class="kpi__head">
            <div class="kpi__label">CHI TIÊU THẺ TÍN DỤNG</div>
            <span class="kpi__icon" aria-hidden="true"><svg class="icon" viewBox="0 0 24 24"><use href="#i-card"></use></svg></span>
          </div>
          <div class="kpi__value" id="kpi-card-spent">0 ₫</div>
          <div class="kpi__meta" id="kpi-card-spent-meta">Chưa có khoản chi</div>
        </article>
        <article class="kpi kpi--primary">
          <div class="kpi__head">
            <div class="kpi__label">TỔNG CHI TIÊU (TM + TKNH + TD)</div>
            <span class="kpi__icon" aria-hidden="true"><svg class="icon" viewBox="0 0 24 24"><use href="#i-trending"></use></svg></span>
          </div>
          <div class="kpi__value" id="kpi-total-all">0 ₫</div>
          <div class="kpi__meta" id="kpi-total-all-meta">Chưa có khoản chi</div>
        </article>
```

`static/expense.css` — không có quy tắc màu đỏ cho tiêu đề KPI:

```css
.kpi__label { white-space: normal; overflow: visible; text-overflow: clip; line-height: 1.25; }
.kpi__meta { white-space: normal; overflow: visible; text-overflow: clip; }
```

`templates/quanlychitieu.html`:

```html
<link rel="stylesheet" href="{{ url_for('static', filename='expense.css') }}?v=202612232031">
<link rel="stylesheet" href="{{ url_for('static', filename='theme.css') }}?v=202612232031">
```

## 2. Nội dung sau khi sửa

`templates/quanlychitieu.html` — thẻ `TIỀN MẶT CÒN LẠI` lên vị trí 2 và bỏ `kpi--primary` để nền trắng giống thẻ 1; thẻ `CHI TIÊU TIỀN MẶT` xuống vị trí 3; tiêu đề 3 thẻ chi tiêu thêm lớp `kpi__label--error`:

```html
        <article class="kpi">
          <div class="kpi__head">
            <div class="kpi__label">TIỀN MẶT ĐÃ NẠP</div>
            <span class="kpi__icon kpi__icon--pos" aria-hidden="true"><svg class="icon" viewBox="0 0 24 24"><use href="#i-outbox"></use></svg></span>
          </div>
          <div class="kpi__value" id="kpi-total-topup">0 ₫</div>
          <div class="kpi__meta" id="kpi-topup-sub">Số dư quỹ: 0 ₫</div>
        </article>
        <article class="kpi">
          <div class="kpi__head">
            <div class="kpi__label">TIỀN MẶT CÒN LẠI</div>
            <span class="kpi__icon" aria-hidden="true"><svg class="icon" viewBox="0 0 24 24"><use href="#i-wallet"></use></svg></span>
          </div>
          <div class="kpi__value" id="kpi-budget-remaining">0 ₫</div>
        </article>
        <article class="kpi">
          <div class="kpi__head">
            <div class="kpi__label kpi__label--error">CHI TIÊU TIỀN MẶT</div>
            <span class="kpi__icon" aria-hidden="true"><svg class="icon" viewBox="0 0 24 24"><use href="#i-coins"></use></svg></span>
          </div>
          <div class="kpi__value" id="kpi-cash-spent">0 ₫</div>
          <div class="kpi__meta" id="kpi-cash-spent-meta">Chưa có khoản chi</div>
        </article>
        <article class="kpi">
          <div class="kpi__head">
            <div class="kpi__label kpi__label--error">CHI TIÊU TK NGÂN HÀNG</div>
            <span class="kpi__icon" aria-hidden="true"><svg class="icon" viewBox="0 0 24 24"><use href="#i-bank"></use></svg></span>
          </div>
          <div class="kpi__value" id="kpi-bank-spent">0 ₫</div>
          <div class="kpi__meta" id="kpi-bank-spent-meta">Chưa có khoản chi</div>
        </article>
        <article class="kpi">
          <div class="kpi__head">
            <div class="kpi__label kpi__label--error">CHI TIÊU THẺ TÍN DỤNG</div>
            <span class="kpi__icon" aria-hidden="true"><svg class="icon" viewBox="0 0 24 24"><use href="#i-card"></use></svg></span>
          </div>
          <div class="kpi__value" id="kpi-card-spent">0 ₫</div>
          <div class="kpi__meta" id="kpi-card-spent-meta">Chưa có khoản chi</div>
        </article>
        <article class="kpi kpi--primary">
          <div class="kpi__head">
            <div class="kpi__label">TỔNG CHI TIÊU (TM + TKNH + TD)</div>
            <span class="kpi__icon" aria-hidden="true"><svg class="icon" viewBox="0 0 24 24"><use href="#i-trending"></use></svg></span>
          </div>
          <div class="kpi__value" id="kpi-total-all">0 ₫</div>
          <div class="kpi__meta" id="kpi-total-all-meta">Chưa có khoản chi</div>
        </article>
```

`static/expense.css` — thêm màu đỏ theo token `--error` cho tiêu đề KPI:

```css
.kpi__label { white-space: normal; overflow: visible; text-overflow: clip; line-height: 1.25; }
.kpi__label.kpi__label--error { color: var(--error); }
.kpi__meta { white-space: normal; overflow: visible; text-overflow: clip; }
```

`templates/quanlychitieu.html` — tăng phiên bản cache CSS:

```html
<link rel="stylesheet" href="{{ url_for('static', filename='expense.css') }}?v=202612232103">
<link rel="stylesheet" href="{{ url_for('static', filename='theme.css') }}?v=202612232031">
```

## 3. Thay đổi chi tiết

| Hạng mục | Trước | Sau |
|---|---|---|
| Vị trí 2 | `CHI TIÊU TIỀN MẶT` | `TIỀN MẶT CÒN LẠI` |
| Vị trí 3 | `TIỀN MẶT CÒN LẠI` | `CHI TIÊU TIỀN MẶT` |
| Nền thẻ `TIỀN MẶT CÒN LẠI` | Lớp `kpi--primary` (nền xanh gradient, chữ sáng) | Lớp `kpi` (nền trắng như thẻ `TIỀN MẶT ĐÃ NẠP`) |
| Tiêu đề `CHI TIÊU TIỀN MẶT` | `kpi__label` (màu xám) | `kpi__label kpi__label--error` (đỏ `var(--error)`) |
| Tiêu đề `CHI TIÊU TK NGÂN HÀNG` | `kpi__label` (màu xám) | `kpi__label kpi__label--error` (đỏ) |
| Tiêu đề `CHI TIÊU THẺ TÍN DỤNG` | `kpi__label` (màu xám) | `kpi__label kpi__label--error` (đỏ) |
| Nền thẻ `TỔNG CHI TIÊU` | `kpi--primary` (nền xanh) | Giữ nguyên `kpi--primary` (nền xanh) |
| CSS `expense.css` | `?v=202612232031` | `?v=202612232103` |

## 4. Kiểm chứng

- Trình duyệt headless (đã đăng nhập bằng session cookie hợp lệ), mở `http://127.0.0.1:5000/sodautu/chi-tieu/`: 0 lỗi console, 0 request thất bại, không có toast lỗi.
- Thứ tự 6 thẻ đọc từ DOM:
  1. `TIỀN MẶT ĐÃ NẠP` — nền `rgb(255, 255, 255)`, tiêu đề `rgb(65, 71, 77)`
  2. `TIỀN MẶT CÒN LẠI` — nền `rgb(255, 255, 255)`
  3. `CHI TIÊU TIỀN MẶT` — tiêu đề `rgb(186, 26, 26)` (đỏ)
  4. `CHI TIÊU TK NGÂN HÀNG` — tiêu đề `rgb(186, 26, 26)` (đỏ)
  5. `CHI TIÊU THẺ TÍN DỤNG` — tiêu đề `rgb(186, 26, 26)` (đỏ)
  6. `TỔNG CHI TIÊU (TM + TKNH + TD)` — nền gradient xanh, tiêu đề `rgb(201, 230, 255)`
- Ảnh chụp màn hình xác nhận bố cục 6 thẻ trên một hàng đúng như yêu cầu.

## 5. Ghi chú / việc còn lại

- Chỉ chỉnh HTML/CSS, không đổi logic tính KPI hay `static/expense.js`.
- Người dùng tải lại trang Quản lý chi tiêu (Ctrl+F5) để nhận CSS phiên bản mới; áp dụng cho cả giao diện Sáng và Tối qua token `--error`.
