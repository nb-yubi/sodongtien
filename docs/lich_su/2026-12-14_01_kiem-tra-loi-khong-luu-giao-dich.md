# Sửa lỗi nút "Lưu giao dịch" không phản ứng (nút bị khoá vĩnh viễn sau lần lưu đầu)

- **Thời gian:** 2026-12-14 10:10
- **Loại:** Sửa lỗi
- **Tệp liên quan:** `static/ledger.js`
- **Trạng thái:** Hoàn tất

## Yêu cầu (nguyên văn)

> xem giúp tôi lỗi không save được
> (kèm ảnh: form "Thêm giao dịch" đã nhập Cổ phiếu / Mua / CTG, 1.000 CP, giá 35.170,
> tổng thanh toán 35.222.755, nút "Lưu giao dịch" khoanh đỏ, ô thông báo cạnh nút đang trống)
>
> Trả lời câu hỏi làm rõ: khi bấm Lưu → "Không có gì xảy ra".

## 1. Nội dung hiện tại (trước khi sửa)

`static/ledger.js` — `luuThem()`:

```js
  function luuThem() {
    var scope = $('[data-form="add"]');
    var du = docForm(scope);
    var nutLuu = $('#save-add-btn');
    var hint = $('#add-hint');
    if (nutLuu) nutLuu.disabled = true;
    hint.textContent = 'Đang lưu…';
    hint.className = 'form-hint';

    function moLaiNut() { if (nutLuu) nutLuu.disabled = false; }

    goiAPI(API.records, { method: 'POST', body: JSON.stringify(du) }).then(function (kq) {
      if (!kq.ok) {
        hint.textContent = kq.error || 'Không lưu được.';
        hint.className = 'form-hint form-hint--loi';
        moLaiNut();
        return;
      }
      hint.textContent = '';
      hint.className = 'form-hint';
      toast('Đã thêm giao dịch <b>' + esc(kq.record.asset) + '</b>.', 'ok');
      dongFormThem();
      nap();
    }).catch(function (e) {
      hint.textContent = e.message;
      hint.className = 'form-hint form-hint--loi';
      moLaiNut();
    });
  }
```

`moFormThem()` khi mở lại biểu mẫu:

```js
    $('#add-panel-title').textContent = 'Thêm giao dịch';
    $('#add-hint').textContent = '';
    panel.hidden = false;
```

## 2. Nội dung sau khi sửa

```js
  function luuThem() {
    if (state.dangLuu) return;           // chặn bấm 2 lần gây ghi trùng
    var scope = $('[data-form="add"]');
    if (!scope) return;

    var nutLuu = $('#save-add-btn');
    var hint = $('#add-hint');

    // Luôn mở lại nút sau mỗi lần lưu: trước đây nút bị khoá vĩnh viễn sau lần
    // lưu thành công nên các giao dịch sau bấm không có phản ứng gì.
    function moLaiNut() {
      state.dangLuu = false;
      if (nutLuu) nutLuu.disabled = false;
    }

    function baoLoi(chu) {
      moLaiNut();
      if (hint) {
        hint.textContent = chu;
        hint.className = 'form-hint form-hint--loi';
      }
      toast('<b>Không lưu được giao dịch.</b><br>' + esc(chu), 'loi');
    }

    var du;
    try {
      du = docForm(scope);
    } catch (e) {
      baoLoi((e && e.message) || 'Dữ liệu trong biểu mẫu không hợp lệ.');
      return;
    }

    state.dangLuu = true;
    if (nutLuu) nutLuu.disabled = true;
    if (hint) {
      hint.textContent = 'Đang lưu…';
      hint.className = 'form-hint';
    }

    goiAPI(API.records, { method: 'POST', body: JSON.stringify(du) }).then(function (kq) {
      if (!kq.ok) {
        baoLoi(kq.error || 'Không lưu được.');
        return;
      }
      moLaiNut();
      if (hint) {
        hint.textContent = '';
        hint.className = 'form-hint';
      }
      toast('Đã thêm giao dịch <b>' + esc(kq.record.asset) + '</b>.', 'ok');
      dongFormThem();
      nap();
    }).catch(function (e) {
      baoLoi((e && e.message) || 'Không kết nối được máy chủ.');
    });
  }
```

`moFormThem()` — thêm 4 dòng mở khoá nút:

```js
    $('#add-panel-title').textContent = 'Thêm giao dịch';
    $('#add-hint').textContent = '';
    $('#add-hint').className = 'form-hint';
    // Mở form mới thì luôn trả nút Lưu về trạng thái bấm được.
    state.dangLuu = false;
    var nutLuu = $('#save-add-btn');
    if (nutLuu) nutLuu.disabled = false;
    panel.hidden = false;
```

`ganSuKien()` — iframe Chi tiêu không còn làm chết toàn bộ việc gắn sự kiện khi thiếu phần tử:

```js
    var khungChiTieu = $('#chitieu-frame');
    if (khungChiTieu) khungChiTieu.addEventListener('load', dongBoGiaoDienIframe);
```

`state` bổ sung cờ `dangLuu: false`.

## 3. Thay đổi chi tiết

| Hạng mục | Trước | Sau |
|---|---|---|
| Nút Lưu sau khi lưu thành công | `disabled = true` và **không bao giờ mở lại** | mở lại ngay (`disabled = false`) |
| Lần lưu thứ 2 trở đi (không tải lại trang) | Bấm không có phản ứng gì | Lưu bình thường |
| Bấm 2 lần liên tiếp | Có thể ghi trùng 2 bản ghi | Chặn bằng cờ `state.dangLuu` |
| Lỗi khi đọc form / gọi API | Chỉ ghi vào dòng chữ nhỏ cạnh nút | Thêm toast đỏ góc dưới phải |
| Thiếu `#chitieu-frame` | `TypeError` → toàn bộ sự kiện sau đó không được gắn (nút chết) | bỏ qua an toàn |

## 4. Kiểm chứng

1. **Tái hiện lỗi (trước khi sửa):** trình duyệt Chromium thật, lưu SSI thành công → mở form lần 2 →
   phần tử lúc này là `<button disabled id="save-add-btn">`, bấm không gửi request nào. Đúng hiện tượng
   "không có gì xảy ra" và đúng ảnh chụp (nút bị mờ).
2. **Sau khi sửa:** 3 lần lưu liên tiếp trong cùng một lần tải trang (SSI, VND, MBB) → cả 3 đều POST
   thành công, nút luôn `disabled = false`, toast "Đã thêm giao dịch …", bảng tăng đúng số dòng,
   không có lỗi console. Ảnh chụp: [`anh/2026-12-14_01_sau-khi-sua.png`](anh/2026-12-14_01_sau-khi-sua.png)
3. Dữ liệu thử đã xoá hết; DB chỉ còn bản ghi thật `BSR` 22.831.196 ₫ của người dùng.

## 5. Ghi chú / việc còn lại

- Máy đang có **2 tiến trình `app.py` cùng nghe cổng 5000** (PID 26048 từ 09:36, PID 10292 từ 09:47);
  đã đóng cả hai và mở lại **một** tiến trình duy nhất (PID mới trong phiên 10:0x).
- Cần `Ctrl + F5` trên trình duyệt để nạp `ledger.js` mới.
- `D:\00.NB\sodongtien` là bản sao cũ của ứng dụng (cùng cổng 5000, `static/ledger.js` thiếu 71 dòng);
  nếu chạy nhầm bản đó sẽ rất dễ lẫn phiên bản — nên tránh mở đồng thời.
