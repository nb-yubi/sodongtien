# Sửa Nguồn tiền không hiện khoản rút mới từ Cổ phiếu

- **Thời gian:** 2026-12-21 09:48
- **Loại:** Sửa lỗi UI / Đồng bộ dữ liệu
- **Tệp liên quan:** `static/ledger.js`, `static/cashflow.js`, `templates/sodautu.html`, `templates/quanlydongtien.html`
- **Trạng thái:** Hoàn tất

## Yêu cầu (nguyên văn)

> kiểm tra xem sao tôi rút 500000 từ cổ phiểu nhưng nguồn tiền không có thêm vô nguồn tiền

## 1. Nguyên nhân

Đối chiếu Supabase: khi rút 500.000 ₫ từ Cổ phiếu, backend đã ghi đủ 2 dòng và API Nguồn tiền (`cash.doc_su_kien`) trả về đúng sự kiện:

- `investment_transactions`: dòng `Cổ phiếu / Rút tiền` 500.000 ₫ (`linked_cash_flow_id = ce03b439…`).
- `investment_transactions`: dòng `Tiền mặt / Nạp tiền` 500.000 ₫, `cash_source = Từ Cổ Phiếu`.
- `cash_flow_transactions`: metadata `inflow` 500.000 ₫.

Lỗi nằm ở giao diện: iframe Nguồn tiền chỉ được gán `src` **một lần** khi mở lần đầu (`if (!frame.getAttribute('src'))`). Nếu người dùng đã mở Nguồn tiền trước đó rồi quay lại Cổ phiếu rút tiền, khi mở lại Nguồn tiền iframe không tải lại dữ liệu nên vẫn hiển thị bảng cũ (không có khoản 500.000 ₫ mới).

Ngoài ra, sau khi lưu giao dịch ở Sổ đầu tư, trang cha cũng không báo cho iframe Nguồn tiền nạp lại dữ liệu.

## 2. Nội dung trước khi sửa

`static/ledger.js`:

```javascript
  function moNguonTien() {
    ...
    if (!frame.getAttribute('src')) frame.setAttribute('src', frame.dataset.src);
    main.hidden = true;
    ...
  }
```

`static/cashflow.js`:

```javascript
  document.addEventListener('DOMContentLoaded', function () {
    ganSuKien();
    dongBoCheDo();
    nap();
  });
```

## 3. Nội dung sau khi sửa

- `static/ledger.js`: thêm `baoNguonTienNapLai()` gửi `postMessage({ type: 'refresh-source-money' })` vào iframe; gọi sau mỗi lần `nap()` (sau thêm/sửa/xóa) và mỗi lần mở lại Nguồn tiền.
- `static/cashflow.js`: lắng nghe `refresh-source-money` để gọi `nap()` tải lại `/api/data` và vẽ lại bảng, KPI.

`static/ledger.js`:

```javascript
      renderTatCa();
      baoNguonTienNapLai();
      if (state.cat === 'Cổ phiếu') return napGiaPhienTruoc();
```

```javascript
  function baoNguonTienNapLai() {
    var frame = $('#nguon-tien-frame');
    if (!frame || !frame.getAttribute('src')) return;
    try {
      if (frame.contentWindow) frame.contentWindow.postMessage({ type: 'refresh-source-money' }, '*');
    } catch (e) { /* bỏ qua */ }
  }
```

```javascript
    if (!frame.getAttribute('src')) frame.setAttribute('src', frame.dataset.src);
    else baoNguonTienNapLai();
```

`static/cashflow.js`:

```javascript
  document.addEventListener('DOMContentLoaded', function () {
    ganSuKien();
    dongBoCheDo();
    nap();
    window.addEventListener('message', function (event) {
      if (!event.data || event.data.type !== 'refresh-source-money') return;
      nap();
    });
  });
```

`templates/sodautu.html`:

```html
data-src="{{ url_for('cash.trang_chu') }}?embed=1&v=202612210948"></iframe>
...
<script src="{{ url_for('static', filename='ledger.js') }}?v=202612210948"></script>
```

`templates/quanlydongtien.html`:

```html
<script src="{{ url_for('static', filename='cashflow.js') }}?v=202612210948"></script>
```

## 4. Kiểm chứng

- `node --check static/ledger.js`, `node --check static/cashflow.js` — không lỗi.
- `.\\WPy64-3.13.12.0\\python\\python.exe -m unittest discover -s tests` — 22/22 test đạt.
- Gọi trực tiếp `cash.doc_su_kien()` xác nhận có dòng `Tiền mặt / Nạp tiền 500.000 ₫`, nguồn `Từ Cổ Phiếu`, `origin = investment`.
