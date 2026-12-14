# Thêm menu mẹ sổ xuống trong mục BÁO CÁO (Cổ phiếu, Quản lý dòng tiền)

- **Thời gian:** 2026-12-14 11:15
- **Loại:** Điều chỉnh UI
- **Tệp liên quan:** `static/ledger.css`, `static/rail-nav.js` (mới),
  `static/pnl-report.js`, `static/cashflow.js`,
  `templates/sodautu.html`, `templates/baocaoloilocophieu.html`,
  `templates/quanlydongtien.html`, `templates/quanlychitieu.html`
- **Trạng thái:** Hoàn tất

> Cập nhật sau đó: hành vi đổi địa chỉ `?status=...`/`?flow=...` đã được bỏ để menu con
> lọc tại chỗ — xem [36](2026-12-14_04_menu-con-loc-tai-cho.md).

## Yêu cầu (nguyên văn)

> Trong mục BÁO CÁO:
> Điều chỉnh như sau:
> 1.Thêm mục menu mẹ là: Cổ Phiếu, trong menu này sẽ có 4 menu con là
> Báo Cáo Lời Lỗ CP
> Tất Cả Các Vị Thế
> Đang Nắm Giữ
> Đã Chốt Lời/Lỗ
>
> 2.Thêm mục menu mẹ là : Quản Lý Dòng Tiền, trong menu này sẽ có 4 menu con là
> Tiền Vào Quỹ
> Tái Đầu Tư
> Rút Ra Ngoài
>
> Chú ý là tất cả các menu nếu chọn là menu mẹ thì menu con sẽ sổ xuống, không hiển thị mở sang menu khác

Làm rõ: mục thứ 4 của "Quản Lý Dòng Tiền" là **Tất Cả Dòng Tiền** (người dùng chọn
"Thêm Tất Cả Dòng Tiền").

## 1. Nội dung hiện tại (trước khi sửa)

Trang Báo cáo lời lỗ — khối thanh điều hướng trái:

```html
    <nav class="rail__group">
      <div class="rail__label">Màn hình</div>
      <a class="rail__link" href="{{ url_for('sodautu.trang_chu') }}">Sổ giao dịch <span aria-hidden="true">→</span></a>
      <a class="rail__link is-active" href="{{ url_for('sodautu.bao_cao_loi_lo') }}" aria-current="page">Báo cáo lời lỗ CP</a>
      <a class="rail__link" href="{{ url_for('cash.trang_chu') }}">Quản lý dòng tiền <span aria-hidden="true">→</span></a>
      <a class="rail__link" href="{{ url_for('chitieu.trang_chu') }}">Chi tiêu <span aria-hidden="true">↗</span></a>
    </nav>

    <nav class="rail__group" id="status-filter" aria-label="Lọc theo trạng thái vị thế">
      <div class="rail__label">Trạng thái vị thế</div>
      <button class="rail__item is-active" type="button" data-status="">
        <span>Tất cả mã</span><span class="rail__count" data-count="all">0</span>
      </button>
      <button class="rail__item" type="button" data-status="open">
        <span>Đang nắm giữ</span><span class="rail__count" data-count="open">0</span>
      </button>
      <button class="rail__item" type="button" data-status="closed">
        <span>Đã chốt lời / lỗ</span><span class="rail__count" data-count="closed">0</span>
      </button>
    </nav>
```

Trang Dòng tiền có nhóm "Loại dòng tiền" tương tự (`#rail-flow-filters`), trang
Sổ giao dịch có nhóm Báo cáo 2 link phẳng, trang Chi tiêu chỉ có nhóm "Màn hình".

Trước khi sửa: không có menu mẹ, không có menu con, không có kiểu "sổ xuống".

## 2. Nội dung sau khi sửa

Markup dùng chung (ví dụ trang Báo cáo lời lỗ):

