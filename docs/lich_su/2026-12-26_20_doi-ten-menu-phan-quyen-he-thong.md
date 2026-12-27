# Đổi tên menu `PHÂN QUYỀN HỆ THỐNG` thành `Phân Quyền Hệ Thống`

- **Thời gian:** 2026-12-26 21:36
- **Loại:** Điều chỉnh UI / menu
- **Tệp liên quan:** `templates/sodautu.html`, `templates/quanlydongtien.html`, `templates/quanlychitieu.html`, `templates/baocaoloilocophieu.html`, `templates/bc_banggia.html`, `templates/phanquyen.html`, `static/rail-nav.js`, `phanquyen.py`, `db/them_cot_chu_so_huu_va_phan_quyen.sql`, bảng `system_menus` trên Supabase
- **Trạng thái:** Hoàn tất

## Yêu cầu (nguyên văn)

> tên menu PHÂN QUYỀN HỆ THỐNG điều chỉnh thành "Phân Quyền Hệ Thống"

## 1. Nội dung hiện tại (trước khi sửa)

Menu trong thanh điều hướng của cả 5 trang dùng chữ in hoa `PHÂN QUYỀN HỆ THỐNG`:

```html
<a class="rail__item" href="{{ url_for('phanquyen.trang_chu') }}" data-report-view="phanquyen"><span>PHÂN QUYỀN HỆ THỐNG</span></a>
```

Các nơi khác cùng dùng tên cũ:

`templates/phanquyen.html` — thẻ tiêu đề trang:

```html
<title>PHÂN QUYỀN HỆ THỐNG — Sổ Đầu Tư</title>
```

`phanquyen.py` — tên menu dự phòng khi chưa có dữ liệu bảng `system_menus`:

```python
        "menu_code": "user-permissions",
        "menu_name": "PHÂN QUYỀN HỆ THỐNG",
```

`db/them_cot_chu_so_huu_va_phan_quyen.sql`:

```sql
('user-permissions',  'PHÂN QUYỀN HỆ THỐNG',   'Quản trị tài khoản & ma trận quyền',                  'admin_panel_settings',   '/phan-quyen/',             5, TRUE)
```

`static/rail-nav.js` — nhãn iframe/aria khi mở Phân quyền tại chỗ:

```javascript
      phanquyen: 'Phân quyền hệ thống'
```

Bảng `system_menus` trên Supabase — dòng `user-permissions` đang là `PHÂN QUYỀN HỆ THỐNG` (dùng cho API `/phan-quyen/api/data`, ma trận quyền và xuất CSV). Cả 5 template nạp script `rail-nav.js` với `?v=202612260220`.

## 2. Nội dung sau khi sửa

Menu trong thanh điều hướng của cả 5 trang đổi sang dạng chữ hoa đầu từ giống các mục khác (`Cổ phiếu`, `Bảng giá`, `Chi tiêu`…):

```html
<a class="rail__item" href="{{ url_for('phanquyen.trang_chu') }}" data-report-view="phanquyen"><span>Phân Quyền Hệ Thống</span></a>
```

`templates/phanquyen.html`:

```html
<title>Phân Quyền Hệ Thống — Sổ Đầu Tư</title>
```

`phanquyen.py`:

```python
        "menu_code": "user-permissions",
        "menu_name": "Phân Quyền Hệ Thống",
```

`db/them_cot_chu_so_huu_va_phan_quyen.sql`:

```sql
('user-permissions',  'Phân Quyền Hệ Thống',   'Quản trị tài khoản & ma trận quyền',                  'admin_panel_settings',   '/phan-quyen/',             5, TRUE)
```

`static/rail-nav.js`:

```javascript
      phanquyen: 'Phân Quyền Hệ Thống'
```

Cả 5 template tăng cache-busting `rail-nav.js`:

```html
<script src="{{ url_for('static', filename='rail-nav.js') }}?v=202612262134"></script>
```

Bảng `system_menus` trên Supabase đã cập nhật dòng `menu_code = 'user-permissions'`:

| Trường | Trước | Sau |
|---|---|---|
| `menu_name` | `PHÂN QUYỀN HỆ THỐNG` | `Phân Quyền Hệ Thống` |

## 3. Thay đổi chi tiết

| Hạng mục | Trước | Sau |
|---|---|---|
| Menu thanh điều hướng (5 trang) | `PHÂN QUYỀN HỆ THỐNG` | `Phân Quyền Hệ Thống` |
| Tiêu đề trang Phân quyền | `PHÂN QUYỀN HỆ THỐNG — Sổ Đầu Tư` | `Phân Quyền Hệ Thống — Sổ Đầu Tư` |
| Tên menu dự phòng (`phanquyen.py`) | `PHÂN QUYỀN HỆ THỐNG` | `Phân Quyền Hệ Thống` |
| Dữ liệu SQL mẫu (`system_menus`) | `PHÂN QUYỀN HỆ THỐNG` | `Phân Quyền Hệ Thống` |
| Bản ghi `system_menus` trên Supabase | `PHÂN QUYỀN HỆ THỐNG` | `Phân Quyền Hệ Thống` |
| Nhãn iframe/aria (`rail-nav.js`) | `Phân quyền hệ thống` | `Phân Quyền Hệ Thống` |
| Cache `rail-nav.js` | `?v=202612260220` | `?v=202612262134` |

Ghi chú: menu thanh điều hướng ở cả 5 template đều đổi cùng một chuỗi.

## 4. Kiểm chứng

- `node --check static/rail-nav.js`: đạt; `python -m py_compile phanquyen.py`: đạt; `git diff --check`: đạt.
- Supabase: đọc lại dòng `user-permissions` sau cập nhật → `Phân Quyền Hệ Thống`.
- Gọi `GET /phan-quyen/api/data` (tài khoản `pb.ngocbich`): `menus[user-permissions].menu_name = "Phân Quyền Hệ Thống"`.
- Trình duyệt headless (Chromium, viewport 1440×1000, tài khoản `pb.ngocbich`):
  - Cả 5 trang `/sodautu/`, `/sodautu/bao-cao-loi-lo`, `/sodautu/dong-tien/`, `/sodautu/chi-tieu/`, `/sodautu/bang-gia/`: menu thanh điều hướng hiển thị `Phân Quyền Hệ Thống`, không còn chuỗi `PHÂN QUYỀN HỆ THỐNG`; nạp `/static/rail-nav.js?v=202612262134`.
  - Bấm menu từ Sổ giao dịch: iframe mở tại chỗ với `title` và `aria-label` là `Phân Quyền Hệ Thống`; tiêu đề iframe `Phân Quyền Hệ Thống — Sổ Đầu Tư`; dòng ma trận quyền hiển thị `Phân Quyền Hệ Thống`.
  - Mở trực tiếp `/phan-quyen/`: `document.title = "Phân Quyền Hệ Thống — Sổ Đầu Tư"`.
  - Ảnh chụp: `C:\Users\HP\AppData\Local\Temp\opencode\pq7-01-menu-inline.png`.
  - Không lỗi console, không request thất bại.

## 5. Ghi chú

- Chỉ đổi chữ hiển thị, không đổi `menu_code`, đường dẫn, quyền hay cấu trúc giao diện.
- Bản ghi `menu_name` trên Supabase được cập nhật để ma trận quyền/API và menu thanh điều hướng đồng nhất.
