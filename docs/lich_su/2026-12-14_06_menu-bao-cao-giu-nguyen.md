# Menu BÁO CÁO giữ nguyên khi bấm menu con (chỉ đổi nội dung)

- **Thời gian:** 2026-12-14 12:15
- **Loại:** Điều chỉnh hành vi UI
- **Tệp liên quan:** `static/pnl-report.js`, `static/cashflow.js`
- **Trạng thái:** Hoàn tất

## Yêu cầu (nguyên văn)

> khi tôi bấm vào các menu con của menu BÁO CÁO, thì menu vẫn giữ nguyên không chuyển sang tên menu là Sổ giao dịch, nói chung menu có sao để vậy giúp tôi

Kèm ảnh: thanh trái đang mở nhóm BÁO CÁO → Cổ phiếu, mục "Báo cáo lời lỗ CP" được tô sáng;
khoanh đỏ mục "Sổ giao dịch" và cả nhóm "Cổ phiếu".

Làm rõ: người dùng chọn **"Giữ nguyên menu, chỉ đổi nội dung"** — bấm mục con chỉ lọc
nội dung bên phải; không đổi mục sáng, không đóng/mở menu, không chuyển trang, không đổi
địa chỉ.

## 1. Nội dung hiện tại (trước khi sửa)

`static/pnl-report.js` — `datMuc()` vừa lọc vừa đổi mục sáng:

```js
  function datMuc(nut) {
    var gt = nut && nut.dataset.status ? nut.dataset.status : '';
    state.status = gt === 'open' || gt === 'closed' ? gt : '';
    $$('[data-status]', $('#status-filter')).forEach(function (x) {
      var laNut = x === nut;
      x.classList.toggle('is-active', laNut);          // menu bị đổi mục sáng
      if (x.tagName === 'A') {
        if (laNut) x.setAttribute('aria-current', 'page');
        else x.removeAttribute('aria-current');
      }
    });
    ...
  }
```

`static/cashflow.js` — bấm mục con gọi `dongBoLocLoai()` (đổi mục sáng trong rail):

```js
    $('#rail-flow-filters').addEventListener('click', function (e) {
      var nut = e.target.closest('[data-flow-filter]');
      if (!nut) return;
      e.preventDefault();
      state.flow = nut.dataset.flowFilter || 'all';
      dongBoLocLoai();          // tô sáng mục khác trong menu trái
      renderTable();
    });
```

## 2. Nội dung sau khi sửa

`static/pnl-report.js`:

```js
    $('#status-filter').addEventListener('click', function (e) {
      var nut = e.target.closest('[data-status]');
      if (!nut) return;
      e.preventDefault();
      locTheo(nut);             // chỉ lọc nội dung
      renderTatCa();
    });
```

```js
  /* Bấm mục con: chỉ lọc nội dung, tuyệt đối không đụng vào menu trái
     (giữ nguyên mục đang sáng, trạng thái mở/đóng, không đổi địa chỉ). */
  function locTheo(nut) {
    var gt = nut && nut.dataset.status ? nut.dataset.status : '';
    state.status = gt === 'open' || gt === 'closed' ? gt : '';

    var dich = nut ? nut.dataset.scroll : '';
    if (dich === 'top') window.scrollTo({ top: 0, behavior: 'smooth' });
    else if (dich) {
      var el = document.querySelector(dich);
      if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }

  /* Chỉ dùng lúc tải trang để đánh dấu mục tương ứng ?status. */
  function danhDauMuc(nut) {
    $$('[data-status]', $('#status-filter')).forEach(function (x) {
      var laNut = x === nut;
      x.classList.toggle('is-active', laNut);
      if (x.tagName === 'A') {
        if (laNut) x.setAttribute('aria-current', 'page');
        else x.removeAttribute('aria-current');
      }
    });
  }
```

`static/cashflow.js`:

```js
    $('#rail-flow-filters').addEventListener('click', function (e) {
      var nut = e.target.closest('[data-flow-filter]');
      if (!nut) return;
      e.preventDefault();
      state.flow = nut.dataset.flowFilter || 'all';
      // Giữ nguyên menu trái: chỉ đồng bộ ô lọc và bảng bên phải.
      $('#flow-select').value = state.flow;
      renderTable();
    });
```

## 3. Thay đổi chi tiết

| Hạng mục | Trước | Sau |
|---|---|---|
| Bấm mục con BÁO CÁO | Mục vừa bấm được tô sáng, mục cũ mất sáng | Menu giữ nguyên, không mục nào đổi |
| Menu mẹ đang mở/đóng | Giữ nguyên (đã đúng) | Giữ nguyên |
| Nội dung bên phải | Lọc theo mục | Lọc theo mục (không đổi) |
| Địa chỉ trang | Không đổi | Không đổi |
| Bấm mục con dòng tiền | Rail đổi mục sáng | Rail giữ nguyên, chỉ đổi ô lọc và bảng |
| Tải trang với `?status=`/`?flow=` | Đánh dấu mục tương ứng | Vẫn đánh dấu lúc tải trang (chỉ một lần) |

## 4. Kiểm chứng

Trình duyệt thật, `/sodautu/bao-cao-loi-lo`:

- Trước khi bấm: mục sáng "Báo cáo lời lỗ CP".
- Bấm "Đang nắm giữ": mục sáng **vẫn là** "Báo cáo lời lỗ CP", menu "Cổ phiếu" vẫn mở,
  địa chỉ không đổi, trang không tải lại.
- Bấm "Đã chốt lời / lỗ": menu không đổi; nội dung đổi rõ rệt — "Tổng vốn đã mua"
  từ 153.512.472 ₫ về 0 ₫, bảng báo "Chưa có mã cổ phiếu nào". Ảnh:
  [`anh/2026-12-14_06_menu-giu-nguyen.png`](anh/2026-12-14_06_menu-giu-nguyen.png)
- Trang dòng tiền: bấm "Rút ra ngoài" → mục sáng trong rail **vẫn là** "Tất cả dòng tiền",
  ô lọc đổi thành `withdraw`, địa chỉ không đổi.
- Không lỗi console.

## 5. Ghi chú / việc còn lại

- Cần `Ctrl + F5` để nạp JS mới.
- Các mục con thuộc **màn hình khác** (đang ở Báo cáo cổ phiếu mà bấm "Tiền vào quỹ",
  hoặc ngược lại) vẫn mở màn hình tương ứng vì dữ liệu không có trên trang hiện tại.
  Nếu muốn ẩn các mục này để bấm mục nào cũng không rời trang, báo lại.
