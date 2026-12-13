# Mở màn hình Chi tiêu ngay trong trang Sổ đầu tư (giống mục Tiền mặt)

- **Thời gian:** 2026-12-12 23:14
- **Loại:** Điều chỉnh UI + hành vi điều hướng
- **Tệp liên quan:** `templates/sodautu.html`, `templates/quanlychitieu.html`, `static/ledger.css`, `static/ledger.js`, `static/expense.css`, `chitieu.py`, `docs/1.sodautu_quanlydanhmuc.md`, `docs/3.quanlychitieu.md`
- **Trạng thái:** Hoàn tất

## Yêu cầu (nguyên văn)

> khi tôi bấm menu Chi tiêu thì không cần chuyển sang menu khác, bạn làm giống menu Tiền Mặt

Người dùng chọn cách hiểu: **"Hiện ngay trong trang Sổ đầu tư"** — bấm "Chi tiêu" thì nội dung chi tiêu hiện ra ngay trong trang, thanh menu bên trái giữ nguyên, không tải lại trang, giống hệt cách mục "Tiền mặt" đang hoạt động.

## 1. Nội dung hiện tại (trước khi sửa)

`templates/sodautu.html`: mục "Chi tiêu" là một liên kết đi sang trang khác (có mũi tên ↗), nằm cùng nhóm với nút lọc "Tiền mặt":

```html
      <div class="rail__label">Thu chi</div>
      <button class="rail__item" type="button" data-cat="Tiền mặt">
        <span>Tiền mặt</span><span class="rail__count" data-count="Tiền mặt">0</span>
      </button>
      <a class="rail__link" href="{{ url_for('chitieu.trang_chu') }}">Chi tiêu <span aria-hidden="true">↗</span></a>
    </nav>
```

Vùng nội dung chính không có id, không có chỗ để nhúng màn hình khác:

```html
    <main class="main">
```

`static/ledger.js` — click thanh trái chỉ xử lý lọc theo kênh:

```js
    // Rail lọc theo kênh
    $('#rail-categories').addEventListener('click', function (e) {
      var nut = e.target.closest('[data-cat]');
      if (!nut) return;
      var catMoi = nut.dataset.cat;
      if (catMoi === state.cat) { dongRail(); return; }
      if (dangMoFormThem()) { nhacLuuTruocKhiDoi(); return; }
      state.cat = catMoi;
      $$('[data-cat]', $('#rail-categories')).forEach(function (x) { x.classList.toggle('is-active', x === nut); });
      dongRail();
      renderBang();
    });
```

`chitieu.py` — route chỉ render trang đầy đủ:

```python
@bp.route("/")
def trang_chu():
    return render_template("quanlychitieu.html")
```

`templates/quanlychitieu.html` — thân trang và nút quay về không có id:

```html
<body>
```

```html
          <a class="btn btn--ghost" href="{{ url_for('sodautu.trang_chu') }}">
```

## 2. Nội dung sau khi sửa

`templates/sodautu.html` — "Chi tiêu" trở thành nút cùng kiểu với "Tiền mặt", bỏ mũi tên ↗:

```html
      <div class="rail__label">Thu chi</div>
      <button class="rail__item" type="button" data-cat="Tiền mặt">
        <span>Tiền mặt</span><span class="rail__count" data-count="Tiền mặt">0</span>
      </button>
      <button class="rail__item" type="button" data-view="chi-tieu">
        <span>Chi tiêu</span>
      </button>
    </nav>
```

Thêm id cho vùng nội dung và khu vực nhúng iframe (iframe chỉ tải khi bấm lần đầu, nhờ `data-src`):

```html
    <main class="main" id="ledger-main">
```

```html
    </main>

    <!-- Màn hình Chi tiêu hiển thị ngay trong Sổ đầu tư (menu giữ nguyên) -->
    <section class="embed-view" id="chitieu-view" hidden aria-label="Quản lý chi tiêu">
      <iframe id="chitieu-frame" title="Quản lý chi tiêu"
              data-src="{{ url_for('chitieu.trang_chu') }}?embed=1"></iframe>
    </section>
```

`static/ledger.css` — khung nhúng cao bằng màn hình, iframe phủ kín:

```css
/* Màn hình Chi tiêu nhúng trong Sổ đầu tư */
.embed-view {
  flex: 1;
  height: 100vh;
  min-height: 0;
  background: var(--surface);
}

.embed-view iframe {
  display: block;
  width: 100%;
  height: 100%;
  border: 0;
}
```

