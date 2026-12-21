# Sắp xếp Cổ phiếu mặc định giống Nguồn tiền: ngày mới nhất trước, cùng ngày dòng thêm sau ở trên

- **Thời gian:** 2026-12-21 10:30
- **Loại:** Điều chỉnh UI / Sắp xếp dữ liệu
- **Tệp liên quan:** `static/ledger.js`, `templates/sodautu.html`, `specs/spec-menu-co-phieu.md`
- **Trạng thái:** Hoàn tất

## Yêu cầu (nguyên văn)

> với phần cổ phiếu bạn cũng sắp xếp dữ liệu theo nguồn tiền nha

(Ảnh: bảng Cổ phiếu đang chọn `Thứ tự thêm (trước lên trên)`, các dòng ngày 2026/12/14 nằm trên, dòng `Tiền mặt · Rút tiền` ngày 2026/12/21 nằm dưới cùng.)

## 1. Nội dung trước khi sửa

`static/ledger.js` — khi chuyển sang menu Cổ phiếu mặc định dùng `insertion-asc`, sắp theo ngày chỉ so `tx_date`:

```javascript
      } else if (catMoi === 'Cổ phiếu') {
        state.sort = 'insertion-asc';
      } else if (state.sort === 'savings-priority' || state.sort === 'insertion-asc') {
        state.sort = 'date-desc';
      }
```

```javascript
      if (state.sort === 'date-asc') return String(a.tx_date).localeCompare(String(b.tx_date));
      return String(b.tx_date).localeCompare(String(a.tx_date));
```

## 2. Nội dung sau khi sửa

- Khi chuyển sang menu Cổ phiếu, mặc định chọn `Ngày mới nhất trước` (`date-desc`) giống menu Nguồn tiền.
- Sắp xếp theo ngày (mới nhất/cũ nhất): cùng `tx_date` thì so `created_at` giảm dần — dòng thêm sau hiển thị bên trên.
- Vẫn giữ tùy chọn `Thứ tự thêm (trước lên trên)` trong dropdown.

`static/ledger.js`:

```javascript
      } else if (catMoi === 'Cổ phiếu') {
        state.sort = 'date-desc';
      } else if (state.sort === 'savings-priority' || state.sort === 'insertion-asc') {
        state.sort = 'date-desc';
      }
```

```javascript
      /* Cùng ngày: dòng thêm sau hiển thị bên trên (created_at giảm dần), giống Nguồn tiền. */
      var taoMoi = function (x, y) {
        var taoX = String(x.created_at || '');
        var taoY = String(y.created_at || '');
        if (taoX && taoY && taoX !== taoY) return taoY.localeCompare(taoX);
        return 0;
      };
      if (state.sort === 'date-asc') {
        return String(a.tx_date).localeCompare(String(b.tx_date)) || taoMoi(a, b);
      }
      return String(b.tx_date).localeCompare(String(a.tx_date)) || taoMoi(a, b);
```

`templates/sodautu.html`:

```html
<script src="{{ url_for('static', filename='ledger.js') }}?v=202612211030"></script>
```

## 3. Kiểm chứng

- `node --check static/ledger.js` — không lỗi.
- `.\\WPy64-3.13.12.0\\python\\python.exe -m unittest discover -s tests` — 25/25 test đạt.
- Cập nhật `specs/spec-menu-co-phieu.md` mục Tìm kiếm, lọc và sắp xếp.
- Khởi động lại `app.py`.
