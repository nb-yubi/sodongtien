# Dieu chinh tang thong ke menu Co phieu

- **Thoi gian:** 2026-12-18 09:05
- **Loai:** Dieu chinh UI
- **Tep lien quan:** `templates/sodautu.html`, `static/ledger.js`
- **Trang thai:** Hoan tat

## Yeu cau (nguyen van)

> bắt đầu từ đây chúng ta sẽ xử lý menu kênh đầu tư/cổ phiếu khi nào tôi nói thay đổi menu thì lúc đó mới thay đổi
>
> tầng thông kê sẽ điều chỉnh lại như sau:
>
> 1. Tổng vốn đầu tư — Số tiền thực tế đã bỏ ra để mua các mã đang nắm giữ; tổng (giá mua × SL + phí) của các lô còn giữ.
> 2. Giá trị thị trường — Danh mục đáng giá bao nhiêu nếu bán ngay bây giờ; tổng (giá hiện tại × SL đang giữ).
> 3. Lãi/Lỗ chưa chốt — Lãi hoặc lỗ trên giấy của cổ phiếu đang giữ, kèm % bên dưới; Giá trị thị trường − Tổng vốn đầu tư.
> 4. Lãi/Lỗ đã chốt — Lãi hoặc lỗ thực tế từ các lệnh đã bán, đã trừ phí; tổng (tiền bán − giá vốn − phí).
> 5. Tổng lãi/lỗ — Chưa chốt + Đã chốt.

## 1. Nội dung hiện tại (trước khi sửa)

### HTML — `templates/sodautu.html`

```html
      <!-- 5 thẻ KPI (thống kê kênh Tiết kiệm) -->
      <section class="kpi-grid">
        <article class="kpi kpi--primary">
          <div class="kpi__head">
            <div class="kpi__label">Tổng vốn đang gửi</div>
            <span class="kpi__icon" aria-hidden="true"><svg class="icon" viewBox="0 0 24 24"><use href="#i-bank"></use></svg></span>
          </div>
          <div class="kpi__value" id="kpi-von-dang-gui">0 ₫</div>
          <div class="kpi__meta">Các sổ chưa tất toán</div>
        </article>
        <article class="kpi">
          <div class="kpi__head">
            <div class="kpi__label">Tổng vốn đã tất toán</div>
            <span class="kpi__icon" aria-hidden="true"><svg class="icon" viewBox="0 0 24 24"><use href="#i-wallet"></use></svg></span>
          </div>
          <div class="kpi__value" id="kpi-von-da-tat-toan">0 ₫</div>
          <div class="kpi__meta">Vốn gốc của các sổ đã tất toán</div>
        </article>
        <article class="kpi">
          <div class="kpi__head">
            <div class="kpi__label">Lãi chưa tất toán</div>
            <span class="kpi__icon kpi__icon--pos" aria-hidden="true"><svg class="icon" viewBox="0 0 24 24"><use href="#i-trending"></use></svg></span>
          </div>
          <div class="kpi__value kpi__value--pos" id="kpi-lai-chua-tat-toan">0 ₫</div>
          <div class="kpi__meta">Lãi của sổ đang gửi</div>
        </article>
        <article class="kpi">
          <div class="kpi__head">
            <div class="kpi__label">Lãi đã tất toán</div>
            <span class="kpi__icon kpi__icon--pos" aria-hidden="true"><svg class="icon" viewBox="0 0 24 24"><use href="#i-in"></use></svg></span>
          </div>
          <div class="kpi__value kpi__value--pos" id="kpi-lai-da-tat-toan">0 ₫</div>
          <div class="kpi__meta">Lãi của sổ đã tất toán</div>
        </article>
        <article class="kpi">
          <div class="kpi__head">
            <div class="kpi__label">Tổng lãi thực lãnh</div>
            <span class="kpi__icon kpi__icon--pos" aria-hidden="true"><svg class="icon" viewBox="0 0 24 24"><use href="#i-coins"></use></svg></span>
          </div>
          <div class="kpi__value kpi__value--pos" id="kpi-tong-lai-thuc-lanh">0 ₫</div>
          <div class="kpi__meta">Đã tất toán + chưa tất toán</div>
        </article>
      </section>
```

