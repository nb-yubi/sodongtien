# Tách ghi chú công thức dưới bảng Cổ phiếu thành 2 dòng

- **Thời gian:** 2026-12-24 15:03
- **Loại:** Điều chỉnh UI
- **Tệp liên quan:** `static/ledger.js`, `static/ledger.css`, `templates/sodautu.html`, `specs/spec-menu-co-phieu.md`
- **Trạng thái:** Hoàn tất

## Yêu cầu (nguyên văn)

> phần cổ phiếu, ghi chú điều chỉnh tách ra thành 2 dòng, bạn điều chỉnh sao cho dể nhìn

## 1. Nội dung hiện tại (trước khi sửa)

Ghi chú cuối bảng Cổ phiếu nối tất cả trên một dòng dài và tự xuống dòng khi hết chỗ.

`static/ledger.js` (trước):

```javascript
      if (dsPhi.length) goiY += (goiY ? ' · ' : '') + 'Phí: ' + dsPhi.join(' / ');
      goiY += (goiY ? ' · ' : '') +
        'Cách tính: Giá gốc = giá mua (Mua) / giá vốn (Bán) · ' +
        'Chênh lệch = Giá hiện tại − Giá gốc − (Tiền phí ÷ Khối lượng) · ' +
        '% chênh lệch = Chênh lệch ÷ Giá gốc × 100 · ' +
        'Tổng chênh lệch = (Giá hiện tại − Giá gốc) × Khối lượng − Tiền phí';
```

`static/ledger.css` (trước):

```css
#goi-y-gia {
  margin-left: auto;
  text-align: right;
  line-height: 1.5;
}
```

## 2. Nội dung sau khi sửa

Ghi chú cuối bảng Cổ phiếu tách thành 2 dòng rõ ràng: dòng 1 là nguồn giá + phí, dòng 2 là tóm tắt công thức tính.

`static/ledger.js` (sau):

```javascript
      if (dsPhi.length) goiY += (goiY ? ' · ' : '') + 'Phí: ' + dsPhi.join(' / ');
      goiY += (goiY ? '\n' : '') +
        'Cách tính: Giá gốc = giá mua (Mua) / giá vốn (Bán) · ' +
        'Chênh lệch = Giá hiện tại − Giá gốc − (Tiền phí ÷ Khối lượng) · ' +
        '% chênh lệch = Chênh lệch ÷ Giá gốc × 100 · ' +
        'Tổng chênh lệch = (Giá hiện tại − Giá gốc) × Khối lượng − Tiền phí';
```

`static/ledger.css` (sau):

```css
#goi-y-gia {
  margin-left: auto;
  text-align: right;
  white-space: pre-line;
  line-height: 1.55;
}
```

`templates/sodautu.html` (sau): cache-bust `ledger.css?v=202612241503` và `ledger.js?v=202612241503`.

`specs/spec-menu-co-phieu.md` (sau): mục 14 ghi dòng gợi ý dưới bảng hiển thị hai dòng (nguồn giá + phí / tóm tắt công thức).

## 3. Nội dung hiển thị dự kiến

```text
Nguồn giá: SSI iBoard · dự phòng VNDirect · Phí: 0,15%
Cách tính: Giá gốc = giá mua (Mua) / giá vốn (Bán) · Chênh lệch = Giá hiện tại − Giá gốc − (Tiền phí ÷ Khối lượng) · % chênh lệch = Chênh lệch ÷ Giá gốc × 100 · Tổng chênh lệch = (Giá hiện tại − Giá gốc) × Khối lượng − Tiền phí
```

## 4. Kiểm chứng

- `node --check static/ledger.js` không báo lỗi cú pháp.
- `white-space: pre-line` giữ ký tự xuống dòng giữa 2 dòng ghi chú.

## 5. Ghi chú / việc còn lại

- Cần tải lại trang trên trình duyệt để kiểm tra trực quan.