```html
    <nav class="rail__group" aria-label="Báo cáo">
      <div class="rail__label">Báo cáo</div>

      <div class="rail__nav" data-rail-nav>
        <button class="rail__parent" type="button" data-rail-parent aria-expanded="true" aria-controls="rail-con-co-phieu">
          <span>Cổ phiếu</span>
          <span class="rail__chev" aria-hidden="true"></span>
        </button>
        <div class="rail__children is-open" id="rail-con-co-phieu" data-rail-children>
          <a class="rail__link rail__link--sub" href="{{ url_for('sodautu.bao_cao_loi_lo') }}">Báo cáo lời lỗ CP</a>
          <div id="status-filter">
            <a class="rail__link rail__link--sub is-active" data-status="" href="{{ url_for('sodautu.bao_cao_loi_lo') }}" aria-current="page">Tất cả các vị thế <span class="rail__count" data-count="all">0</span></a>
            <a class="rail__link rail__link--sub" data-status="open" href="{{ url_for('sodautu.bao_cao_loi_lo', status='open') }}">Đang nắm giữ <span class="rail__count" data-count="open">0</span></a>
            <a class="rail__link rail__link--sub" data-status="closed" href="{{ url_for('sodautu.bao_cao_loi_lo', status='closed') }}">Đã chốt lời / lỗ <span class="rail__count" data-count="closed">0</span></a>
          </div>
        </div>
      </div>

      <div class="rail__nav" data-rail-nav>
        <button class="rail__parent" type="button" data-rail-parent aria-expanded="false" aria-controls="rail-con-dong-tien">
          <span>Quản lý dòng tiền</span>
          <span class="rail__chev" aria-hidden="true"></span>
        </button>
        <div class="rail__children" id="rail-con-dong-tien" data-rail-children>
          <a class="rail__link rail__link--sub" href="{{ url_for('cash.trang_chu') }}">Tất cả dòng tiền</a>
          <a class="rail__link rail__link--sub" href="{{ url_for('cash.trang_chu', flow='inflow') }}">Tiền vào quỹ</a>
          <a class="rail__link rail__link--sub" href="{{ url_for('cash.trang_chu', flow='reinvest') }}">Tái đầu tư</a>
          <a class="rail__link rail__link--sub" href="{{ url_for('cash.trang_chu', flow='withdraw') }}">Rút ra ngoài</a>
        </div>
      </div>
    </nav>
```

Trang Dòng tiền: các link con mang thêm `data-flow-filter="all|inflow|reinvest|withdraw"`,
bọc trong `#rail-flow-filters` (giữ nguyên id cũ để `cashflow.js` cập nhật số đếm),
menu mẹ "Quản lý dòng tiền" mở sẵn và hiển thị tổng số khoản (`#rail-flow-count`).

CSS mới (`static/ledger.css`, thêm sau `.rail__link:hover`):

```css
/* --- Menu mẹ sổ xuống (accordion) --- */
.rail__nav { display: flex; flex-direction: column; gap: 2px; }

.rail__parent {
  display: flex; align-items: center; gap: 8px; width: 100%;
  padding: 8px 10px; border: 1px solid transparent; border-radius: var(--r-sm);
  background: none; font-family: var(--font-body); font-size: 13px; font-weight: 600;
  color: var(--on-surface); text-align: left; cursor: pointer;
  transition: background var(--t-fast), color var(--t-fast);
}
.rail__parent:hover { background: var(--surface-low); }
.rail__parent > span:first-child { flex: 1 1 auto; min-width: 0; }

.rail__chev {
  width: 7px; height: 7px; flex: 0 0 auto; margin-right: 4px;
  border-right: 1.5px solid currentColor; border-bottom: 1.5px solid currentColor;
  transform: rotate(45deg); transition: transform var(--t-fast);
}
.rail__parent[aria-expanded="true"] .rail__chev { transform: rotate(-135deg); }

.rail__children {
  display: none; flex-direction: column; gap: 2px;
  margin: 2px 0 6px 10px; padding-left: 8px;
  border-left: 1px solid var(--outline-variant);
}
.rail__children.is-open { display: flex; }
.rail__children > div { display: flex; flex-direction: column; gap: 2px; min-width: 0; }

.rail__link--sub { padding: 6px 8px; font-size: 12.5px; }
.rail__link--sub.is-active { background: var(--surface-container); color: var(--primary); font-weight: 600; }
.rail__children .rail__link--sub span[aria-hidden="true"] { display: none; }
```

JavaScript mới `static/rail-nav.js`: bấm menu mẹ thì đóng các menu mẹ khác rồi bật/tắt
đúng khung con của nó (accordion, sổ xuống tại chỗ); menu nào chứa mục đang mở thì
tự mở sẵn.

```js
  function ganSuKien() {
    var nutMe = Array.prototype.slice.call(document.querySelectorAll('[data-rail-parent]'));
    nutMe.forEach(function (nut) {
      nut.addEventListener('click', function () {
        var dangMo = nut.getAttribute('aria-expanded') === 'true';
        nutMe.forEach(function (khac) { if (khac !== nut) moMenu(khac, false); });
        moMenu(nut, !dangMo);
      });
    });
    nutMe.forEach(function (nut) {
      var khung = document.getElementById(nut.getAttribute('aria-controls'));
      if (khung && khung.querySelector('.is-active, [aria-current="page"]')) moMenu(nut, true);
    });
  }
```

