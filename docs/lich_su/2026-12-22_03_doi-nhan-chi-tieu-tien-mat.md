# Chi tiêu: đổi nhãn thẻ KPI `TIỀN MẶT ĐÃ CHI TIÊU` → `CHI TIÊU TIỀN MẶT`

- **Thời gian:** 2026-12-22 11:16
- **Loại:** Điều chỉnh UI
- **Tệp liên quan:** `templates/quanlychitieu.html`
- **Trạng thái:** Hoàn tất

## Yêu cầu (nguyên văn)

> TIỀN MẶT ĐÃ CHI TIÊU sửa thành CHI TIÊU TIỀN MẶT

(Trong tin nhắn trước đó người dùng có nêu thêm `CHI TIÊU TKNH`, `CHI TIÊU THẺ TD`, `TỔNG CHI TIÊU (TM + TKNH + TD)`; khi được hỏi về cách bố trí, người dùng đã bỏ chọn và chỉ giữ lại nội dung đổi nhãn này. Các nội dung thêm đó **chưa thực hiện**.)

## 1. Nội dung hiện tại (trước khi sửa)

`templates/quanlychitieu.html`, thẻ KPI thứ 2 (dòng 148–155):

```html
        <article class="kpi kpi--primary">
          <div class="kpi__head">
            <div class="kpi__label">TIỀN MẶT ĐÃ CHI TIÊU</div>
            <span class="kpi__icon" aria-hidden="true"><svg class="icon" viewBox="0 0 24 24"><use href="#i-coins"></use></svg></span>
          </div>
          <div class="kpi__value" id="kpi-total-spent">0 ₫</div>
          <div class="kpi__meta" id="kpi-spent-meta">Chưa có khoản chi</div>
        </article>
```

## 2. Nội dung sau khi sửa

```html
        <article class="kpi kpi--primary">
          <div class="kpi__head">
            <div class="kpi__label">CHI TIÊU TIỀN MẶT</div>
            <span class="kpi__icon" aria-hidden="true"><svg class="icon" viewBox="0 0 24 24"><use href="#i-coins"></use></svg></span>
          </div>
          <div class="kpi__value" id="kpi-total-spent">0 ₫</div>
          <div class="kpi__meta" id="kpi-spent-meta">Chưa có khoản chi</div>
        </article>
```

## 3. Thay đổi chi tiết

| Hạng mục | Trước | Sau |
|---|---|---|
| Nhãn thẻ KPI #2 | TIỀN MẶT ĐÃ CHI TIÊU | CHI TIÊU TIỀN MẶT |
| `id` / icon / lớp CSS / giá trị | `kpi-total-spent`, `kpi--primary` | Giữ nguyên |

## 4. Kiểm chứng

- Gọi trực tiếp server đang chạy `http://127.0.0.1:5000/sodautu/chi-tieu/` → `STATUS 200`, HTML trả về:

```html
<div class="kpi__label">TIỀN MẶT ĐÃ NẠP</div>
<div class="kpi__label">CHI TIÊU TIỀN MẶT</div>
<div class="kpi__label">TIỀN MẶT CÒN LẠI</div>
```

- Không cần khởi động lại server: nhờ `TEMPLATES_AUTO_RELOAD=True` đã thêm ở `app.py` (xem mục 142).

## 5. Ghi chú / việc còn lại

- Chỉ đổi chữ trên nhãn; **cách tính số tiền không đổi** (vẫn là tổng mọi khoản chi trong tháng, chưa lọc riêng theo `Ví tiền mặt`).
- Nếu sau này thêm `CHI TIÊU TKNH`, `CHI TIÊU THẺ TD`, `TỔNG CHI TIÊU (TM + TKNH + TD)`, cần làm rõ: thẻ `CHI TIÊU TIỀN MẶT` có lọc riêng `payment_source = 'Ví tiền mặt'` hay vẫn giữ tổng tất cả nguồn.
