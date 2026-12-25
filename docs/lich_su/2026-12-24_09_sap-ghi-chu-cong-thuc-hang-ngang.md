# Sắp ghi chú công thức dưới bảng Cổ phiếu thành một hàng ngang

- **Thời gian:** 2026-12-24 13:51
- **Loại:** Điều chỉnh UI
- **Tệp liên quan:** `static/ledger.js`, `static/ledger.css`, `templates/sodautu.html`, `specs/spec-menu-co-phieu.md`
- **Trạng thái:** Hoàn tất

## Yêu cầu (nguyên văn)

> nội dung ghi chú bạn sắp hàng ngang nhé

## 1. Nội dung hiện tại (trước khi sửa)

Ghi chú cuối bảng Cổ phiếu đang chia thành nhiều dòng bằng ký tự xuống dòng và CSS `white-space: pre-line`.

`static/ledger.js` (trước):

```javascript
      goiY += (goiY ? '\n' : '') +
        'Cách tính:\n' +
        '• Giá gốc = giá mua (lệnh Mua) hoặc giá vốn (lệnh Bán)\n' +
        '• Chênh lệch = Giá hiện tại − Giá gốc − (Tiền phí ÷ Khối lượng)\n' +
        '• % chênh lệch = Chênh lệch ÷ Giá gốc × 100\n' +
        '• Tổng chênh lệch = (Giá hiện tại − Giá gốc) × Khối lượng − Tiền phí';
```

`static/ledger.css` (trước):

```css
#goi-y-gia {
  margin-left: auto;
  text-align: right;
  white-space: pre-line;
  line-height: 1.5;
}
```

## 2. Nội dung sau khi sửa

Ghi chú cuối bảng Cổ phiếu nằm trên cùng một hàng ngang, các phần cách nhau bằng ` · `.

`static/ledger.js` (sau):

```javascript
      goiY += (goiY ? ' · ' : '') +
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
  line-height: 1.5;
}
```

`templates/sodautu.html` (sau): cache-bust `ledger.css?v=202612241351` và `ledger.js?v=202612241351`.

`specs/spec-menu-co-phieu.md` (sau): mục 14 ghi rõ dòng gợi ý hiển thị trên một hàng ngang, các phần cách nhau bằng ` · `.

## 3. Kiểm chứng

- `node --check static/ledger.js` không báo lỗi cú pháp.
- Đã bỏ toàn bộ ký tự `\n` và `white-space: pre-line`; nội dung ghi chú chỉ còn nối ngang bằng ` · `.

## 4. Ghi chú / việc còn lại

- Cần tải lại trang trên trình duyệt để kiểm tra trực quan.
