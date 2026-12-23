# Chi tiêu: cùng ngày sắp dòng thêm sau lên trên

- **Thời gian:** 2026-12-23 11:15
- **Loại:** Điều chỉnh UI / Sắp xếp
- **Tệp liên quan:** `static/expense.js`, `templates/quanlychitieu.html`, `templates/sodautu.html`, `docs/3.quanlychitieu.md`
- **Trạng thái:** Hoàn tất

## Yêu cầu (nguyên văn)

> dòng 1 tôi thêm vô trước sao lại sắp sau dòng 2

## 1. Nội dung hiện tại (trước khi sửa)

`static/expense.js` — khi chọn `Ngày mới nhất`, cùng ngày đang sắp dòng thêm trước lên trên:

```javascript
      // Ngày mới nhất trước; cùng ngày thì dòng thêm trước lên trên.
      var c = String(b.tx_date).localeCompare(String(a.tx_date));
      if (c !== 0) return c;
      var ca = a.created_at || '', cb = b.created_at || '';
      if (ca === cb) return 0;
      if (!ca) return 1;
      if (!cb) return -1;
      return ca.localeCompare(cb);
```

## 2. Nội dung sau khi sửa

`static/expense.js` — cùng ngày sắp theo `created_at` giảm dần, dòng thêm sau lên trên (giống Nguồn tiền và Cổ phiếu):

```javascript
      // Ngày mới nhất trước; cùng ngày thì dòng thêm sau lên trên.
      var c = String(b.tx_date).localeCompare(String(a.tx_date));
      if (c !== 0) return c;
      var ca = a.created_at || '', cb = b.created_at || '';
      if (ca === cb) return 0;
      if (!ca) return 1;
      if (!cb) return -1;
      return cb.localeCompare(ca);
```

Version JS: `expense.js?v=202612231114`; iframe Chi tiêu trong Sổ đầu tư đổi `v=202612231114`. `docs/3.quanlychitieu.md` cập nhật luật sắp xếp cùng ngày.

## 3. Thay đổi chi tiết

| Hạng mục | Trước | Sau |
|---|---|---|
| Cùng ngày, `Ngày mới nhất` | Dòng thêm trước ở trên | Dòng thêm sau ở trên |
| Ngày khác nhau | Ngày mới hơn ở trên | Giữ nguyên |

## 4. Kiểm chứng

- `node --check static/expense.js`: sạch.
- `python -m unittest discover -s tests`: 30/30 test đạt.
- Đã khởi động lại server `app.py` (PID 7256, 11:15:03).

## 5. Ghi chú / việc còn lại

- Cần tải lại trang Chi tiêu (Ctrl+F5 nếu còn cache).
