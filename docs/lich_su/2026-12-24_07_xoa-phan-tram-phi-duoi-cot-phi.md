# Xóa dòng % phí dưới tiền phí ở bảng Cổ phiếu

- **Thời gian:** 2026-12-24 13:33
- **Loại:** Điều chỉnh UI
- **Tệp liên quan:** `static/ledger.js`, `templates/sodautu.html`, `specs/spec-menu-co-phieu.md`
- **Trạng thái:** Hoàn tất

## Yêu cầu (nguyên văn)

> xóa bỏ thông tin bị gạch và số chênh lệch tính như thế nào

Trong ảnh, các dòng `0,15%` dưới tiền phí ở cột `Phí` bị gạch chéo. Kèm câu hỏi cách tính cột `Chênh lệch`.

## 1. Nội dung hiện tại (trước khi sửa)

Cột `Phí` đang hiển thị hai dòng: tiền phí (ví dụ `26.036`) và tỷ lệ phí bên dưới (ví dụ `0,15%`). Người dùng gạch bỏ dòng `%` này.

`static/ledger.js` (trước):

```javascript
      var phiCp = so(r.fee_amount);
      var phiPctCp = phiPctCua(r);
      var noiDungPhiCp = '<span class="muted">—</span>';
      if ((r.action === 'Mua' || r.action === 'Bán') && (phiCp > 0 || phiPctCp > 0)) {
        noiDungPhiCp = soGon(phiCp) +
          (phiPctCp > 0 ? '<span class="sub">' + esc(dinhDangSo(phiPctCp, 2)) + '%</span>' : '');
      }
      html += '<td class="ta-r cell-num">' + noiDungPhiCp + '</td>';
```

## 2. Nội dung sau khi sửa

Cột `Phí` chỉ còn tiền phí; dòng `%` dưới tiền phí đã bị xóa khỏi bảng. Dòng gợi ý cuối bảng vẫn giữ `Phí: 0,15%` như yêu cầu trước.

`static/ledger.js` (sau):

```javascript
      var phiCp = so(r.fee_amount);
      var noiDungPhiCp = '<span class="muted">—</span>';
      if (r.action === 'Mua' || r.action === 'Bán') {
        noiDungPhiCp = soGon(phiCp);
      }
      html += '<td class="ta-r cell-num">' + noiDungPhiCp + '</td>';
```

`templates/sodautu.html` (sau): cache-bust `ledger.js?v=202612241333`.

`specs/spec-menu-co-phieu.md` (sau): mục 11 ghi cột `Phí` chỉ hiển thị tiền phí, không hiển thị dòng `%` phí trong bảng.

## 3. Công thức tính Chênh lệch (giải thích, không sửa)

- **Chênh lệch mỗi cổ phiếu** (`chenhLech`):
  - `Giá gốc`: lệnh `Mua` lấy `Giá mua`; lệnh `Bán` lấy `ref_price` (giá vốn).
  - `Phí mỗi CP = Tiền phí / Khối lượng`.
  - `Chênh lệch mỗi CP = Giá hiện tại − Giá gốc − Phí mỗi CP`.
  - `% = Chênh lệch mỗi CP / Giá gốc × 100`.
- **Tổng chênh lệch** (`tongChenhLech`):
  - `(Giá hiện tại − Giá gốc) × Khối lượng − Tiền phí`.
- Ví dụ VAB: `Giá hiện tại 9.130`, `Giá gốc 10.400`, `Khối lượng 1.669`, `Phí 26.036`:
  - Mỗi CP: `9.130 − 10.400 − (26.036 / 1.669) ≈ −1.285,6 ₫` → hiển thị `−1.286`, tương đương `−12,4%`.
  - Tổng: `(9.130 − 10.400) × 1.669 − 26.036 = −2.145.666 ₫`.

## 4. Kiểm chứng

- `node --check static/ledger.js` không báo lỗi cú pháp.
- Giá trị Chênh lệch và Tổng chênh lệch không đổi; chỉ bỏ phần hiển thị `%` phí dưới cột Phí.

## 5. Ghi chú / việc còn lại

- Cần tải lại trang trên trình duyệt để kiểm tra trực quan.
