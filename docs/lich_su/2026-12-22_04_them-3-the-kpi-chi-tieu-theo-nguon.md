# Chi tiêu: thêm 3 thẻ KPI sau `CHI TIÊU TIỀN MẶT` (TKNH, Thẻ TD, Tổng)

- **Thời gian:** 2026-12-22 11:19
- **Loại:** Điều chỉnh UI
- **Tệp liên quan:** `templates/quanlychitieu.html`, `static/expense.js`, `docs/3.quanlychitieu.md`
- **Trạng thái:** Hoàn tất

## Yêu cầu (nguyên văn)

> thêm 3 thẻ để sau thẻ CHI TIÊU TIỀN MẶT
>
> thêm 2 nội dung:
> 1.CHI TIÊU TKNH
> 2.CHI TIÊU THẺ TD
> 3.TỔNG CHI TIÊU (TM + TKNH + TD)

## 1. Nội dung hiện tại (trước khi sửa)

`templates/quanlychitieu.html` — 3 thẻ KPI; thẻ `CHI TIÊU TIỀN MẶT` lấy tổng mọi khoản chi:

```html
      <!-- 3 thẻ KPI -->
      <section class="kpi-grid kpi-grid--3">
        <article class="kpi">
          ... TIỀN MẶT ĐÃ NẠP / #kpi-total-topup ...
        </article>
        <article class="kpi kpi--primary">
          <div class="kpi__head">
            <div class="kpi__label">CHI TIÊU TIỀN MẶT</div>
            <span class="kpi__icon" aria-hidden="true"><svg class="icon" viewBox="0 0 24 24"><use href="#i-coins"></use></svg></span>
          </div>
          <div class="kpi__value" id="kpi-total-spent">0 ₫</div>
          <div class="kpi__meta" id="kpi-spent-meta">Chưa có khoản chi</div>
        </article>
        <article class="kpi">
          ... TIỀN MẶT CÒN LẠI / #kpi-budget-remaining ...
        </article>
      </section>
```

`static/expense.js` — `renderKPI()` chỉ tính một số `spent` cho mọi khoản `expense`:

```javascript
    $('#kpi-total-spent').textContent = tien(spent);
    $('#kpi-spent-meta').textContent = soChi ? soChi + ' khoản chi trong kỳ' : 'Chưa có khoản chi';
```

## 2. Nội dung sau khi sửa

`templates/quanlychitieu.html` — thêm 2 symbol SVG (`i-bank`, `i-card`) và chèn 3 thẻ ngay sau `CHI TIÊU TIỀN MẶT`:

```html
        <article class="kpi">
          <div class="kpi__head">
            <div class="kpi__label">CHI TIÊU TKNH</div>
            <span class="kpi__icon" aria-hidden="true"><svg class="icon" viewBox="0 0 24 24"><use href="#i-bank"></use></svg></span>
          </div>
          <div class="kpi__value" id="kpi-bank-spent">0 ₫</div>
          <div class="kpi__meta" id="kpi-bank-spent-meta">Chưa có khoản chi</div>
        </article>
        <article class="kpi">
          <div class="kpi__head">
            <div class="kpi__label">CHI TIÊU THẺ TD</div>
            <span class="kpi__icon" aria-hidden="true"><svg class="icon" viewBox="0 0 24 24"><use href="#i-card"></use></svg></span>
          </div>
          <div class="kpi__value" id="kpi-card-spent">0 ₫</div>
          <div class="kpi__meta" id="kpi-card-spent-meta">Chưa có khoản chi</div>
        </article>
        <article class="kpi">
          <div class="kpi__head">
            <div class="kpi__label">TỔNG CHI TIÊU (TM + TKNH + TD)</div>
            <span class="kpi__icon" aria-hidden="true"><svg class="icon" viewBox="0 0 24 24"><use href="#i-trending"></use></svg></span>
          </div>
          <div class="kpi__value" id="kpi-total-all">0 ₫</div>
          <div class="kpi__meta" id="kpi-total-all-meta">Chưa có khoản chi</div>
        </article>
```

`static/expense.js` — tính riêng theo `payment_source`:

