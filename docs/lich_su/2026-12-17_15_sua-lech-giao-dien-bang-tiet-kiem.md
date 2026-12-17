# Sửa lệch giao diện bảng Tiết kiệm sau khi thêm cột Trạng thái

- **Thời gian:** 2026-12-17 19:38
- **Loại:** Điều chỉnh UI
- **Tệp liên quan:** `static/ledger.js`, `static/ledger.css`
- **Trạng thái:** Hoàn tất

## Yêu cầu (nguyên văn)

> giao diện bạn làm kỳ quá, kiểm tra lại xem có làm đúng yêu cầu không

(Ảnh người dùng gửi kèm: bảng Tiết kiệm bị lệch cột — tiêu đề không khớp dữ liệu,
cột `Thao tác` bị đẩy ra ngoài và phải cuộn ngang.)

Kiểm tra lại 3 yêu cầu trước đó ở kênh **Tiết kiệm**: (1) có bộ lọc/tìm theo trạng thái,
(2) có cột `Trạng thái` trên bảng, (3) đã bỏ dòng `· Mã số TK …` khỏi ô `Tài sản & chi tiết`.
Nguyên nhân lệch: tiến trình Flask đang chạy (cổng 5000) vẫn trả template cũ (chưa có
`<col>`/`<th>`/`#status-filter` Trạng thái) trong khi `ledger.js` mới đã vẽ 7 ô `<td>`;
thêm nữa `table.ledger` có `min-width: 1080px` nên bảng 7 cột tràn ngang ở màn 1280px.

## 1. Nội dung hiện tại (trước khi sửa)

`static/ledger.js` — chưa tự bổ sung cột/bộ lọc nếu template đang là bản cũ; `table` chưa có
lớp riêng cho Tiết kiệm:

```javascript
  function capNhatCotTietKiem() {
    var laTietKiem = state.cat === 'Tiết kiệm';
    [
      ['ledger-category-col', !laTietKiem],
...
    ].forEach(function (cot) {
      var el = document.getElementById(cot[0]);
      if (el) el.style.display = cot[1] ? '' : 'none';
    });
    var boLocTrangThai = $('#status-filter');
    if (boLocTrangThai) {
      boLocTrangThai.style.display = laTietKiem ? '' : 'none';
      if (!laTietKiem) {
        state.status = '';
        boLocTrangThai.value = '';
      }
    }
  }
```

```javascript
  document.addEventListener('DOMContentLoaded', function () {
    ganSuKien();
    if (location.hash === '#chi-tieu') moChiTieu();
```

`static/ledger.css` — mọi kênh dùng chung `min-width: 1080px`:

```css
table.ledger {
  width: 100%;
  min-width: 1080px;
  border-collapse: collapse;
  font-size: 13px;
}
```

## 2. Nội dung sau khi sửa

`static/ledger.js` — thêm `buSungCotTrangThaiNeuThieu()`: nếu template đang là bản cũ
(thiếu `#status-filter`, `#ledger-status-col`, `#ledger-status-header`) thì tự chèn bộ lọc và
cột Trạng thái đúng vị trí để bảng không lệch; template mới thì không làm gì:

```javascript
  /* Nếu template đang được cache bản cũ (chưa có bộ lọc/cột Trạng thái), tự bổ sung
     vào DOM để JS mới không làm lệch cột của bảng Tiết kiệm. Khi đã nạp template mới
     thì hàm này không làm gì. */
  function buSungCotTrangThaiNeuThieu() {
    if (!$('#status-filter')) {
      var chon = document.createElement('select');
      chon.id = 'status-filter';
      chon.setAttribute('aria-label', 'Lọc theo trạng thái');
      chon.style.display = 'none';
      chon.innerHTML = '<option value="">Mọi trạng thái</option>' +
        TRANG_THAI_TAT_TOAN.map(function (x) {
          return '<option value="' + esc(x) + '">' + esc(x) + '</option>';
        }).join('');
      var mauLoc = $('#action-filter');
      if (mauLoc && mauLoc.parentNode) mauLoc.parentNode.insertBefore(chon, mauLoc.nextSibling);
    }
    if (!$('#ledger-status-col')) {
      var colThanh = document.querySelector('#ledger-table colgroup');
      if (colThanh && colThanh.children.length >= 4) {
        var colMoi = document.createElement('col');
        colMoi.id = 'ledger-status-col';
        colMoi.style.width = '128px';
        colMoi.style.display = 'none';
        colThanh.insertBefore(colMoi, colThanh.children[3]);
      }
    }
    if (!$('#ledger-status-header')) {
      var hangDau = document.querySelector('#ledger-table thead tr');
      if (hangDau && hangDau.children.length >= 4) {
        var thMoi = document.createElement('th');
        thMoi.id = 'ledger-status-header';
        thMoi.textContent = 'Trạng thái';
        thMoi.style.display = 'none';
        hangDau.insertBefore(thMoi, hangDau.children[3]);
      }
    }
  }
```

```javascript
  document.addEventListener('DOMContentLoaded', function () {
    buSungCotTrangThaiNeuThieu();
    ganSuKien();
```