```css
  .topbar { display: flex; }
  .main { padding: 16px; }
  .embed-view { height: calc(100vh - 56px); }
```

`static/ledger.js` — mở/đóng màn hình nhúng, giữ nguyên thanh trái:

```js
    // Rail: mở màn hình Chi tiêu ngay trong trang / lọc theo kênh
    $('#rail-categories').addEventListener('click', function (e) {
      var nutChiTieu = e.target.closest('[data-view="chi-tieu"]');
      if (nutChiTieu) {
        moChiTieu();
        dongRail();
        return;
      }

      var nut = e.target.closest('[data-cat]');
      if (!nut) return;
      var catMoi = nut.dataset.cat;
      var doiKen = catMoi !== state.cat;
      if (doiKen && dangMoFormThem()) { nhacLuuTruocKhiDoi(); return; }

      veSoDauTu();
      datActiveDanhMuc(nut);
      dongRail();
      if (!doiKen) return;
      state.cat = catMoi;
      renderBang();
    });
```

```js
  /* --------------------- Màn hình Chi tiêu trong trang --------------------- */
  function datActiveDanhMuc(nut) {
    $$('.rail__item', $('#rail-categories')).forEach(function (x) {
      x.classList.toggle('is-active', x === nut);
    });
  }

  function dongBoGiaoDienIframe() {
    var frame = $('#chitieu-frame');
    if (!frame) return;
    var doc;
    try { doc = frame.contentDocument; } catch (e) { return; }
    if (!doc || !doc.documentElement) return;
    if (document.documentElement.getAttribute('data-theme') === 'dark') {
      doc.documentElement.setAttribute('data-theme', 'dark');
    } else {
      doc.documentElement.removeAttribute('data-theme');
    }
  }

  function moChiTieu() {
    var khung = $('#chitieu-view');
    var main = $('#ledger-main');
    var frame = $('#chitieu-frame');
    if (!khung || !main || !frame || !khung.hidden) return;
    if (dangMoFormThem()) { nhacLuuTruocKhiDoi(); return; }

    if (!frame.getAttribute('src')) frame.setAttribute('src', frame.dataset.src);
    main.hidden = true;
    khung.hidden = false;
    datActiveDanhMuc($('[data-view="chi-tieu"]'));
    dongBoGiaoDienIframe();
    try { if (location.hash !== '#chi-tieu') location.hash = 'chi-tieu'; } catch (e) { /* bỏ qua */ }
  }

  function veSoDauTu() {
    var khung = $('#chitieu-view');
    var main = $('#ledger-main');
    if (!khung || !main || khung.hidden) return;
    khung.hidden = true;
    main.hidden = false;
    try { history.replaceState(null, '', location.pathname + location.search); } catch (e) { /* bỏ qua */ }
  }
```

```js
    $('#chitieu-frame').addEventListener('load', dongBoGiaoDienIframe);
    if (window.MutationObserver) {
      new MutationObserver(dongBoGiaoDienIframe).observe(document.documentElement, {
        attributes: true, attributeFilter: ['data-theme']
      });
    }
```

```js
    if (location.hash === '#chi-tieu') moChiTieu();
    window.addEventListener('hashchange', function () {
      if (location.hash === '#chi-tieu') moChiTieu();
      else veSoDauTu();
    });
```

`chitieu.py` — thêm chế độ nhúng:

```python
@bp.route("/")
def trang_chu():
    # ?embed=1: chỉ trả phần nội dung để nhúng vào trang Sổ đầu tư
    return render_template("quanlychitieu.html", embed=request.args.get("embed") == "1")
```

`templates/quanlychitieu.html` — thêm class nhúng và id cho nút quay về:

```html
<body{% if embed %} class="page-embed"{% endif %}>
```

```html
          <a class="btn btn--ghost" id="btn-back-so" href="{{ url_for('sodautu.trang_chu') }}">
```

`static/expense.css` — ẩn phần khung trang khi nhúng:

```css
/* ==========================================================================
   Nhúng vào trang Sổ đầu tư (?embed=1)
   ========================================================================== */
.page-embed .rail,
.page-embed .rail-overlay,
.page-embed .topbar,
.page-embed .theme-pick,
.page-embed #btn-back-so { display: none !important; }

.page-embed .app { display: block; min-height: 0; }
.page-embed .body { display: block; }
.page-embed .main { padding: 20px 24px 28px; }

@media (max-width: 1023px) {
  .page-embed .main { padding: 16px; }
}
```

