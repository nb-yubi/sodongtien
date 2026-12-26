# Thêm menu mẹ `DỮ LIỆU HỆ THỐNG` và đổi tên `PHÂN QUYỀN HỆ THỐNG`

- **Thời gian:** 2026-12-26 09:50
- **Loại:** Điều chỉnh UI + menu
- **Tệp liên quan:** `templates/sodautu.html`, `templates/quanlydongtien.html`, `templates/quanlychitieu.html`, `templates/baocaoloilocophieu.html`, `templates/bc_banggia.html`, `templates/phanquyen.html`, `phanquyen.py`, `db/them_cot_chu_so_huu_va_phan_quyen.sql`
- **Trạng thái:** Hoàn tất

## Yêu cầu (nguyên văn)

> bạn thêm menu mẹ tên là DỮ LIỆU HỆ THỐNG bên dưới menu BÁO CÁO giúp tôi
> và menu Phân quyền này sẽ là menu con của DỮ LIỆU HỆ THỐNG, đặt tên là "PHÂN QUYỀN HỆ THỐNG"

## 1. Nội dung hiện tại (trước khi sửa)

Thanh điều hướng chỉ có nhóm menu mẹ `Báo cáo` (và `Thu chi` ở Sổ giao dịch); màn hình Phân quyền chỉ vào được qua thẻ ở `/index`, chưa có mục trong thanh điều hướng:

```html
    <nav class="rail__group" aria-label="Báo cáo">
      <div class="rail__nav" data-rail-nav>
        <button class="rail__parent" type="button" data-rail-parent aria-expanded="true" aria-controls="rail-bao-cao">
          <span class="rail__label">Báo cáo</span>
          <span class="rail__chev" aria-hidden="true"></span>
        </button>
        <div class="rail__children is-open" id="rail-bao-cao" data-rail-children>
          <a class="rail__item" href="{{ url_for('sodautu.bao_cao_loi_lo') }}" data-report-view="stock"><span>Cổ phiếu</span></a>
          <a class="rail__item" href="{{ url_for('bc_banggia.trang_chu') }}"><span>Bảng giá</span></a>
        </div>
      </div>
    </nav>
```

`phanquyen.py` — tên menu `user-permissions`:

```python
        "menu_name": "Phân quyền người dùng",
```

`templates/phanquyen.html` — tiêu đề và `<h1>`:

```html
<title>Phân quyền người dùng — Sổ Đầu Tư</title>
```

```html
        <h1>Phân quyền người dùng</h1>
```

## 2. Nội dung sau khi sửa

Thêm nhóm menu mẹ `DỮ LIỆU HỆ THỐNG` ngay bên dưới nhóm `Báo cáo` ở cả 5 template có thanh điều hướng (`sodautu.html`, `quanlydongtien.html`, `quanlychitieu.html`, `baocaoloilocophieu.html`, `bc_banggia.html`); chỉ hiện khi tài khoản có quyền `user-permissions` `can_see_menu` và `can_view`; menu con `PHÂN QUYỀN HỆ THỐNG` trỏ tới `/phan-quyen/`:

```html
    {% set q_phan_quyen = quyen.get('user-permissions', {}) %}
    {% if q_phan_quyen.get('can_see_menu') and q_phan_quyen.get('can_view') %}
    <nav class="rail__group" aria-label="Dữ liệu hệ thống">
      <div class="rail__nav" data-rail-nav>
        <button class="rail__parent" type="button" data-rail-parent aria-expanded="true" aria-controls="rail-con-du-lieu-he-thong">
          <span class="rail__label">DỮ LIỆU HỆ THỐNG</span>
          <span class="rail__chev" aria-hidden="true"></span>
        </button>
        <div class="rail__children is-open" id="rail-con-du-lieu-he-thong" data-rail-children>
          <a class="rail__item" href="{{ url_for('phanquyen.trang_chu') }}"><span>PHÂN QUYỀN HỆ THỐNG</span></a>
        </div>
      </div>
    </nav>
    {% endif %}
```

(Ở `sodautu.html` dùng thẻ `<div class="rail__group" aria-label="Dữ liệu hệ thống">` cho đồng bộ với nhóm `Báo cáo` của trang này.)

Đổi tên menu `user-permissions` thành `PHÂN QUYỀN HỆ THỐNG`:
- `phanquyen.py` (`MENU_MAC_DINH`), `db/them_cot_chu_so_huu_va_phan_quyen.sql`, và đã cập nhật cột `menu_name` trong bảng `system_menus` trên Supabase.
- `templates/phanquyen.html`: `<title>PHÂN QUYỀN HỆ THỐNG — Sổ Đầu Tư</title>`, `<h1>PHÂN QUYỀN HỆ THỐNG</h1>`.

## 3. Kiểm tra

- Flask test client với `pb.ngocbich`: cả 5 trang có thanh điều hướng đều hiển thị `DỮ LIỆU HỆ THỐNG` và `PHÂN QUYỀN HỆ THỐNG`; `/index` hiển thị thẻ menu `PHÂN QUYỀN HỆ THỐNG`.
- `system_menus`: `user-permissions` → `PHÂN QUYỀN HỆ THỐNG`.
