# Menu mẹ "Kênh đầu tư" và "Thu chi" trên Sổ giao dịch

- **Thời gian:** 2026-12-14 11:55
- **Loại:** Điều chỉnh UI
- **Tệp liên quan:** `templates/sodautu.html`, `static/ledger.css`
- **Trạng thái:** Hoàn tất

## Yêu cầu (nguyên văn)

> điều chỉnh KÊNH ĐẦU TƯ là menu mẹ, Cô Phiếu, Tiết kiệm, chứng chỉ quỹ, tự động sinh lời là menu con, tương tự menu THU CHI, bao gồm menu con Tiền Mặt và Chi Tiêu

## 1. Nội dung hiện tại (trước khi sửa)

`templates/sodautu.html` — nhãn tĩnh, các mục nằm rời:

```html
    <nav class="rail__group" id="rail-categories">
      <button class="rail__item is-active" type="button" data-cat="">
        <span>Tất cả tài sản</span><span class="rail__count" data-count="all">0</span>
      </button>
      <div class="rail__label">Kênh đầu tư</div>
      <button class="rail__item" type="button" data-cat="Cổ phiếu">
        <span>Cổ phiếu</span><span class="rail__count" data-count="Cổ phiếu">0</span>
      </button>
      <button class="rail__item" type="button" data-cat="Tiết kiệm">
        <span>Tiết kiệm</span><span class="rail__count" data-count="Tiết kiệm">0</span>
      </button>
      <button class="rail__item" type="button" data-cat="Chứng chỉ quỹ">
        <span>Chứng chỉ quỹ</span><span class="rail__count" data-count="Chứng chỉ quỹ">0</span>
      </button>
      <button class="rail__item" type="button" data-cat="Tự động sinh lời">
        <span>Tự động sinh lời</span><span class="rail__count" data-count="Tự động sinh lời">0</span>
      </button>
      <div class="rail__label">Thu chi</div>
      <button class="rail__item" type="button" data-cat="Tiền mặt">
        <span>Tiền mặt</span><span class="rail__count" data-count="Tiền mặt">0</span>
      </button>
      <button class="rail__item" type="button" data-view="chi-tieu">
        <span>Chi tiêu</span>
      </button>
    </nav>
```

`static/ledger.css` — `.rail__label` luôn có `padding: 0 8px 6px`, dùng làm tiêu đề tĩnh.

## 2. Nội dung sau khi sửa

```html
    <nav class="rail__group" id="rail-categories">
      <button class="rail__item is-active" type="button" data-cat="">
        <span>Tất cả tài sản</span><span class="rail__count" data-count="all">0</span>
      </button>

      <div class="rail__nav" data-rail-nav>
        <button class="rail__parent" type="button" data-rail-parent aria-expanded="true" aria-controls="rail-con-kenh-dau-tu">
          <span class="rail__label">Kênh đầu tư</span>
          <span class="rail__chev" aria-hidden="true"></span>
        </button>
        <div class="rail__children is-open" id="rail-con-kenh-dau-tu" data-rail-children>
          <button class="rail__item" type="button" data-cat="Cổ phiếu">
            <span>Cổ phiếu</span><span class="rail__count" data-count="Cổ phiếu">0</span>
          </button>
          <button class="rail__item" type="button" data-cat="Tiết kiệm">
            <span>Tiết kiệm</span><span class="rail__count" data-count="Tiết kiệm">0</span>
          </button>
          <button class="rail__item" type="button" data-cat="Chứng chỉ quỹ">
            <span>Chứng chỉ quỹ</span><span class="rail__count" data-count="Chứng chỉ quỹ">0</span>
          </button>
          <button class="rail__item" type="button" data-cat="Tự động sinh lời">
            <span>Tự động sinh lời</span><span class="rail__count" data-count="Tự động sinh lời">0</span>
          </button>
        </div>
      </div>

      <div class="rail__nav" data-rail-nav>
        <button class="rail__parent" type="button" data-rail-parent aria-expanded="true" aria-controls="rail-con-thu-chi">
          <span class="rail__label">Thu chi</span>
          <span class="rail__chev" aria-hidden="true"></span>
        </button>
        <div class="rail__children is-open" id="rail-con-thu-chi" data-rail-children>
          <button class="rail__item" type="button" data-cat="Tiền mặt">
            <span>Tiền mặt</span><span class="rail__count" data-count="Tiền mặt">0</span>
          </button>
          <button class="rail__item" type="button" data-view="chi-tieu">
            <span>Chi tiêu</span>
          </button>
        </div>
      </div>
    </nav>
```

`static/ledger.css` — thêm một dòng để nhãn nằm gọn trong nút menu mẹ:

```css
.rail__parent .rail__label { padding: 0; }
```

Dùng lại `static/rail-nav.js` đã có: bấm menu mẹ thì sổ xuống, mở menu này thì các menu
mẹ khác tự đóng; menu chứa mục đang chọn tự mở sẵn.

## 3. Thay đổi chi tiết

| Hạng mục | Trước | Sau |
|---|---|---|
| "KÊNH ĐẦU TƯ" | Chữ tiêu đề tĩnh | Nút menu mẹ, có mũi tên, bấm để sổ xuống |
| Cổ phiếu / Tiết kiệm / Chứng chỉ quỹ / Tự động sinh lời | 4 nút rời | 4 menu con |
| "THU CHI" | Chữ tiêu đề tĩnh | Nút menu mẹ, bấm để sổ xuống |
| Tiền mặt / Chi tiêu | 2 nút rời | 2 menu con |
| Trạng thái mặc định | — | Cả hai menu mẹ mở sẵn |
| Bấm menu mẹ | — | Sổ xuống; các menu mẹ khác (kể cả Báo cáo) tự đóng |
| Lọc theo kênh | Bấm nút | Bấm menu con, vẫn lọc như cũ, giữ số đếm |
| Mở Chi tiêu trong trang | Bấm nút | Bấm menu con "Chi tiêu", vẫn mở iframe như cũ |

## 4. Kiểm chứng

Trình duyệt thật, `/sodautu/`:

1. Lúc mở: "Kênh đầu tư" và "Thu chi" đều mở sẵn; đủ 4 + 2 mục con, số đếm đúng
   (Cổ phiếu 6, còn lại 0).
2. Bấm "Kênh đầu tư" → cả hai menu mẹ đóng; bấm lại → mở.
3. Bấm mục con "Cổ phiếu" → mục này được tô sáng, bảng còn 6 dòng đều là Cổ phiếu,
   trang không tải lại, menu mẹ vẫn mở.
4. Mở "Thu chi", bấm "Chi tiêu" → khung Chi tiêu hiện ngay trong trang (`#chitieu-view`),
   `location.hash = #chi-tieu`, không tải lại, không lỗi console.
5. Ảnh: [`anh/2026-12-14_05_menu-kenh-thu-chi.png`](anh/2026-12-14_05_menu-kenh-thu-chi.png)

## 5. Ghi chú / việc còn lại

- Cần `Ctrl + F5` để nạp template + `ledger.css` mới.
- Đã khởi động lại máy chủ Flask để nạp template (template bị cache khi không bật debug).
- Chỉ mở một menu mẹ tại một thời điểm (dùng chung cơ chế với menu BÁO CÁO).