`static/ledger.js` — `capNhatCotTietKiem()` gắn lớp `la-tiet-kiem` cho bảng khi ở kênh Tiết kiệm:

```javascript
    var boLocTrangThai = $('#status-filter');
    if (boLocTrangThai) {
      boLocTrangThai.style.display = laTietKiem ? '' : 'none';
      if (!laTietKiem) {
        state.status = '';
        boLocTrangThai.value = '';
      }
    }
    var bang = $('#ledger-table');
    if (bang) bang.classList.toggle('la-tiet-kiem', laTietKiem);
```

`static/ledger.css` — bảng Tiết kiệm (7 cột) hạ `min-width` để vừa khung, không cuộn ngang:

```css
table.ledger {
  width: 100%;
  min-width: 1080px;
  border-collapse: collapse;
  font-size: 13px;
}

/* Bảng Tiết kiệm có 7 cột nên cần ít bề ngang hơn: vừa khung ở màn 1280px, không phải cuộn ngang. */
table.ledger.la-tiet-kiem { min-width: 860px; }
```

## 3. Thay đổi chi tiết

| Hạng mục | Trước | Sau |
|---|---|---|
| Template cũ đang chạy + JS mới | 6 tiêu đề / 7 ô → lệch cột, mũi tên và cột Thao tác sai chỗ | JS tự chèn `<col>`, `<th>`, bộ lọc Trạng thái còn thiếu → khớp 7/7 |
| Template mới | Dùng bình thường | Dùng bình thường, hàm bổ sung không làm gì |
| `table.ledger` ở kênh Tiết kiệm | `min-width: 1080px` → tràn ngang, cột Thao tác bị cắt | `.la-tiet-kiem` `min-width: 860px` → vừa khung 990px ở màn 1280px, không cuộn ngang |
| Kênh khác | `min-width: 1080px`, 9 cột | Không đổi |
| 3 yêu cầu trước | Có code nhưng hiển thị lệch do template cũ | Đúng: cột Trạng thái (pill), bộ lọc/tìm theo trạng thái, đã bỏ `Mã số TK …` |
| CSS khác | — | Không sửa ngoài rule trên |

## 4. Kiểm chứng

- `node --check static/ledger.js` → syntax OK.
- Kiểm thử trình duyệt headless (cookie QA tạm) trên chính server đang chạy ở cổng 5000
  (template cũ trong bộ nhớ, chứng minh bản vá hoạt động cả khi chưa khởi động lại), màn 1280px:

  | Kiểm tra | Kết quả |
  |---|---|
  | Cột hiển thị | `Ngày`, `Tài sản & chi tiết`, `Trạng thái`, `Tổng tiền`, `Lãi dự tính`, `Lãi thực lãnh`, `Thao tác` — 7 cột, 7 ô/dòng |
  | Thứ tự cột | Tiêu đề và dữ liệu trùng toạ độ: Ngày 265, Tài sản 357, Trạng thái 595 (pill 605), Tổng tiền 723, Lãi dự tính 855, Lãi thực lãnh 983, Thao tác 1139 |
  | Tràn ngang | `pageOverflow = 0`; `.table-wrap` client 990 = scroll 990; cột Thao tác phải 1255 < viewport 1280 |
  | Bộ lọc Trạng thái | Hiện ở Tiết kiệm, 3 lựa chọn rỗng / `Chưa tất toán` / `Đã tất toán`; lọc `Chưa tất toán` còn 2 dòng, `Đã tất toán` còn 0 dòng, `Mọi trạng thái` còn 2 dòng |
  | Dòng `Mã số TK …` | Không còn trong bảng |
  | Sang kênh `Cổ phiếu` | Bảng bỏ lớp `la-tiet-kiem`, ẩn bộ lọc + cột Trạng thái, đủ 9 cột / 9 ô |
  | Quay lại `Tiết kiệm` | Lớp và bộ lọc bật lại, bộ lọc reset rỗng, 2 dòng, không tràn ngang |
  | Console lỗi / Request lỗi | 0 / 0 |
  | DB / dữ liệu thật | Không ghi gì (vẫn 9 dòng); `co_settlement_status = True` (cột đã có trong DB) |

- Ảnh: [anh/2026-12-17_15_sua-lech-giao-dien.png](anh/2026-12-17_15_sua-lech-giao-dien.png)

## 5. Ghi chú / việc còn lại

- Đã xác nhận cột `settlement_status` đã được tạo trong DB (`co_settlement_status = True`).
  Còn `co_use_cash = False` là cột của yêu cầu khác (kênh Tiền mặt), không liên quan lần này.
- Vẫn nên **khởi động lại ứng dụng (`run_web.bat`)** để nạp `templates/sodautu.html` bản mới
  (để HTML trả về đã có sẵn cột/bộ lọc Trạng thái), rồi **Ctrl+F5**; trước đó chỉ cần Ctrl+F5
  thì bản vá JS vẫn hiển thị đúng.
- Không sửa `sodautu.py`, database hay các kênh khác trong lần này.
