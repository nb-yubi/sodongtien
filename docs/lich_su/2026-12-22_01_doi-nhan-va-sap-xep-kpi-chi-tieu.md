# Chi tiêu: đổi nhãn 3 thẻ KPI thành "Tiền mặt …" và sắp xếp lại theo Nạp → Chi → Còn lại

- **Thời gian:** 2026-12-22 11:05
- **Loại:** Điều chỉnh UI
- **Tệp liên quan:** `templates/quanlychitieu.html`
- **Trạng thái:** Hoàn tất

## Yêu cầu (nguyên văn)

> menu quản lý chi tiêu, tầng thống kê, điều chỉnh vị trí:
> 1.ĐÃ NẠP THÁNG CHỌN -> sửa thành TIỀN MẶT ĐÃ NẠP
> 2.CHI TIÊU THÁNG CHỌN -> sửa thành TIỀN MẶT ĐÃ CHI TIÊU
> 3.NGÂN SÁCH CÒN LẠI -> sửa thành TIỀN MẶT CÒN LẠI

Làm rõ trong lúc thực hiện: "điều chỉnh vị trí" được hiểu là **vừa đổi nhãn, vừa sắp xếp lại thứ tự 3 thẻ KPI theo đúng thứ tự 1-2-3 đã liệt kê**. Người dùng xác nhận: *Có, sắp theo 1-2-3*.

## 1. Nội dung hiện tại (trước khi sửa)

`templates/quanlychitieu.html`, khối `<!-- 3 thẻ KPI -->` (dòng 138–164) — thứ tự Đã chi tiêu → Còn lại → Đã nạp:

```html
      <!-- 3 thẻ KPI -->
      <section class="kpi-grid kpi-grid--3">
        <article class="kpi kpi--primary">
          <div class="kpi__head">
            <div class="kpi__label">Chi tiêu tháng chọn</div>
            <span class="kpi__icon" aria-hidden="true"><svg class="icon" viewBox="0 0 24 24"><use href="#i-coins"></use></svg></span>
          </div>
          <div class="kpi__value" id="kpi-total-spent">0 ₫</div>
          <div class="kpi__meta" id="kpi-spent-meta">Chưa có khoản chi</div>
        </article>
        <article class="kpi">
          <div class="kpi__head">
            <div class="kpi__label">Ngân sách còn lại</div>
            <span class="kpi__icon" aria-hidden="true"><svg class="icon" viewBox="0 0 24 24"><use href="#i-wallet"></use></svg></span>
          </div>
          <div class="kpi__value" id="kpi-budget-remaining">0 ₫</div>
          <div class="kpi__meta"><span class="pill" id="kpi-budget-badge">Trong ngân sách</span> <span id="kpi-budget-source">Nguồn tiền · Chi tiêu: 0 ₫</span></div>
        </article>
        <article class="kpi">
          <div class="kpi__head">
            <div class="kpi__label">Đã nạp tháng chọn</div>
            <span class="kpi__icon kpi__icon--pos" aria-hidden="true"><svg class="icon" viewBox="0 0 24 24"><use href="#i-outbox"></use></svg></span>
          </div>
          <div class="kpi__value" id="kpi-total-topup">0 ₫</div>
          <div class="kpi__meta" id="kpi-topup-sub">Số dư quỹ: 0 ₫</div>
        </article>
      </section>
```

## 2. Nội dung sau khi sửa

`templates/quanlychitieu.html`, khối `<!-- 3 thẻ KPI -->` (dòng 138–164) — thứ tự Đã nạp → Đã chi tiêu → Còn lại:

```html
      <!-- 3 thẻ KPI -->
      <section class="kpi-grid kpi-grid--3">
        <article class="kpi">
          <div class="kpi__head">
            <div class="kpi__label">TIỀN MẶT ĐÃ NẠP</div>
            <span class="kpi__icon kpi__icon--pos" aria-hidden="true"><svg class="icon" viewBox="0 0 24 24"><use href="#i-outbox"></use></svg></span>
          </div>
          <div class="kpi__value" id="kpi-total-topup">0 ₫</div>
          <div class="kpi__meta" id="kpi-topup-sub">Số dư quỹ: 0 ₫</div>
        </article>
        <article class="kpi kpi--primary">
          <div class="kpi__head">
            <div class="kpi__label">TIỀN MẶT ĐÃ CHI TIÊU</div>
            <span class="kpi__icon" aria-hidden="true"><svg class="icon" viewBox="0 0 24 24"><use href="#i-coins"></use></svg></span>
          </div>
          <div class="kpi__value" id="kpi-total-spent">0 ₫</div>
          <div class="kpi__meta" id="kpi-spent-meta">Chưa có khoản chi</div>
        </article>
        <article class="kpi">
          <div class="kpi__head">
            <div class="kpi__label">TIỀN MẶT CÒN LẠI</div>
            <span class="kpi__icon" aria-hidden="true"><svg class="icon" viewBox="0 0 24 24"><use href="#i-wallet"></use></svg></span>
          </div>
          <div class="kpi__value" id="kpi-budget-remaining">0 ₫</div>
          <div class="kpi__meta"><span class="pill" id="kpi-budget-badge">Trong ngân sách</span> <span id="kpi-budget-source">Nguồn tiền · Chi tiêu: 0 ₫</span></div>
        </article>
      </section>
```

## 3. Thay đổi chi tiết

| Vị trí (sau) | Trước | Sau | id giá trị |
|---|---|---|---|
| Thẻ 1 | Đã nạp tháng chọn (đứng thứ 3) | TIỀN MẶT ĐÃ NẠP | `kpi-total-topup` |
| Thẻ 2 | Chi tiêu tháng chọn (đứng thứ 1) | TIỀN MẶT ĐÃ CHI TIÊU | `kpi-total-spent` |
| Thẻ 3 | Ngân sách còn lại (đứng thứ 2) | TIỀN MẶT CÒN LẠI | `kpi-budget-remaining` |

Ghi chú: lớp `kpi--primary` được giữ nguyên gắn với thẻ Đã chi tiêu (nay ở vị trí 2); các `id`, icon và nội dung meta không đổi.

## 4. Kiểm chứng

- Đọc lại dòng 138–164 của `templates/quanlychitieu.html`: đúng 3 nhãn mới, đúng thứ tự 1-2-3.
- Tìm kiếm trong `static/`: `expense.js` cập nhật giá trị qua `id` (`#kpi-total-spent`, `#kpi-budget-remaining`, `#kpi-total-topup`) nên không bị ảnh hưởng bởi việc đổi thứ tự; `expense.css` chỉ dùng `.kpi-grid--3` (3 cột), không có selector `nth-child` nào phụ thuộc vị trí 3 thẻ KPI.
- Nguồn dữ liệu của 3 thẻ không đổi (vẫn lấy từ các khoản Nạp tiền / chi tiêu / Nguồn tiền mục đích Chi tiêu).

## 5. Ghi chú / việc còn lại

- Nếu trình duyệt vẫn hiện nhãn cũ, cần tải lại trang (cache template) — tương tự các lần chỉnh template trước.
- `docs/3.quanlychitieu.md` vẫn mô tả tên/thứ tự cũ; cập nhật khi cần đồng bộ tài liệu đặc tả.
