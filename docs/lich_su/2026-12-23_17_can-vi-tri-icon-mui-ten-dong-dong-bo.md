# Giữ vị trí icon mũi tên cho dòng đồng bộ sau khi bỏ Sửa/Xóa

- **Thời gian:** 2026-12-23 11:07
- **Loại:** Điều chỉnh UI
- **Tệp liên quan:** `static/cashflow.js`, `templates/quanlydongtien.html`, `templates/sodautu.html`
- **Trạng thái:** Hoàn tất

## Yêu cầu (nguyên văn)

> icon mũi tên  xổ xuống vẫn canh vị trì như các dòng hiện tại

## 1. Nội dung hiện tại (trước khi sửa)

`static/cashflow.js` — dòng đồng bộ chỉ còn nút xem chi tiết nên `.actions` (căn giữa) dồn mũi tên sang giữa ô, lệch so với mũi tên của các dòng có đủ 3 nút:

```javascript
      (laDongTuSoDauTu ? '' : '<button class="icon-btn icon-btn--sm" type="button" data-sua="' + esc(r.id) + '" title="Sửa giao dịch">' +
        '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><use href="#i-edit"></use></svg></button>') +
      ...
```

## 2. Nội dung sau khi sửa

`static/cashflow.js` — thêm 2 ô giữ chỗ ẩn sau mũi tên để tổng chiều rộng nhóm nút bằng các dòng khác, mũi tên thẳng hàng ở vị trí đầu nhóm:

```javascript
      (laDongDongBo && !khongXemChiTiet
        ? '<span class="icon-btn icon-btn--sm" aria-hidden="true" style="visibility:hidden"></span>' +
          '<span class="icon-btn icon-btn--sm" aria-hidden="true" style="visibility:hidden"></span>'
        : '') +
      '</div></td>';
```

Version JS: `cashflow.js?v=202612231107`; iframe Nguồn tiền trong Sổ đầu tư đổi `v=202612231107`.

## 3. Thay đổi chi tiết

| Hạng mục | Trước | Sau |
|---|---|---|
| Vị trí mũi tên ở dòng đồng bộ | Căn giữa ô, lệch phải so với dòng khác | Thẳng hàng với mũi tên của các dòng khác |
| icon Sửa/Xóa ở dòng đồng bộ | Đã ẩn | Vẫn ẩn |

## 4. Kiểm chứng

- `node --check static/cashflow.js`: sạch.
- `python -m unittest discover -s tests`: 30/30 test đạt.
- Đã khởi động lại server `app.py` (PID 14216, 11:07:09).

## 5. Ghi chú / việc còn lại

- Cần tải lại trang Nguồn tiền (Ctrl+F5 nếu còn cache).
