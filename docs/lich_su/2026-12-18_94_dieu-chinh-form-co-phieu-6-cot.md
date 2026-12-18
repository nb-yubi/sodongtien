# Điều chỉnh biểu mẫu Cổ phiếu thành 6 cột

- **Thời gian:** 2026-12-18 09:47
- **Loại:** Điều chỉnh UI
- **Tệp liên quan:** `static/ledger.js`, `static/ledger.css`, `templates/sodautu.html`
- **Trạng thái:** Hoàn tất

## Yêu cầu (nguyên văn)

> xóa thông tin tôi gạch bỏ, sắp xếp thứ tự như hình và mỗi dòng hiển thị 6 cột

## 1. Nội dung hiện tại (trước khi sửa)

```javascript
goiYDuoi: 'Mua 0,15% · Bán 0,25% · CCQ 0,50%'
```

```css
.form-grid.la-co-phieu {
  grid-template-columns: repeat(5, minmax(0, 1fr));
  gap: 10px 8px;
}
```

## 2. Nội dung sau khi sửa

```javascript
goiYDuoi: cat === 'Cổ phiếu' ? '' : 'Mua 0,15% · Bán 0,25% · CCQ 0,50%'
```

```css
.form-grid.la-co-phieu {
  grid-template-columns: repeat(6, minmax(0, 1fr));
  gap: 10px 8px;
}
```

Thứ tự trường Cổ phiếu giữ nguyên theo ảnh trước; chỉ bỏ dòng gợi ý dưới `Phí & thuế (%)` và đổi lưới từ 5 sang 6 cột. Dưới 900px, lưới chuyển về 3 cột; dưới 720px chuyển về 1 cột.

## 3. Thay đổi chi tiết

| Hạng mục | Trước | Sau |
|---|---|---|
| Gợi ý phí dưới trường Phí & thuế | Hiện `Mua 0,15% · Bán 0,25% · CCQ 0,50%` | Ẩn ở Cổ phiếu; kênh khác giữ nguyên |
| Biểu mẫu Cổ phiếu | 5 cột mỗi dòng | 6 cột mỗi dòng |
| Thứ tự trường | Theo ảnh trước | Giữ nguyên |
| Tiết kiệm | 5 cột mỗi dòng | Giữ nguyên |
| Responsive Cổ phiếu | 5 cột ở màn hình lớn | 6 cột trên 900px; 3 cột dưới 900px; 1 cột dưới 720px |
| URL JavaScript/CSS | `v=202612180942` | `v=202612180947` |

## 4. Kiểm chứng

- Kiểm tra cú pháp JavaScript bằng `node --check`.
- Kiểm tra whitespace bằng `git diff --check`.
- Khởi động lại server; kiểm tra tài nguyên JS/CSS mới trả HTTP 200.

## 5. Ghi chú / việc còn lại

- Tải lại trang bằng Ctrl+F5 để nhận CSS và JavaScript mới.
