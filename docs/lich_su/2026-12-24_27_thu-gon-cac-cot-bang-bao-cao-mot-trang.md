# Thu gọn bề rộng các cột bảng Báo cáo lời lỗ để hiển thị đủ trên một trang

- **Thời gian:** 2026-12-24 21:13
- **Loại:** Điều chỉnh UI
- **Tệp liên quan:** `templates/baocaoloilocophieu.html`, `static/pnl-report.css`, `docs/2.baocaoloilocophieu.md`
- **Trạng thái:** Hoàn tất

## Yêu cầu (nguyên văn)

> BẠN KÉO CÁC CỘT GÀN LẠI MỘT TÍ ĐỂ CÁC CỘT CÓ THỂ HIỂN THỊ TRÊN MỘT TRANG

## 1. Nội dung hiện tại (trước khi sửa)

Bảng 11 cột đặt bề rộng cố định bằng px, tổng `1272px`; bảng có `min-width: 1272px` và đệm ngang mỗi ô `10px`, nên trên màn hình laptop (ví dụ 1366px, vùng bảng ~1059px) phải cuộn ngang mới thấy hết cột.

`templates/baocaoloilocophieu.html` (trước):

```html
            <colgroup>
              <col style="width:124px">
              <col style="width:96px">
              <col style="width:104px">
              <col style="width:108px">
              <col style="width:132px">
              <col style="width:142px">
              <col style="width:108px">
              <col style="width:142px">
              <col style="width:100px">
              <col style="width:128px">
              <col style="width:88px">
            </colgroup>
```

`static/pnl-report.css` (trước):

```css
.pnl-table {
  min-width: 1272px;
  table-layout: fixed;
}
.pnl-table thead th,
.pnl-table tbody td,
.pnl-table tfoot td {
  box-sizing: border-box;
  padding-left: 10px;
  padding-right: 10px;
}
```

```html
<script src="{{ url_for('static', filename='pnl-report.js') }}?v=202612242109"></script>
```

## 2. Nội dung sau khi sửa

11 cột chuyển sang bề rộng phần trăm (tổng `100%`), bảng có `min-width: 940px` (dùng `width: 100%` sẵn có của `table.ledger`) để co giãn theo khung; đệm ngang mỗi ô giảm còn `6px`. Trên màn hình desktop (vùng bảng ≥ 960px) tất cả cột hiển thị đủ, không cuộn ngang; màn hình hẹp hơn 940px vẫn cuộn ngang trong `.table-wrap`.

`templates/baocaoloilocophieu.html` (sau):

```html
            <colgroup>
              <col style="width:8.4%">
              <col style="width:8.8%">
              <col style="width:11.2%">
              <col style="width:8.1%">
              <col style="width:8.9%">
              <col style="width:9.6%">
              <col style="width:9.1%">
              <col style="width:9.6%">
              <col style="width:7.7%">
              <col style="width:11.1%">
              <col style="width:7.5%">
            </colgroup>
```

`static/pnl-report.css` (sau):

```css
table.ledger.pnl-table {
  min-width: 940px;
  table-layout: fixed;
}
table.ledger.pnl-table thead th,
table.ledger.pnl-table tbody td,
table.ledger.pnl-table tfoot td {
  box-sizing: border-box;
  padding-left: 6px;
  padding-right: 6px;
}
```

Cache-bust: `pnl-report.css?v=202612242113` và `pnl-report.js?v=202612242113`.

`docs/2.baocaoloilocophieu.md` (sau): bổ sung mục **Bề rộng cột** trong phần 4.2.

## 3. Thay đổi chi tiết

| Cột | Trước (px) | Sau (%) |
|---|---|---|
| Mã CP | 124 | 8,4 |
| Trạng thái | 96 | 8,8 |
| SL mua / bán | 104 | 11,2 |
| Giá vốn TB | 108 | 8,1 |
| Giá hiện tại | 132 | 8,9 |
| TỔNG C.LỆCH (MUA) | 142 | 9,6 |
| Giá bán / MT | 108 | 9,1 |
| TỔNG C.LỆCH (BÁN) | 142 | 9,6 |
| Phí & Thuế | 100 | 7,7 |
| Lời / Lỗ ròng | 128 | 11,1 |
| Hiệu suất | 88 | 7,5 |
| **Tổng** | **1272px** | **100%** |

- `min-width` bảng: `1272px` → `940px` (dùng selector `table.ledger.pnl-table` để thắng `table.ledger` trong `ledger.css`).
- Đệm ngang mỗi ô: `10px` → `6px`.
- Các cột dùng chung `table-layout: fixed` nên co giãn đều theo khung.

## 4. Kiểm chứng

- Đã dựng bảng 11 cột với CSS thực tế và đo bằng trình duyệt headless:
  - Khung `960px`, `973px` (tương ứng màn hình 1280px), `1010px`, `1059px` (tương ứng 1366px), `1133px`: `tableW = khung`, `scrollWidth = clientWidth`, không tràn ngang; tất cả tiêu đề và ô dữ liệu mẫu không tràn (`over = 0`).
  - Khung `900px`: bảng giữ `min-width: 940px` và cuộn ngang trong `.table-wrap` (đúng thiết kế).
- Không sửa JS nên không cần chạy lại `node --check`; cache-bust JS vẫn tăng theo quy ước.

## 5. Ghi chú / việc còn lại

- Cần tải lại trang trên trình duyệt (Ctrl+F5) để kiểm tra trực quan.