### CSS — `static/ledger.css`

```css
.kpi__value--pos { color: var(--success); }
.kpi--primary .kpi__value--pos { color: var(--secondary-container); }

.pos { color: var(--success); }
.neg { color: var(--error); }
```

## 2. Nội dung sau khi sửa

### HTML — `templates/sodautu.html`

```html
      <!-- Tầng thống kê: nội dung 5 thẻ thay đổi theo kênh đang chọn. -->
      <section class="kpi-grid" id="investment-kpi-grid">
        <article class="kpi kpi--primary" data-kpi-card="1"
          data-savings-title="Tổng vốn đang gửi của các sổ chưa tất toán."
          data-stock-title="Số tiền thực tế đã bỏ ra cho cổ phiếu đang giữ. Tính theo giá vốn bình quân gia quyền đã gồm phí mua, nhân số lượng còn giữ.">
          <div class="kpi__head">
            <div class="kpi__label" data-kpi-label data-savings-label="Tổng vốn đang gửi" data-stock-label="Tổng vốn đầu tư">Tổng vốn đang gửi</div>
            <span class="kpi__icon" aria-hidden="true"><svg class="icon" viewBox="0 0 24 24"><use href="#i-bank"></use></svg></span>
          </div>
          <div class="kpi__value" id="kpi-von-dang-gui" data-kpi-value="1">0 ₫</div>
          <div class="kpi__meta" data-kpi-meta="1" data-savings-meta="Các sổ chưa tất toán" data-stock-meta="Giá vốn BQ (gồm phí mua) × SL đang giữ">Các sổ chưa tất toán</div>
        </article>
        <article class="kpi" data-kpi-card="2"
          data-savings-title="Vốn gốc của các sổ đã tất toán."
          data-stock-title="Tổng giá trị thị trường hiện tại của các cổ phiếu đang nắm giữ.">
          <div class="kpi__head">
            <div class="kpi__label" data-kpi-label data-savings-label="Tổng vốn đã tất toán" data-stock-label="Giá trị thị trường">Tổng vốn đã tất toán</div>
            <span class="kpi__icon" aria-hidden="true"><svg class="icon" viewBox="0 0 24 24"><use href="#i-wallet"></use></svg></span>
          </div>
          <div class="kpi__value" id="kpi-von-da-tat-toan" data-kpi-value="2">0 ₫</div>
          <div class="kpi__meta" data-kpi-meta="2" data-savings-meta="Vốn gốc của các sổ đã tất toán" data-stock-meta="Giá hiện tại × SL đang giữ">Vốn gốc của các sổ đã tất toán</div>
        </article>
        <article class="kpi" data-kpi-card="3"
          data-savings-title="Lãi thực lãnh của các sổ chưa tất toán."
          data-stock-title="Lãi hoặc lỗ chưa chốt trên các cổ phiếu đang giữ: Giá trị thị trường trừ Tổng vốn đầu tư.">
          <div class="kpi__head">
            <div class="kpi__label" data-kpi-label data-savings-label="Lãi chưa tất toán" data-stock-label="Lãi/Lỗ chưa chốt">Lãi chưa tất toán</div>
            <span class="kpi__icon kpi__icon--pos" aria-hidden="true"><svg class="icon" viewBox="0 0 24 24"><use href="#i-trending"></use></svg></span>
          </div>
          <div class="kpi__value kpi__value--pos" id="kpi-lai-chua-tat-toan" data-kpi-value="3">0 ₫</div>
          <div class="kpi__meta" data-kpi-meta="3" data-savings-meta="Lãi của sổ đang gửi" data-stock-meta="Giá trị thị trường − Tổng vốn đầu tư">Lãi của sổ đang gửi</div>
        </article>
        <article class="kpi" data-kpi-card="4"
          data-savings-title="Lãi thực lãnh của các sổ đã tất toán."
          data-stock-title="Lãi hoặc lỗ thực tế từ các lệnh bán, sau khi trừ giá vốn và phí giao dịch.">
          <div class="kpi__head">
            <div class="kpi__label" data-kpi-label data-savings-label="Lãi đã tất toán" data-stock-label="Lãi/Lỗ đã chốt">Lãi đã tất toán</div>
            <span class="kpi__icon kpi__icon--pos" aria-hidden="true"><svg class="icon" viewBox="0 0 24 24"><use href="#i-in"></use></svg></span>
          </div>
          <div class="kpi__value kpi__value--pos" id="kpi-lai-da-tat-toan" data-kpi-value="4">0 ₫</div>
          <div class="kpi__meta" data-kpi-meta="4" data-savings-meta="Lãi của sổ đã tất toán" data-stock-meta="Σ (tiền bán − giá vốn − phí)">Lãi của sổ đã tất toán</div>
        </article>
        <article class="kpi" data-kpi-card="5"
          data-savings-title="Tổng lãi thực lãnh của các sổ đã tất toán và chưa tất toán."
          data-stock-title="Tổng lãi/lỗ toàn danh mục: Lãi/Lỗ chưa chốt cộng Lãi/Lỗ đã chốt.">
          <div class="kpi__head">
            <div class="kpi__label" data-kpi-label data-savings-label="Tổng lãi thực lãnh" data-stock-label="Tổng lãi/lỗ">Tổng lãi thực lãnh</div>
            <span class="kpi__icon kpi__icon--pos" aria-hidden="true"><svg class="icon" viewBox="0 0 24 24"><use href="#i-coins"></use></svg></span>
          </div>
          <div class="kpi__value kpi__value--pos" id="kpi-tong-lai-thuc-lanh" data-kpi-value="5">0 ₫</div>
          <div class="kpi__meta" data-kpi-meta="5" data-savings-meta="Đã tất toán + chưa tất toán" data-stock-meta="Chưa chốt + Đã chốt">Đã tất toán + chưa tất toán</div>
        </article>
      </section>
```

