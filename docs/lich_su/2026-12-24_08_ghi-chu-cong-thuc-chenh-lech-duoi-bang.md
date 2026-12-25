# Ghi chú công thức Chênh lệch, % chênh lệch, Tổng chênh lệch dưới bảng Cổ phiếu

- **Thời gian:** 2026-12-24 13:46
- **Loại:** Điều chỉnh UI
- **Tệp liên quan:** `static/ledger.js`, `static/ledger.css`, `templates/sodautu.html`, `specs/spec-menu-co-phieu.md`
- **Trạng thái:** Hoàn tất

## Yêu cầu (nguyên văn)

> bạn ghi chú công thức chênh lệch , % chênh lệch và tổng tiền chênh lệch vào ghi chu bên dưới, bạn ghi tóm tắt một cách dể hiểu giúp tôi

## 1. Nội dung hiện tại (trước khi sửa)

Dòng gợi ý cuối bảng Cổ phiếu chỉ có nguồn giá và `Phí: ...`, chưa có công thức tính Chênh lệch.

`static/ledger.js` (trước):

```javascript
      if (dsPhi.length) goiY += (goiY ? ' · ' : '') + 'Phí: ' + dsPhi.join(' / ');
    }
    $('#goi-y-gia').textContent = goiY;
```

`static/ledger.css` (trước): `.table-foot` chỉ là flex wrap, chưa định dạng nhiều dòng cho `#goi-y-gia`.

## 2. Nội dung sau khi sửa

Dưới bảng Cổ phiếu, dòng gợi ý hiển thị thêm phần tóm tắt công thức dễ đọc:

```text
Nguồn giá: SSI iBoard · dự phòng VNDirect · Phí: 0,15%
Cách tính:
• Giá gốc = giá mua (lệnh Mua) hoặc giá vốn (lệnh Bán)
• Chênh lệch = Giá hiện tại − Giá gốc − (Tiền phí ÷ Khối lượng)
• % chênh lệch = Chênh lệch ÷ Giá gốc × 100
• Tổng chênh lệch = (Giá hiện tại − Giá gốc) × Khối lượng − Tiền phí
```

`static/ledger.js` (sau):

```javascript
      if (dsPhi.length) goiY += (goiY ? ' · ' : '') + 'Phí: ' + dsPhi.join(' / ');
      goiY += (goiY ? '\n' : '') +
        'Cách tính:\n' +
        '• Giá gốc = giá mua (lệnh Mua) hoặc giá vốn (lệnh Bán)\n' +
        '• Chênh lệch = Giá hiện tại − Giá gốc − (Tiền phí ÷ Khối lượng)\n' +
        '• % chênh lệch = Chênh lệch ÷ Giá gốc × 100\n' +
        '• Tổng chênh lệch = (Giá hiện tại − Giá gốc) × Khối lượng − Tiền phí';
    }
```

`static/ledger.css` (sau):

```css
#goi-y-gia {
  margin-left: auto;
  text-align: right;
  white-space: pre-line;
  line-height: 1.5;
}
```

`templates/sodautu.html` (sau): cache-bust `ledger.css?v=202612241346` và `ledger.js?v=202612241346`.

`specs/spec-menu-co-phieu.md` (sau): mục 14 bổ sung nội dung tóm tắt công thức ở dòng gợi ý dưới bảng.

## 3. Kiểm chứng

- `node --check static/ledger.js` không báo lỗi cú pháp.
- `white-space: pre-line` giữ xuống dòng của phần ghi chú, căn phải cùng dòng nguồn giá/phí.
- Công thức khớp với hàm `chenhLech()` và `tongChenhLech()` hiện có (đã trừ phí).

## 4. Ghi chú / việc còn lại

- Cần tải lại trang trên trình duyệt để kiểm tra trực quan.
