# Điều chỉnh menu Nguồn tiền: nhãn hành động, nguồn gốc tiền và tiêu đề cột

- **Thời gian:** 2026-12-23 10:27
- **Loại:** Điều chỉnh UI / Dữ liệu
- **Tệp liên quan:** `templates/quanlydongtien.html`, `static/cashflow.js`, `cash.py`, `db/expense_reference_data.sql`, CSDL `expense_reference_data`, `docs/4.quanlydongtien_tienmat.md`, `specs/spec-menu-nguon-tien.md`
- **Trạng thái:** Hoàn tất

## Yêu cầu (nguyên văn)

> menu nguồn tiền điều chỉnh:
> hành động , dữ liệu xổ xuống "nạp vốn mới" điều chỉnh thành "Nạp tiền"
> nguồn gốc tiền: thêm 1 loại: Từ chi tiêu
> Nguồn / Tài sản sửa thành NGUỒN GỐC TIỀN

## 1. Nội dung hiện tại (trước khi sửa)

`templates/quanlydongtien.html` — dropdown Hành động và tiêu đề cột bảng:

```html
              <select id="cf-action">
                <option value="Nạp tiền">Nạp vốn mới (+)</option>
                <option value="Rút tiền">Rút ra (−)</option>
              </select>
```

```html
                <th>Nguồn / Tài sản</th>
```

`static/cashflow.js` — dropdown Hành động khi sửa dòng tiền:

```javascript
'<div class="field"><label>Nạp/Rút tiền</label><select data-edit="action"><option value="Nạp tiền"' + (r.action === 'Nạp tiền' ? ' selected' : '') + '>Nạp vốn mới (+)</option><option value="Rút tiền"' + (r.action === 'Rút tiền' ? ' selected' : '') + '>Rút ra (−)</option></select></div>' +
```

`cash.py` — nhãn hành động của dòng tiền vào:

```python
            "flow_label": "Nạp vốn mới" if flow == "inflow" else NHAN_DONG[flow],
```

```python
        "flow_label": "Nạp vốn mới" if du["flow_type"] == "inflow" else NHAN_DONG[du["flow_type"]],
```

Nguồn gốc tiền trong CSDL chỉ có 4 lựa chọn: `Từ Tiền lương`, `Từ Cổ Phiếu`, `Từ Tiết Kiệm`, `Từ Nguồn khác`.

## 2. Nội dung sau khi sửa

`templates/quanlydongtien.html`:

```html
              <select id="cf-action">
                <option value="Nạp tiền">Nạp tiền (+)</option>
                <option value="Rút tiền">Rút ra (−)</option>
              </select>
```

```html
                <th>NGUỒN GỐC TIỀN</th>
```

`static/cashflow.js`:

```javascript
'<div class="field"><label>Nạp/Rút tiền</label><select data-edit="action"><option value="Nạp tiền"' + (r.action === 'Nạp tiền' ? ' selected' : '') + '>Nạp tiền (+)</option><option value="Rút tiền"' + (r.action === 'Rút tiền' ? ' selected' : '') + '>Rút ra (−)</option></select></div>' +
```

`cash.py` — cả 3 chỗ dùng nhãn `Nạp tiền`:

```python
            "flow_label": "Nạp tiền" if flow == "inflow" else NHAN_DONG[flow],
```

```python
        "flow_label": "Nạp tiền" if du["flow_type"] == "inflow" else NHAN_DONG[du["flow_type"]],
```

CSDL `expense_reference_data` — thêm dòng `fund_source` mới (id 30):

| option_type | option_value | sort_order |
|---|---|---|
| fund_source | Từ chi tiêu | 5 |

`db/expense_reference_data.sql` — thêm dòng seed `('fund_source', 'Từ chi tiêu', null, null, 5)` và bổ sung `'Từ chi tiêu'` vào danh sách giữ lại khi chạy lại script.

Version JS: `cashflow.js?v=202612231015`.

## 3. Thay đổi chi tiết

| Hạng mục | Trước | Sau |
|---|---|---|
| Nhãn dropdown Hành động (thêm mới) | `Nạp vốn mới (+)` | `Nạp tiền (+)` |
| Nhãn dropdown Hành động (sửa) | `Nạp vốn mới (+)` | `Nạp tiền (+)` |
| Nhãn hành động dòng tiền vào (bảng, chi tiết, API) | `Nạp vốn mới` | `Nạp tiền` |
| Nguồn gốc tiền | 4 lựa chọn | Thêm `Từ chi tiêu` |
| Tiêu đề cột 3 bảng lịch sử | `Nguồn / Tài sản` | `NGUỒN GỐC TIỀN` |

## 4. Kiểm chứng

- `doc_cau_hinh_nguon_tien()` trả về `nguon_goc = ['Từ Tiền lương', 'Từ Cổ Phiếu', 'Từ Tiết Kiệm', 'Từ Nguồn khác', 'Từ chi tiêu']`.
- `cash._phan_loai(...)` với dòng Tiền mặt / Nạp tiền trả `flow_label = 'Nạp tiền'`.
- `node --check static/cashflow.js`: sạch.
- `python -m unittest discover -s tests`: 30/30 test đạt.
- Đã khởi động lại server `app.py` (PID 5988, 10:27:28) để nạp thay đổi Python và template.

## 5. Ghi chú / việc còn lại

- Cần tải lại trang Nguồn tiền (Ctrl+F5 nếu trình duyệt còn cache) để thấy nhãn mới.
