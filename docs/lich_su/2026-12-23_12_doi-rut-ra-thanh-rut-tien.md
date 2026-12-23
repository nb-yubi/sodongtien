# Đổi nhãn "Rút ra" thành "Rút tiền" ở menu Nguồn tiền

- **Thời gian:** 2026-12-23 10:47
- **Loại:** Điều chỉnh UI
- **Tệp liên quan:** `templates/quanlydongtien.html`, `static/cashflow.js`, `cash.py`, `templates/sodautu.html`, `docs/4.quanlydongtien_tienmat.md`
- **Trạng thái:** Hoàn tất

## Yêu cầu (nguyên văn)

> chữ rút ra sửa thành rút tiền

## 1. Nội dung hiện tại (trước khi sửa)

`templates/quanlydongtien.html`:

```html
        <span>Rút ra ngoài</span><span class="rail__count" data-count="withdraw">0</span>
```

```html
                <option value="Rút tiền">Rút ra (−)</option>
```

`static/cashflow.js`:

```javascript
  var NHAN_LOAI = { inflow: 'Tiền vào', reinvest: 'Tái đầu tư', withdraw: 'Rút ra' };
```

```javascript
      { ten: 'Rút ra ngoài', tien: s.withdraw, mau: MAU_LOAI.withdraw }
```

```javascript
...'<option value="Rút tiền"' + (r.action === 'Rút tiền' ? ' selected' : '') + '>Rút ra (−)</option>']...
```

`cash.py`:

```python
    "withdraw": "Rút ra",
```

## 2. Nội dung sau khi sửa

`templates/quanlydongtien.html`:

```html
        <span>Rút tiền</span><span class="rail__count" data-count="withdraw">0</span>
```

```html
                <option value="Rút tiền">Rút tiền (−)</option>
```

`static/cashflow.js`:

```javascript
  var NHAN_LOAI = { inflow: 'Tiền vào', reinvest: 'Tái đầu tư', withdraw: 'Rút tiền' };
```

```javascript
      { ten: 'Rút tiền', tien: s.withdraw, mau: MAU_LOAI.withdraw }
```

```javascript
...'<option value="Rút tiền"' + (r.action === 'Rút tiền' ? ' selected' : '') + '>Rút tiền (−)</option>']...
```

`cash.py`:

```python
    "withdraw": "Rút tiền",
```

Version JS `cashflow.js?v=202612231046`; iframe Nguồn tiền trong Sổ đầu tư đổi `v=202612231046`.

## 3. Thay đổi chi tiết

| Hạng mục | Trước | Sau |
|---|---|---|
| Badge Hành động dòng rút | `Rút ra` | `Rút tiền` |
| Bộ lọc loại dòng tiền | `Rút ra ngoài` | `Rút tiền` |
| Dropdown Hành động (thêm mới) | `Rút ra (−)` | `Rút tiền (−)` |
| Dropdown Hành động (sửa) | `Rút ra (−)` | `Rút tiền (−)` |
| Nhãn `flow_label` API | `Rút ra` | `Rút tiền` |
| Tỷ trọng dòng tiền | `Rút ra ngoài` | `Rút tiền` |

## 4. Kiểm chứng

- Không còn chuỗi `Rút ra` trong `templates/`, `static/`, `cash.py` (trừ `MUC_DICH` mặc định nội bộ `Rút ra không còn đầu tư`).
- `node --check static/cashflow.js`: sạch.
- `python -m unittest discover -s tests`: 30/30 test đạt.
- Đã khởi động lại server `app.py` (PID 23908, 10:47:11).

## 5. Ghi chú / việc còn lại

- Cần tải lại trang Nguồn tiền (Ctrl+F5 nếu còn cache).
