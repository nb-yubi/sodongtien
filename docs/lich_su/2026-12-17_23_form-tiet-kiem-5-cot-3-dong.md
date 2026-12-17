# Thu gọn cột biểu mẫu Tiết kiệm: 5 cột/dòng, đúng 3 dòng

- **Thời gian:** 2026-12-17 20:48
- **Loại:** Điều chỉnh UI
- **Tệp liên quan:** `static/ledger.js`, `static/ledger.css`
- **Trạng thái:** Hoàn tất

## Yêu cầu (nguyên văn)

> mình có thể kéo nhỏ cột lại , mỗi dòng có 5 cột và chỉ hiển thị 3 dòng thôi

Phạm vi: biểu mẫu **Tiết kiệm** (Chi tiết sổ tiết kiệm, Sửa giao dịch, Thêm giao dịch) — thu nhỏ
độ rộng cột để mỗi dòng có **5 cột**, 14 trường gọn trong **3 dòng**; kênh khác giữ nguyên 4 cột.

## 1. Nội dung hiện tại (trước khi sửa)

`static/ledger.js` — `sapXepTruongTietKiem(scope)` chỉ đổi thứ tự trường, chưa gắn lớp riêng cho
biểu mẫu Tiết kiệm:

```javascript
    var oCat = scope.querySelector('[data-f="category"]');
    var laTietKiem = oCat && oCat.value === 'Tiết kiệm';
    if (!laTietKiem) {
      scope._thuTuGoc.forEach(function (el) { scope.appendChild(el); });
      return;
    }
```

`static/ledger.css` — `.form-grid` mặc định 4 cột, không có biến thể cho Tiết kiệm:

```css
.form-grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 12px;
}
```

```css
@media (max-width: 1180px) {
  .kpi-grid { grid-template-columns: repeat(3, minmax(0, 1fr)); }
  .form-grid { grid-template-columns: repeat(3, minmax(0, 1fr)); }
  .field--span4 { grid-column: span 3; }
}
```

```css
  .form-grid { grid-template-columns: 1fr; }
  .field--span2, .field--span3, .field--span4 { grid-column: span 1; }
```

## 2. Nội dung sau khi sửa

`static/ledger.js` — bật/tắt lớp `la-tiet-kiem` cho `form-grid` theo Loại đầu tư (đổi sang kênh
khác thì bỏ lớp để trả về 4 cột):

```javascript
    var oCat = scope.querySelector('[data-f="category"]');
    var laTietKiem = oCat && oCat.value === 'Tiết kiệm';
    scope.classList.toggle('la-tiet-kiem', !!laTietKiem);
    if (!laTietKiem) {
      scope._thuTuGoc.forEach(function (el) { scope.appendChild(el); });
      return;
    }
```

`static/ledger.css` — thêm biến thể `.form-grid.la-tiet-kiem` 5 cột, gap gọn `10px 8px`, padding
ngang ô thu còn 8px:

```css
.form-grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 12px;
}

/* Biểu mẫu Tiết kiệm: thu gọn cột để 5 cột/dòng, 14 trường vừa đúng 3 dòng. */
.form-grid.la-tiet-kiem {
  grid-template-columns: repeat(5, minmax(0, 1fr));
  gap: 10px 8px;
}

.form-grid.la-tiet-kiem .field input,
.form-grid.la-tiet-kiem .field select,
.form-grid.la-tiet-kiem .field textarea {
  padding-left: 8px;
  padding-right: 8px;
}
```

`static/ledger.css` — giữ đúng số cột theo màn nhỏ:

```css
@media (max-width: 1180px) {
  .kpi-grid { grid-template-columns: repeat(3, minmax(0, 1fr)); }
  .form-grid { grid-template-columns: repeat(3, minmax(0, 1fr)); }
  .form-grid.la-tiet-kiem { grid-template-columns: repeat(3, minmax(0, 1fr)); }
  .field--span4 { grid-column: span 3; }
}
```

```css
  .form-grid { grid-template-columns: 1fr; }
  .form-grid.la-tiet-kiem { grid-template-columns: 1fr; }
  .field--span2, .field--span3, .field--span4 { grid-column: span 1; }
```

## 3. Thay đổi chi tiết

