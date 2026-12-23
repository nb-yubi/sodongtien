# Chi tiêu: sắp thứ tự 6 KPI theo ảnh, đổi 2 tên thẻ và chuyển màu nền

- **Thời gian:** 2026-12-22 11:34
- **Loại:** Điều chỉnh UI
- **Tệp liên quan:** `templates/quanlychitieu.html`, `docs/3.quanlychitieu.md`
- **Trạng thái:** Hoàn tất

## Yêu cầu (nguyên văn)

> 1.điều chỉnh thứ tự như hình [Image 1]
> 2.điều chỉnh tên thẻ
> CHI TIÊU TKNH thành CHI TIÊU TK NGÂN HÀNG
> CHI TIÊU THẺ TD thành CHI TIÊU THẺ TÍN DỤNG
>
> 3.điều chỉnh màu thẻ
> màu thẻ CHI TIÊU TIỀN MẶT điều chỉnh không màu
> thẻ TIỂN MẶT CÒN LẠI & TỔNG CHI TIÊU hiển thị màu xanh giống thẻ CHI TIÊU TIỀN MẶT (trước đó)

Ảnh: 6 thẻ đánh số đỏ `1` Đã nạp, `2` Chi tiêu tiền mặt, `3` Tiền mặt còn lại, `4` Chi tiêu TKNH, `5` Chi tiêu thẻ TD, `6` Tổng chi tiêu.

## 1. Nội dung hiện tại (trước khi sửa)

Thứ tự cũ: Đã nạp → Chi tiêu tiền mặt (`kpi--primary`) → Chi tiêu TKNH → Chi tiêu thẻ TD → Tổng chi tiêu → Tiền mặt còn lại.

```html
        <article class="kpi kpi--primary">
          <div class="kpi__head">
            <div class="kpi__label">CHI TIÊU TIỀN MẶT</div>
            ...
          </div>
          ...
        </article>
        <article class="kpi">
          <div class="kpi__head">
            <div class="kpi__label">CHI TIÊU TKNH</div>
            ...
        <article class="kpi">
          <div class="kpi__head">
            <div class="kpi__label">CHI TIÊU THẺ TD</div>
            ...
        <article class="kpi">
          <div class="kpi__head">
            <div class="kpi__label">TỔNG CHI TIÊU (TM + TKNH + TD)</div>
            ...
        <article class="kpi">
          <div class="kpi__head">
            <div class="kpi__label">TIỀN MẶT CÒN LẠI</div>
            ...
```

## 2. Nội dung sau khi sửa

Thứ tự mới và lớp màu (toàn bộ khối `<!-- 6 thẻ KPI trên một hàng -->`):

```html
      <section class="kpi-grid kpi-grid--6">
        <article class="kpi">                       <!-- 1 -->
          <div class="kpi__label">TIỀN MẶT ĐÃ NẠP</div> ... #kpi-total-topup
        </article>
        <article class="kpi">                       <!-- 2: bỏ kpi--primary -->
          <div class="kpi__label">CHI TIÊU TIỀN MẶT</div> ... #kpi-total-spent
        </article>
        <article class="kpi kpi--primary">          <!-- 3: thêm kpi--primary -->
          <div class="kpi__label">TIỀN MẶT CÒN LẠI</div> ... #kpi-budget-remaining
        </article>
        <article class="kpi">                       <!-- 4 -->
          <div class="kpi__label">CHI TIÊU TK NGÂN HÀNG</div> ... #kpi-bank-spent
        </article>
        <article class="kpi">                       <!-- 5 -->
          <div class="kpi__label">CHI TIÊU THẺ TÍN DỤNG</div> ... #kpi-card-spent
        </article>
        <article class="kpi kpi--primary">          <!-- 6: thêm kpi--primary -->
          <div class="kpi__label">TỔNG CHI TIÊU (TM + TKNH + TD)</div> ... #kpi-total-all
        </article>
      </section>
```

## 3. Thay đổi chi tiết

| Vị trí | Trước | Sau | `kpi--primary` |
|---|---|---|---|
| 1 | TIỀN MẶT ĐÃ NẠP | TIỀN MẶT ĐÃ NẠP | không |
| 2 | CHI TIÊU TIỀN MẶT (xanh) | CHI TIÊU TIỀN MẶT | **bỏ** → không màu |
| 3 | Đứng thứ 6, không màu | TIỀN MẶT CÒN LẠI (dời lên) | **thêm** → xanh |
| 4 | CHI TIÊU TKNH | CHI TIÊU TK NGÂN HÀNG | không |
| 5 | CHI TIÊU THẺ TD | CHI TIÊU THẺ TÍN DỤNG | không |
| 6 | TỔNG CHI TIÊU (đứng thứ 5) | TỔNG CHI TIÊU (dời xuống) | **thêm** → xanh |

Không đổi `id`, icon, nội dung meta, công thức tính trong `expense.js`; `renderRail` và các chỉ báo ngân sách không bị ảnh hưởng bởi thứ tự DOM.

## 4. Kiểm chứng

Trình duyệt headless (viewport 1280px, đã đăng nhập), 0 lỗi console, 0 request thất bại:

- Lưới 6 cột, cả 6 thẻ có `top = 98` → vẫn một hàng.
- Thứ tự nhãn trả về đúng: `TIỀN MẶT ĐÃ NẠP`, `CHI TIÊU TIỀN MẶT`, `TIỀN MẶT CÒN LẠI`, `CHI TIÊU TK NGÂN HÀNG`, `CHI TIÊU THẺ TÍN DỤNG`, `TỔNG CHI TIÊU (TM + TKNH + TD)`.
- Cờ `kpi--primary`: chỉ thẻ 3 và thẻ 6 là `true`; thẻ 2 là `false`.
- Giá trị: `1.000.000 ₫`, `0 ₫`, `783.700 ₫`, `216.300 ₫`, `0 ₫`, `216.300 ₫` — không đổi.
- Ảnh chụp: `docs/lich_su/anh/2026-12-22_06_kpi-thu-tu-ten-mau.png` — nền xanh ở thẻ 3 và 6, thẻ 2 nền thường, nhãn dài không bị cắt.

## 5. Ghi chú / việc còn lại

- Nhãn `TỔNG CHI TIÊU (TM + TKNH + TD)` giữ nguyên chữ `TM + TKNH + TD` theo yêu cầu trước; chỉ đổi màu nền.
- Dòng meta của thẻ `TIỀN MẶT CÒN LẠI` vẫn bị rút gọn do thẻ hẹp (đã ghi ở mục 145).
- `docs/3.quanlychitieu.md` đã cập nhật thứ tự mới và ghi chú màu.