`pnl-report.js` — đọc `?status=open|closed` khi tải trang, đổi `is-active`/`aria-current`
và `history.replaceState` khi bấm mục con:

```js
  function datTrangThai(gt) {
    state.status = gt === 'open' || gt === 'closed' ? gt : '';
    $$('[data-status]', $('#status-filter')).forEach(function (x) {
      var laNut = (x.dataset.status || '') === state.status;
      x.classList.toggle('is-active', laNut);
      if (x.tagName === 'A') {
        if (laNut) x.setAttribute('aria-current', 'page');
        else x.removeAttribute('aria-current');
      }
    });
    try {
      var u = new URL(location.href);
      if (state.status) u.searchParams.set('status', state.status);
      else u.searchParams.delete('status');
      history.replaceState(null, '', u.toString());
    } catch (err) { /* bỏ qua */ }
  }
```

`cashflow.js` — tương tự với `?flow=inflow|reinvest|withdraw` và `data-flow-filter`.

## 3. Thay đổi chi tiết

| Hạng mục | Trước | Sau |
|---|---|---|
| Mục "Báo cáo" | 2 link phẳng | 2 menu mẹ có thể sổ xuống |
| "Cổ phiếu" | Không có | 4 mục con: Báo cáo lời lỗ CP, Tất cả các vị thế, Đang nắm giữ, Đã chốt lời / lỗ |
| "Quản lý dòng tiền" | 1 link phẳng | 4 mục con: Tất cả dòng tiền, Tiền vào quỹ, Tái đầu tư, Rút ra ngoài |
| Bấm menu mẹ | — | Menu con sổ xuống ngay bên dưới, mũi tên xoay; mở menu này thì menu kia tự đóng |
| Lọc trạng thái vị thế | Nút trong nhóm riêng "Trạng thái vị thế" | Nằm trong menu con "Cổ phiếu" (giữ số đếm) |
| Lọc loại dòng tiền | Nút trong nhóm riêng "Loại dòng tiền" | Nằm trong menu con "Quản lý dòng tiền" (giữ số đếm) |
| Đường dẫn chia sẻ | Không đổi được bằng URL | `?status=open|closed`, `?flow=inflow|reinvest|withdraw` |
| Mobile | — | Menu con sổ xuống trong rail trượt, không mở ngang |

## 4. Kiểm chứng

Trình duyệt thật (Chromium headless), đăng nhập bằng phiên thử:

1. `/sodautu/bao-cao-loi-lo`: 2 menu mẹ đúng tên; "Cổ phiếu" mở sẵn với 4 mục con,
   "Quản lý dòng tiền" đóng. Bấm "Cổ phiếu" → `aria-expanded="false"`, bấm lại → mở;
   menu kia vẫn đóng.
2. Bấm "Đang nắm giữ" → thanh địa chỉ thành `?status=open`, mục này được tô sáng,
   menu mẹ vẫn mở, danh sách lọc đúng, không lỗi console.
3. `/sodautu/dong-tien?flow=inflow`: "Quản lý dòng tiền" mở sẵn, "Tiền vào quỹ" được
   tô sáng, ô lọc `#flow-select` = `inflow`.
4. `/sodautu/`: bấm "Cổ phiếu" → 4 mục con hiện ra, "Quản lý dòng tiền" vẫn đóng.
5. `/sodautu/chi-tieu/`: có đủ 2 menu mẹ, không lỗi.
6. Không có lỗi JS, không có request lỗi ở cả 4 màn hình.

Ảnh: [`anh/2026-12-14_03_menu-bao-cao.png`](anh/2026-12-14_03_menu-bao-cao.png),
[`anh/2026-12-14_03_menu-dong-tien.png`](anh/2026-12-14_03_menu-dong-tien.png),
[`anh/2026-12-14_03_menu-so-giao-dich.png`](anh/2026-12-14_03_menu-so-giao-dich.png)

## 5. Ghi chú / việc còn lại

- Cần `Ctrl + F5` để nạp `ledger.css` và `rail-nav.js` mới.
- Đã khởi động lại máy chủ Flask một lần để nạp lại template (template bị cache khi
  không bật chế độ debug).
- "Báo cáo lời lỗ CP" và "Tất cả các vị thế" cùng trỏ về trang báo cáo không lọc;
  mục thứ hai được đánh dấu đang chọn và giữ số đếm mã.