### CSS — `static/ledger.css` (không đổi)

```css
.kpi__value--pos { color: var(--success); }
.kpi--primary .kpi__value--pos { color: var(--secondary-container); }

.pos { color: var(--success); }
.neg { color: var(--error); }
```

## 3. Thay đổi chi tiết

| Hạng mục | Trước | Sau |
|---|---|---|
| Thẻ 1–5 khi chọn Cổ phiếu | Nội dung KPI Tiết kiệm | Tổng vốn đầu tư, Giá trị thị trường, Lãi/Lỗ chưa chốt, Lãi/Lỗ đã chốt, Tổng lãi/lỗ |
| Giá vốn đang giữ | Chưa có KPI | Giá vốn bình quân gia quyền gồm phí mua, phân bổ theo lượng còn giữ theo thứ tự ngày giao dịch |
| Lãi/lỗ đã chốt | Chưa có KPI ở tầng này | Theo `Giá vốn TB` của lệnh bán, trừ phí bán |
| Thiếu dữ liệu | Chưa thể hiện | Hiện `—` cho giá trị không tính đủ do thiếu giá thị trường hoặc giá vốn lệnh bán |
| Phạm vi | Tầng thống kê Tiết kiệm | Chỉ nội dung tầng thống kê khi chọn Kênh đầu tư > Cổ phiếu; giữ nguyên khu vực menu, tra tìm và thao tác |

## 4. Kiểm chứng

- `node --check static/ledger.js` đạt.
- `git diff --check` đạt.
- Kiểm thử hàm thống kê với mua/bán, mua lại sau khi bán, thiếu giá thị trường và thiếu giá vốn.

## 5. Ghi chú / việc còn lại

- Không thay đổi CSS, menu, tầng tra tìm hoặc tầng thao tác.
- Tổng vốn còn giữ dùng bình quân gia quyền theo giao dịch thời gian; lãi đã chốt dùng `ref_price` (Giá vốn TB) được lưu trên lệnh bán.