| Hạng mục | Trước | Sau |
|---|---|---|
| Số cột/dòng ở Tiết kiệm | 4 cột | **5 cột** |
| Số dòng cho 14 trường | 4 dòng (5+5+4? → thực tế 4 dòng: 4+4+4+2) | **3 dòng** (5 + 5 + 4) |
| Độ rộng cột (màn 1280px, form rộng 955px) | 230px | **185px** |
| Khoảng cách cột / hàng | 12px / 12px | **8px / 10px** |
| Padding ngang ô nhập | mặc định | 8px |
| Hàng 1 | 4 trường | Hành động · Ngày giao dịch · Ngân hàng · Mã số TK · Tổng tiền |
| Hàng 2 | 4 trường | Lãi suất (%/năm) · Lãi dự tính · Lãi thực lãnh · Kỳ hạn (tháng) · Ngày đáo hạn |
| Hàng 3 | 4 trường | Hình thức tái tục · Ngày tất toán · Trạng thái · Ghi chú (rộng 2 cột) |
| Hàng 4 | Lãi thực lãnh · Ghi chú | Không còn |
| Áp dụng | — | Chi tiết sổ tiết kiệm, Sửa giao dịch Tiết kiệm, Thêm giao dịch kênh Tiết kiệm |
| Kênh khác | 4 cột | Không đổi; đổi Loại đầu tư sang kênh khác thì bỏ lớp `la-tiet-kiem` → về 4 cột |
| Màn ≤ 1180px | 3 cột | 3 cột (Tiết kiệm 3 cột/dòng) |
| Màn ≤ 720px | 1 cột | 1 cột |
| Trường `Ghi chú` (`field--span2`) | Rộng 2 cột (4 cột) | Rộng 2 cột trong lưới 5 cột (377px), nằm cuối hàng 3 |
| Backend / DB / template | — | Không sửa |

## 4. Kiểm chứng

- `node --check static/ledger.js` → OK.
- Trình duyệt headless (cookie QA tạm, server 5000, màn 1280px, dữ liệu thật hiện có 10 dòng):

  | Kiểm tra | Kết quả |
  |---|---|
  | Chi tiết sổ tiết kiệm | `form-grid la-tiet-kiem`, 5 cột (184,59px/cột), 3 dòng (5 / 5 / 4 trường), đúng thứ tự mục 74 |
  | Sửa giao dịch Tiết kiệm | 5 cột, 3 dòng (5 / 5 / 4) |
  | Thêm giao dịch kênh Tiết kiệm | 5 cột, 3 dòng (5 / 5 / 4) |
  | Đổi Loại đầu tư Sửa: Tiết kiệm → Cổ phiếu | Bỏ lớp `la-tiet-kiem`, về 4 cột |
  | Đổi lại Cổ phiếu → Tiết kiệm | Có lại `la-tiet-kiem`, 5 cột |
  | Sửa giao dịch Cổ phiếu | `form-grid`, 4 cột như cũ |
  | Tràn ngang | `.table-wrap` 0px, trang 0px ở cả 3 form |
  | Console lỗi / Request lỗi | 0 / 0 |
  | Ghi DB | Không có thao tác lưu/xóa; dữ liệu vẫn 10 dòng |

- Ảnh:
  - [anh/2026-12-17_23_form-tiet-kiem-5-cot-3-dong.png](anh/2026-12-17_23_form-tiet-kiem-5-cot-3-dong.png) — Chi tiết sổ tiết kiệm 5 cột × 3 dòng
  - [anh/2026-12-17_23_form-tiet-kiem-5-cot-3-dong-them-moi.png](anh/2026-12-17_23_form-tiet-kiem-5-cot-3-dong-them-moi.png) — Thêm giao dịch 5 cột × 3 dòng

## 5. Ghi chú / việc còn lại

- Chỉ sửa `static/ledger.js` và `static/ledger.css` (tệp tĩnh no-cache): **Ctrl+F5** là nhận
  thay đổi, không cần khởi động lại app hay chạy SQL.
- Cột hẹp lại còn ~185px ở màn 1280px; nếu muốn hẹp/rộng hơn hoặc số cột khác ở màn nhỏ, chỉ cần
  báo lại.