```javascript
    var nguonChi = [
      { value: '#kpi-total-spent', meta: '#kpi-spent-meta', ten: 'Ví tiền mặt' },
      { value: '#kpi-bank-spent', meta: '#kpi-bank-spent-meta', ten: 'Tài khoản ngân hàng' },
      { value: '#kpi-card-spent', meta: '#kpi-card-spent-meta', ten: 'Thẻ tín dụng' }
    ];
    var tongBaNguon = 0, soBaNguon = 0;
    nguonChi.forEach(function (n) {
      var tienNguon = 0, soNguon = 0;
      dsThang.forEach(function (r) {
        if (r.record_type === 'expense' && r.payment_source === n.ten) {
          tienNguon += so(r.amount);
          soNguon++;
        }
      });
      $(n.value).textContent = tien(tienNguon);
      $(n.meta).textContent = soNguon ? soNguon + ' khoản chi' : 'Chưa có khoản chi';
      tongBaNguon += tienNguon;
      soBaNguon += soNguon;
    });
    $('#kpi-total-all').textContent = tien(tongBaNguon);
    $('#kpi-total-all-meta').textContent = soBaNguon ? soBaNguon + ' khoản chi · 3 nguồn' : 'Chưa có khoản chi';
```

Version script: `expense.js?v=202612211129` → `?v=202612221120`.

## 3. Thay đổi chi tiết

| Thứ tự | Thẻ | id giá trị | Nguồn lọc |
|---|---|---|---|
| 1 | TIỀN MẶT ĐÃ NẠP | `kpi-total-topup` | `income` (giữ nguyên) |
| 2 | CHI TIÊU TIỀN MẶT | `kpi-total-spent` | `expense` + `Ví tiền mặt` (trước: mọi nguồn) |
| 3 | CHI TIÊU TKNH | `kpi-bank-spent` | `expense` + `Tài khoản ngân hàng` |
| 4 | CHI TIÊU THẺ TD | `kpi-card-spent` | `expense` + `Thẻ tín dụng` |
| 5 | TỔNG CHI TIÊU (TM + TKNH + TD) | `kpi-total-all` | Tổng 3 nguồn trên |
| 6 | TIỀN MẶT CÒN LẠI | `kpi-budget-remaining` | Ngân sách − tổng chi (giữ nguyên) |

`renderRail`, thông báo vượt ngân sách và `Số dư quỹ` vẫn dùng `tongChiTieu()` (tổng mọi khoản chi), không đổi.

## 4. Kiểm chứng

- `node --check static/expense.js`: không lỗi cú pháp.
- API `/sodautu/chi-tieu/api/data`: `meta.nguon_tien` = `['Tài khoản ngân hàng', 'Thẻ tín dụng', 'Ví tiền mặt', 'Tiền rút từ đầu tư']` — khớp tên dùng trong JS.
- Trình duyệt headless (đã đăng nhập bằng session cookie), không lỗi console, không request thất bại. Giá trị render thực tế:

| Thẻ | Giá trị | Meta |
|---|---|---|
| TIỀN MẶT ĐÃ NẠP | 1.000.000 ₫ | Số dư quỹ: 783.700 ₫ |
| CHI TIÊU TIỀN MẶT | 0 ₫ | Chưa có khoản chi |
| CHI TIÊU TKNH | 216.300 ₫ | 1 khoản chi |
| CHI TIÊU THẺ TD | 0 ₫ | Chưa có khoản chi |
| TỔNG CHI TIÊU (TM + TKNH + TD) | 216.300 ₫ | 1 khoản chi · 3 nguồn |
| TIỀN MẶT CÒN LẠI | 783.700 ₫ | Trong ngân sách · Nguồn tiền · Chi tiêu: 1.000.000 ₫ |

- Ảnh chụp: `docs/lich_su/anh/2026-12-22_04_kpi-chi-tieu-6-the.png` — 6 thẻ xếp 2 hàng × 3 cột, không chữ nào bị cắt hoặc chồng.

## 5. Ghi chú / việc còn lại

- Thẻ `CHI TIÊU TIỀN MẶT` giờ **chỉ tính khoản chi từ `Ví tiền mặt`**; nếu muốn giữ tổng mọi nguồn ở thẻ này thì cần tách lại định nghĩa.
- Nếu sau này thêm nguồn thanh toán mới trong `expense_reference_data` (ngoài 3 nguồn trên), thẻ TỔNG chưa tự tính nguồn đó — phải bổ sung vào mảng `nguonChi`.
- `docs/3.quanlychitieu.md` đã cập nhật số thẻ và công thức tương ứng.
