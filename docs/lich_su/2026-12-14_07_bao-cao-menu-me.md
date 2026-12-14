# BÁO CÁO thành menu mẹ, Cổ phiếu và Dòng tiền là menu con

- **Thời gian:** 2026-12-14 12:40
- **Loại:** Điều chỉnh UI
- **Tệp liên quan:** `templates/sodautu.html`, `templates/baocaoloilocophieu.html`,
  `templates/quanlydongtien.html`, `templates/quanlychitieu.html`,
  `static/ledger.css`, `static/pnl-report.js`, `static/cashflow.js`
- **Trạng thái:** Hoàn tất

## Yêu cầu (nguyên văn)

> điều chỉnh menu BÁO CÁO là menu mẹ, Cổ Phiếu và Dòng Tiền là menu con và và cách menu hiển thị cũng làm giống như menu Tiền mặt

Làm rõ: người dùng chọn **"Chỉ 2 mục con Cổ phiếu, Dòng tiền"** — bỏ 4 mục lọc cũ khỏi
menu, hai mục con hiển thị dạng nút giống mục "Tiền mặt".

## 1. Nội dung hiện tại (trước khi sửa)

Mục BÁO CÁO gồm 2 menu mẹ lồng nhau, bên trong là các link nhỏ:

```html
    <nav class="rail__group" aria-label="Báo cáo">
      <div class="rail__label">Báo cáo</div>

      <div class="rail__nav" data-rail-nav>
        <button class="rail__parent" type="button" data-rail-parent aria-expanded="true" aria-controls="rail-con-co-phieu">
          <span>Cổ phiếu</span>
          <span class="rail__chev" aria-hidden="true"></span>
        </button>
        <div class="rail__children is-open" id="rail-con-co-phieu" data-rail-children>
          <div id="status-filter">
            <a class="rail__link rail__link--sub is-active" data-status="" data-scroll="top" href="...">Báo cáo lời lỗ CP</a>
            <a class="rail__link rail__link--sub" data-status="" data-scroll="#report-table" href="...">Tất cả các vị thế ...</a>
            <a class="rail__link rail__link--sub" data-status="open" href="...">Đang nắm giữ ...</a>
            <a class="rail__link rail__link--sub" data-status="closed" href="...">Đã chốt lời / lỗ ...</a>
          </div>
        </div>
      </div>

      <div class="rail__nav" data-rail-nav>
        <button class="rail__parent" ... aria-controls="rail-con-dong-tien">
          <span>Quản lý dòng tiền</span>
          ...
        </button>
        <div class="rail__children" id="rail-con-dong-tien" data-rail-children>
          <div id="rail-flow-filters"> ... 4 link ... </div>
        </div>
      </div>
    </nav>
```

Các mục con dùng `.rail__link--sub` (chữ nhỏ, không có khung nút như "Tiền mặt").

## 2. Nội dung sau khi sửa

```html
    <nav class="rail__group" aria-label="Báo cáo">
      <div class="rail__nav" data-rail-nav>
        <button class="rail__parent" type="button" data-rail-parent aria-expanded="true" aria-controls="rail-con-bao-cao">
          <span class="rail__label">Báo cáo</span>
          <span class="rail__chev" aria-hidden="true"></span>
        </button>
        <div class="rail__children is-open" id="rail-con-bao-cao" data-rail-children>
          <a class="rail__item is-active" href="{{ url_for('sodautu.bao_cao_loi_lo') }}" aria-current="page"><span>Cổ phiếu</span></a>
          <a class="rail__item" href="{{ url_for('cash.trang_chu') }}"><span>Dòng tiền</span></a>
        </div>
      </div>
    </nav>
```

(Trang Dòng tiền thì `is-active`/`aria-current` nằm ở mục "Dòng tiền", mục "Cổ phiếu" không có.)

`static/ledger.css` thêm:

```css
a.rail__item { text-decoration: none; }
```

`static/pnl-report.js` và `static/cashflow.js`: các chỗ gắn sự kiện / cập nhật số đếm của
`#status-filter`, `#rail-flow-filters`, `#rail-flow-count` được kiểm tra tồn tại trước khi dùng,
để trang không lỗi khi các khối đó đã bỏ khỏi menu.

## 3. Thay đổi chi tiết

| Hạng mục | Trước | Sau |
|---|---|---|
| "BÁO CÁO" | Nhãn tĩnh | Menu mẹ, bấm để sổ xuống |
| Mục con | Cổ phiếu + Quản lý dòng tiền (mỗi mục lại có 4 link) | Chỉ 2: Cổ phiếu, Dòng tiền |
| Kiểu hiển thị mục con | Chữ nhỏ `.rail__link--sub` | Nút `.rail__item` giống "Tiền mặt" (thụt vào, có khung khi chọn) |
| Bấm Cổ phiếu | — | Mở trang Báo cáo lời lỗ |
| Bấm Dòng tiền | — | Mở trang Quản lý dòng tiền |
| Mục đang xem | — | Được tô sáng (Cổ phiếu ở trang báo cáo, Dòng tiền ở trang dòng tiền) |
| 4 mục lọc trạng thái / loại dòng tiền trong menu | Có | Bỏ khỏi menu (bộ lọc dòng tiền vẫn còn trong trang) |

## 4. Kiểm chứng

Trình duyệt thật, cả 4 màn hình:

| Trang | Menu mẹ "Báo cáo" | Mục con | Đang sáng |
|---|---|---|---|
| Báo cáo lời lỗ | Có, đang mở | Cổ phiếu, Dòng tiền | Cổ phiếu |
| Dòng tiền | Có, đang mở | Cổ phiếu, Dòng tiền | Dòng tiền |
| Sổ giao dịch | Có, đang mở | Cổ phiếu, Dòng tiền | — |
| Chi tiêu | Có, đang mở | Cổ phiếu, Dòng tiền | — |

- Hai mục con dùng đúng kiểu `.rail__item` (bo góc 6px, thụt vào trong đường kẻ dọc) như "Tiền mặt".
- Bấm "Cổ phiếu" / "Dòng tiền" đi đúng trang, không lỗi console, không có request lỗi.
- Ảnh: [`anh/2026-12-14_07_bao-cao-menu-me.png`](anh/2026-12-14_07_bao-cao-menu-me.png)

## 5. Ghi chú / việc còn lại

- Cần `Ctrl + F5` để nạp template + `ledger.css` mới.
- Đã khởi động lại máy chủ Flask để nạp template.
- Việc bỏ 4 mục lọc khỏi menu làm mất bộ lọc "Đang nắm giữ / Đã chốt lời lỗ" trên trang
  Báo cáo (trang Dòng tiền vẫn còn ô lọc loại dòng tiền trong nội dung). Nếu cần, có thể
  thêm lại bộ lọc trạng thái dạng nút ngay trong trang báo cáo.