## 3. Thay đổi chi tiết

| Hạng mục | Trước | Sau |
|---|---|---|
| Kiểu mục "Chi tiêu" ở thanh trái | Liên kết `.rail__link` + mũi tên ↗ | Nút `.rail__item` giống "Tiền mặt" |
| Hành vi khi bấm | Rời trang Sổ đầu tư, tải trang Chi tiêu | Hiện ngay trong trang, không tải lại, thanh trái giữ nguyên |
| Mục đang chọn ở thanh trái | Mục "Chi tiêu" của trang khác | "Chi tiêu" sáng đúng như khi chọn kênh Tiền mặt |
| Quay về sổ giao dịch | Bấm nút "Về sổ giao dịch" ở trang kia | Bấm một kênh bất kỳ (kể cả "Tiền mặt"), hoặc nút Back của trình duyệt |
| Địa chỉ trang | `/sodautu/chi-tieu/` | Giữ trang Sổ đầu tư, gắn `#chi-tieu` |
| Tải dữ liệu | Tải ngay khi mở trang | iframe chỉ tải ở lần bấm đầu tiên |
| Giao diện Sáng/Tối | Trang riêng tự đọc `localStorage` | Đồng bộ từ trang cha qua `MutationObserver`, giữ đúng khi đổi giao diện lúc đang nhúng |
| Khung trang Chi tiêu | Luôn hiện thanh trái + thanh tiêu đề riêng | Ở chế độ nhúng: ẩn thanh trái, thanh tiêu đề, ô chọn giao diện, nút quay về |
| Khoảng đệm nội dung nhúng | — | `20px 24px 28px` (máy tính), `16px` (dưới 1024px), `12px` (dưới 720px) |
| Chiều cao khung nhúng | — | `100vh` (máy tính), `calc(100vh - 56px)` khi có thanh tiêu đề di động |
| Đặc tả `docs/1`, `docs/3` | Mô tả liên kết sang trang Chi tiêu | Mô tả mục Chi tiêu mở trong trang và chế độ `?embed=1` |

## 4. Kiểm chứng

Dựng bản xem trước tĩnh từ chính các template, chạy trình duyệt headless (1360×900 và 390×844):

- **Bấm "Chi tiêu":** `#ledger-main` ẩn, `#chitieu-view` hiện, thanh trái vẫn hiển thị, mục "Chi tiêu" được đánh dấu đang chọn, địa chỉ thành `#chi-tieu`.
- **Trong iframe:** thanh trái và thanh tiêu đề của trang Chi tiêu bị ẩn (`display: none`), nội dung dùng đệm `20px 24px 28px`, có đủ 4 thẻ KPI.
- **Nút Back của trình duyệt:** quay lại sổ giao dịch, bỏ `#chi-tieu`, không còn khung nhúng.
- **Bấm "Tiền mặt" khi đang ở Chi tiêu:** trở về bảng giao dịch, mục "Tiền mặt" sáng.
- **Đổi giao diện Sáng khi đang nhúng:** trang cha và iframe cùng chuyển sáng (`data-theme` bị gỡ, nền `rgb(248, 249, 251)`); đổi lại Tối thì cả hai cùng tối (`rgb(16, 20, 21)`).
- **Khổ 390px:** không tràn ngang (`overflowX = 0`), thanh tiêu đề di động hiện, khung nhúng cao `788px` = `844 − 56`.
- Ảnh chụp thực tế (tối, máy tính và di động) cho thấy nội dung chi tiêu nằm gọn trong vùng làm việc, thanh trái giữ nguyên.
- Lỗi 404 duy nhất trong bản xem trước là do bản tĩnh không có API `/api/data`; trên ứng dụng thật địa chỉ API là tuyệt đối (`window.EXPENSE_GOC`) nên không bị.

## 5. Ghi chú / việc còn lại

- Trang Chi tiêu đầy đủ (`/sodautu/chi-tieu/`) vẫn dùng được như trước, chỉ thêm chế độ `?embed=1`.
- Khi đang mở biểu mẫu thêm giao dịch ở Sổ đầu tư, bấm "Chi tiêu" sẽ nhắc lưu/hủy trước — giữ nguyên quy tắc chống mất dữ liệu đang nhập.
- Nếu sau này cần nhúng thêm màn hình khác (Dòng tiền, Báo cáo), có thể dùng lại khuôn `.embed-view` + `data-src` và cơ chế đồng bộ giao diện đã có.
