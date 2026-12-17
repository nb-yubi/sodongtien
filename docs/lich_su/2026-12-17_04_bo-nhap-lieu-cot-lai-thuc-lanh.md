# Bỏ chức năng chỉnh sửa ở cột Lãi thực lãnh (kênh Tiết kiệm)

- **Thời gian:** 2026-12-17 10:26
- **Loại:** Điều chỉnh UI
- **Tệp liên quan:** `static/ledger.js`
- **Trạng thái:** Hoàn tất

## Yêu cầu (nguyên văn)

> cột này bỏ chức năng chỉnh sửa

Ảnh đính kèm: bảng kênh Tiết kiệm (khoanh đỏ vùng bộ lọc `Hành động` đang mở).

Xác nhận qua hỏi đáp: người dùng chọn **"Cột Lãi thực lãnh"** — bỏ ô nhập trong cột
Lãi thực lãnh, chỉ hiển thị số thường; việc sửa vẫn thực hiện qua nút ✎ như trước.

## 1. Nội dung hiện tại (trước khi sửa)

Ô Lãi thực lãnh trên dòng bảng là `<input>` (readonly, có khung viền như ô nhập liệu):

```javascript
      if (r.action === 'Gửi mới') {
        var coCotLaiThucLanh = !!(state.meta && state.meta.co_actual_interest);
        var giaTriLaiThucLanh = so(r.actual_interest) > 0 ? dinhDangSo(r.actual_interest, 0) : '';
        html += '<td class="ta-r cell-num"><input class="lai-thuc-lanh-input" type="text" data-so="1" ' +
          'data-thap-phan="0" data-actual-interest="' + esc(r.id) + '" ' +
          'aria-label="Lãi thực lãnh của ' + esc(r.asset) + '" value="' + esc(giaTriLaiThucLanh) + '" ' +
          'placeholder="' + (coCotLaiThucLanh ? 'Nhập số tiền' : 'Cần cập nhật DB') + '" ' +
          'title="Bấm nút Chỉnh sửa (✎) để nhập hoặc đổi giá trị" readonly ' +
          '></td>';
      } else {
        html += '<td class="ta-r cell-num muted">—</td>';
      }
```

Kèm theo là hàm lưu trực tiếp và 2 bộ sự kiện trên bảng (chỉ phục vụ ô input này):

```javascript
  function luuLaiThucLanh(input) {
    if (input.readOnly) return;
    var id = input.dataset.actualInterest;
    ...
    goiAPI(API.records + '/' + encodeURIComponent(id) + '/actual-interest', {
      method: 'PATCH',
      body: JSON.stringify({ actual_interest: giaTri })
    })...
  }
```

```javascript
    $('#ledger-tbody').addEventListener('change', function (e) {
      var input = e.target.closest('[data-actual-interest]');
      if (input) luuLaiThucLanh(input);
    });
    $('#ledger-tbody').addEventListener('keydown', function (e) {
      var input = e.target.closest('[data-actual-interest]');
      if (input && e.key === 'Enter') {
        e.preventDefault();
        input.blur();
      }
    });
```

## 2. Nội dung sau khi sửa

Ô input được thay bằng văn bản thường (giá trị giữ nguyên dạng hiển thị cũ; chưa có giá trị
thì hiển thị `—`):

```javascript
      if (r.action === 'Gửi mới') {
        var giaTriLaiThucLanh = so(r.actual_interest) > 0 ? dinhDangSo(r.actual_interest, 0) : '';
        html += giaTriLaiThucLanh
          ? '<td class="ta-r cell-num">' + esc(giaTriLaiThucLanh) + '</td>'
          : '<td class="ta-r cell-num muted">—</td>';
      } else {
        html += '<td class="ta-r cell-num muted">—</td>';
      }
```

Xóa luôn `luuLaiThucLanh()` và 2 bộ sự kiện `change`/`keydown` trên `#ledger-tbody` vì
không còn phần tử `data-actual-interest` trên bảng. Việc nhập/đổi lãi thực lãnh vẫn thực
hiện qua form sửa (nút ✎) với trường `data-f="actual_interest"` — giữ nguyên.

## 3. Thay đổi chi tiết

| Hạng mục | Trước | Sau |
|---|---|---|
| Ô Lãi thực lãnh (dòng bảng) | `<input>` readonly có khung viền | Văn bản số thường; trống thì `—` |
| Lưu trực tiếp từ bảng | Có (`luuLaiThucLanh` + PATCH `/actual-interest`) | Bỏ (không còn ô để lưu) |
| Sửa giá trị | Form ✎ (input bảng đã readonly) | Giữ nguyên: qua form ✎ |
| CSS `.lai-thuc-lanh-input` (`ledger.css`) | Áp dụng cho ô input | Không còn dùng (để nguyên, không đụng tới) |

## 4. Kiểm chứng

- `node --check static/ledger.js` → syntax OK; không còn tham chiếu `luuLaiThucLanh`,
  `data-actual-interest`, `lai-thuc-lanh-input` trong JS.
- Kiểm thử trình duyệt thật (headless, cookie phiên QA tạm):
  - Số ô `input[data-actual-interest]` trong bảng: **0**.
  - Cột Lãi thực lãnh của dòng NCB001: văn bản `123` (không phải ô nhập).
  - Bấm ✎ → form sửa có trường `actual_interest`, **không readonly**, nhóm `lai-thuc-lanh`
    đang hiện, giá trị `123` → vẫn sửa được bình thường.
  - Lọc `Hành động` vẫn hoạt động sau thay đổi.
  - Console lỗi: 0 · Request lỗi: 0.
- Ảnh: [anh/2026-12-17_04_cot-lai-thuc-lanh-chu-thuong.png](anh/2026-12-17_04_cot-lai-thuc-lanh-chu-thuong.png)

## 5. Ghi chú / việc còn lại

- Nhấn **Ctrl+F5** để nạp lại `ledger.js` (tránh cache trình duyệt).
- Endpoint `PATCH /sodautu/records/<id>/actual-interest` phía server giữ nguyên (không dùng
  nữa từ giao diện, có thể tái sử dụng sau).
- Styles `.lai-thuc-lanh-input` trong `ledger.css` (dòng ~935–965) giờ là code chết — nếu
  muốn dọn thì báo mình để xóa cùng lúc kiểm tra lại giao diện.
