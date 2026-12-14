# Menu con lọc tại chỗ, không tải lại trang và không đổi địa chỉ

- **Thời gian:** 2026-12-14 11:30
- **Loại:** Sửa lỗi / điều chỉnh hành vi UI
- **Tệp liên quan:** `static/pnl-report.js`, `static/cashflow.js`,
  `templates/baocaoloilocophieu.html`
- **Trạng thái:** Hoàn tất

## Yêu cầu (nguyên văn)

> khi tôi nhấn vô menu con thì bạn đừng điều hướng sang menu khác nhau

Làm rõ: người dùng chọn **"Lọc tại chỗ, không tải lại trang"** — bấm menu con chỉ lọc
danh sách đang xem, giữ nguyên màn hình, không đổi địa chỉ trang.

## 1. Nội dung hiện tại (trước khi sửa)

`static/pnl-report.js`:

```js
    $('#status-filter').addEventListener('click', function (e) {
      var nut = e.target.closest('[data-status]');
      if (!nut) return;
      e.preventDefault();
      datTrangThai(nut.dataset.status);
      dongRail();          // đóng thanh điều hướng (trên mobile)
      renderTatCa();
    });
```

```js
  function datTrangThai(gt) {
    state.status = gt === 'open' || gt === 'closed' ? gt : '';
    $$('[data-status]', $('#status-filter')).forEach(function (x) {
      var laNut = (x.dataset.status || '') === state.status;
      x.classList.toggle('is-active', laNut);
      ...
    });
    try {
      var u = new URL(location.href);
      if (state.status) u.searchParams.set('status', state.status);
      else u.searchParams.delete('status');
      history.replaceState(null, '', u.toString());   // đổi địa chỉ trang
    } catch (err) { /* bỏ qua */ }
  }
```

`static/cashflow.js` cũng đổi `?flow=...` bằng `history.replaceState` và gọi `dongRail()`.

`templates/baocaoloilocophieu.html`: mục "Báo cáo lời lỗ CP" nằm **ngoài** `#status-filter`,
không có `data-status` nên bấm vào là trình duyệt tải lại cả trang; sau khi tải lại thì mục
đang chọn lại là "Tất cả các vị thế" — đúng hiện tượng "nhảy sang menu khác".

## 2. Nội dung sau khi sửa

`static/pnl-report.js`:

```js
    $('#status-filter').addEventListener('click', function (e) {
      var nut = e.target.closest('[data-status]');
      if (!nut) return;
      e.preventDefault();            // không điều hướng, không tải lại
      datMuc(nut);
      renderTatCa();
    });
```

```js
  /* Chọn mục con: lọc tại chỗ, không tải lại trang và không đổi địa chỉ. */
  function datMuc(nut) {
    var gt = nut && nut.dataset.status ? nut.dataset.status : '';
    state.status = gt === 'open' || gt === 'closed' ? gt : '';
    $$('[data-status]', $('#status-filter')).forEach(function (x) {
      var laNut = x === nut;
      x.classList.toggle('is-active', laNut);
      if (x.tagName === 'A') {
        if (laNut) x.setAttribute('aria-current', 'page');
        else x.removeAttribute('aria-current');
      }
    });

    var dich = nut ? nut.dataset.scroll : '';
    if (dich === 'top') window.scrollTo({ top: 0, behavior: 'smooth' });
    else if (dich) {
      var el = document.querySelector(dich);
      if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }
```

```js
  document.addEventListener('DOMContentLoaded', function () {
    ganSuKien();
    var gt = new URLSearchParams(location.search).get('status');
    datMuc(gt ? $('#status-filter [data-status="' + gt + '"]') : $('#status-filter [data-status=""]'));
    nap();
  });
```

`templates/baocaoloilocophieu.html` — đưa "Báo cáo lời lỗ CP" vào trong `#status-filter`
và gắn hành vi cuộn tại chỗ:

```html
          <div id="status-filter">
            <a class="rail__link rail__link--sub is-active" data-status="" data-scroll="top" href="{{ url_for('sodautu.bao_cao_loi_lo') }}" aria-current="page">Báo cáo lời lỗ CP</a>
            <a class="rail__link rail__link--sub" data-status="" data-scroll="#report-table" href="{{ url_for('sodautu.bao_cao_loi_lo') }}">Tất cả các vị thế <span class="rail__count" data-count="all">0</span></a>
            <a class="rail__link rail__link--sub" data-status="open" href="{{ url_for('sodautu.bao_cao_loi_lo', status='open') }}">Đang nắm giữ <span class="rail__count" data-count="open">0</span></a>
            <a class="rail__link rail__link--sub" data-status="closed" href="{{ url_for('sodautu.bao_cao_loi_lo', status='closed') }}">Đã chốt lời / lỗ <span class="rail__count" data-count="closed">0</span></a>
          </div>
```

`static/cashflow.js`: bỏ `history.replaceState`, bỏ `dongRail()` khi bấm mục con.

## 3. Thay đổi chi tiết

| Hạng mục | Trước | Sau |
|---|---|---|
| Bấm "Báo cáo lời lỗ CP" | Tải lại cả trang | Hiện toàn bộ báo cáo, cuộn lên đầu, không tải lại |
| Bấm "Tất cả các vị thế" | Tải lại trang + mất trạng thái | Hiện tất cả vị thế, cuộn tới bảng, không tải lại |
| Bấm "Đang nắm giữ" / "Đã chốt lời / lỗ" | Đổi `?status=...`, đóng rail trên mobile | Lọc ngay, không đổi địa chỉ, rail giữ nguyên |
| Bấm mục dòng tiền | Đổi `?flow=...`, đóng rail | Lọc ngay, không đổi địa chỉ, rail giữ nguyên |
| Mục đang chọn | Có thể nhảy sang mục khác sau khi tải lại | Giữ đúng mục vừa bấm |

## 4. Kiểm chứng

Trình duyệt thật, mở `/sodautu/bao-cao-loi-lo?status=closed` rồi bấm lần lượt 4 mục con:

| Bấm | Mục sáng sau khi bấm | Địa chỉ đổi? | Còn nguyên trang? |
|---|---|---|---|
| Báo cáo lời lỗ CP | Báo cáo lời lỗ CP | Không | Có |
| Tất cả các vị thế | Tất cả các vị thế | Không | Có |
| Đang nắm giữ | Đang nắm giữ | Không | Có |
| Đã chốt lời / lỗ | Đã chốt lời / lỗ | Không | Có |

Trang dòng tiền: bấm "Rút ra ngoài" → mục sáng "Rút ra ngoài", ô lọc = `withdraw`,
địa chỉ không đổi, không tải lại trang. Không có lỗi console.

## 5. Ghi chú / việc còn lại

- Cần `Ctrl + F5` để nạp JS mới.
- Các mục con thuộc **màn hình khác** (ví dụ đang ở Báo cáo cổ phiếu mà bấm "Tiền vào
  quỹ") vẫn mở màn hình dòng tiền, vì dữ liệu dòng tiền không có trên trang báo cáo.
  Nếu muốn ẩn hẳn các mục này để chỉ còn mục lọc được tại chỗ, chỉ cần báo lại.
- Đã khởi động lại máy chủ Flask để nạp template mới (template bị cache khi không bật debug).
