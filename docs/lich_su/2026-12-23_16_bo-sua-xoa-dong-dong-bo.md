# Bỏ thao tác Sửa/Xóa với các dòng tiền đồng bộ từ nguồn khác

- **Thời gian:** 2026-12-23 11:03
- **Loại:** Điều chỉnh UI
- **Tệp liên quan:** `static/cashflow.js`, `templates/quanlydongtien.html`, `templates/sodautu.html`
- **Trạng thái:** Hoàn tất

## Yêu cầu (nguyên văn)

> những dòng dữ liệu nào được đồng bộ từ chổ khác qua thì bỏ thao tác sửa , xóa ( xóa 2 icon này đi)

## 1. Nội dung hiện tại (trước khi sửa)

`static/cashflow.js` — dòng từ Sổ đầu tư (`origin = investment`) chỉ ẩn nút Sửa, vẫn còn nút Xóa; dòng đồng bộ từ Chi tiêu (`origin = expense`) vẫn còn cả Sửa và Xóa:

```javascript
    var laDongTuSoDauTu = r.origin === 'investment';
    var khongXemChiTiet = laDongTuSoDauTu && r.flow_type === 'inflow';
    html += '<td class="ta-c"><div class="actions">' +
      (khongXemChiTiet ? '' : '<button class="icon-btn icon-btn--sm cash-expand-btn" ...>...</button>') +
      (laDongTuSoDauTu ? '' : '<button class="icon-btn icon-btn--sm" type="button" data-sua="' + esc(r.id) + '" title="Sửa giao dịch">' +
        '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><use href="#i-edit"></use></svg></button>') +
      '<button class="icon-btn icon-btn--sm icon-btn--danger" type="button" data-xoa="' + esc(r.id) + '" title="Xóa giao dịch">' +
      '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><use href="#i-trash"></use></svg></button>' +
      '</div></td>';
```

## 2. Nội dung sau khi sửa

`static/cashflow.js` — ẩn cả nút Sửa và Xóa với mọi dòng đồng bộ (`origin` là `expense` hoặc `investment`), vẫn giữ nút xem chi tiết:

```javascript
    var laDongTuSoDauTu = r.origin === 'investment';
    var laDongDongBo = laDongTuSoDauTu || r.origin === 'expense';
    var khongXemChiTiet = laDongTuSoDauTu && r.flow_type === 'inflow';
    html += '<td class="ta-c"><div class="actions">' +
      (khongXemChiTiet ? '' : '<button class="icon-btn icon-btn--sm cash-expand-btn" ...>...</button>') +
      (laDongDongBo ? '' : '<button class="icon-btn icon-btn--sm" type="button" data-sua="' + esc(r.id) + '" title="Sửa giao dịch">' +
        '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><use href="#i-edit"></use></svg></button>' +
        '<button class="icon-btn icon-btn--sm icon-btn--danger" type="button" data-xoa="' + esc(r.id) + '" title="Xóa giao dịch">' +
        '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><use href="#i-trash"></use></svg></button>') +
      '</div></td>';
```

Version JS: `cashflow.js?v=202612231103`; iframe Nguồn tiền trong Sổ đầu tư đổi `v=202612231103`.

## 3. Thay đổi chi tiết

| Hạng mục | Trước | Sau |
|---|---|---|
| Dòng đồng bộ từ Chi tiêu (`origin = expense`) | Có nút Sửa, Xóa | Chỉ còn nút xem chi tiết |
| Dòng đồng bộ từ Sổ đầu tư (`origin = investment`) | Có nút Xóa | Chỉ còn nút xem chi tiết (nếu có) |
| Dòng nhập trực tiếp ở Nguồn tiền | Có Sửa, Xóa | Giữ nguyên |

## 4. Kiểm chứng

- `node --check static/cashflow.js`: sạch.
- `python -m unittest discover -s tests`: 30/30 test đạt.
- Đã khởi động lại server `app.py` (PID 5556, 11:03:54).

## 5. Ghi chú / việc còn lại

- Cần tải lại trang Nguồn tiền (Ctrl+F5 nếu còn cache).
