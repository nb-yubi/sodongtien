# Viết hoa chữ đầu mỗi từ ở tên menu con

- **Thời gian:** 2026-12-27 20:02
- **Loại:** Điều chỉnh UI
- **Tệp liên quan:** `templates/sodautu.html`, `templates/baocaoloilocophieu.html`, `templates/bc_banggia.html`, `templates/quanlychitieu.html`, `templates/quanlydongtien.html`
- **Trạng thái:** Hoàn tất

## Yêu cầu (nguyên văn)

> điều chỉnh trên menu con, tên menu mỗi chữ đứng đầu của một từ viết In Hoa, làm giống menu Phân quyền hệ thống

Ảnh chụp thanh điều hướng trái khoanh đỏ các menu con: nhóm `KÊNH ĐẦU TƯ` (`Cổ phiếu`, `Tiết kiệm`, `Chứng chỉ quỹ`, `Tự động sinh lời`), nhóm `THU CHI` (`Nguồn tiền`, `Chi tiêu`), nhóm `BÁO CÁO` (`Cổ phiếu`, `Bảng giá`), đối chiếu mục `Phân Quyền Hệ Thống` đã viết hoa chữ đầu mỗi từ.

## 1. Nội dung trước khi sửa

### HTML — `templates/sodautu.html`

```html
          <button class="rail__item is-active" type="button" data-cat="Cổ phiếu">
            <span>Cổ phiếu</span><span class="rail__count" data-count="Cổ phiếu">0</span>
          </button>
          <button class="rail__item" type="button" data-cat="Tiết kiệm">
            <span>Tiết kiệm</span><span class="rail__count" data-count="Tiết kiệm">0</span>
          </button>
          <button class="rail__item" type="button" data-cat="Chứng chỉ quỹ">
            <span>Chứng chỉ quỹ</span><span class="rail__count" data-count="Chứng chỉ quỹ">0</span>
          </button>
          <button class="rail__item" type="button" data-cat="Tự động sinh lời">
            <span>Tự động sinh lời</span><span class="rail__count" data-count="Tự động sinh lời">0</span>
          </button>
```

```html
          <button class="rail__item" type="button" data-view="nguon-tien">
            <span>Nguồn tiền</span>
          </button>
          {% endif %}
          {% if q_expense.get('can_see_menu') and q_expense.get('can_view') %}
          <button class="rail__item" type="button" data-view="chi-tieu">
            <span>Chi tiêu</span>
          </button>
```

```html
          <a class="rail__item" href="{{ url_for('sodautu.bao_cao_loi_lo') }}" data-report-view="stock"><span>Cổ phiếu</span></a>
          <a class="rail__item" href="{{ url_for('bc_banggia.trang_chu') }}" data-report-view="price"><span>Bảng giá</span></a>
```

### HTML — các trang còn lại

```html
<!-- baocaoloilocophieu.html, bc_banggia.html, quanlychitieu.html, quanlydongtien.html -->
<a class="rail__item" ...><span>Cổ phiếu</span></a>
<a class="rail__item" ...><span>Bảng giá</span></a>
```

## 2. Nội dung sau khi sửa

### HTML — `templates/sodautu.html`

Chỉ đổi chữ hiển thị; giữ nguyên giá trị kỹ thuật `data-cat`, `data-count`, `data-view`, `data-report-view` để logic và dữ liệu không đổi:

```html
          <button class="rail__item is-active" type="button" data-cat="Cổ phiếu">
            <span>Cổ Phiếu</span><span class="rail__count" data-count="Cổ phiếu">0</span>
          </button>
          <button class="rail__item" type="button" data-cat="Tiết kiệm">
            <span>Tiết Kiệm</span><span class="rail__count" data-count="Tiết kiệm">0</span>
          </button>
          <button class="rail__item" type="button" data-cat="Chứng chỉ quỹ">
            <span>Chứng Chỉ Quỹ</span><span class="rail__count" data-count="Chứng chỉ quỹ">0</span>
          </button>
          <button class="rail__item" type="button" data-cat="Tự động sinh lời">
            <span>Tự Động Sinh Lời</span><span class="rail__count" data-count="Tự động sinh lời">0</span>
          </button>
```

```html
          <button class="rail__item" type="button" data-view="nguon-tien">
            <span>Nguồn Tiền</span>
          </button>
          {% endif %}
          {% if q_expense.get('can_see_menu') and q_expense.get('can_view') %}
          <button class="rail__item" type="button" data-view="chi-tieu">
            <span>Chi Tiêu</span>
          </button>
```

```html
          <a class="rail__item" href="{{ url_for('sodautu.bao_cao_loi_lo') }}" data-report-view="stock"><span>Cổ Phiếu</span></a>
          <a class="rail__item" href="{{ url_for('bc_banggia.trang_chu') }}" data-report-view="price"><span>Bảng Giá</span></a>
```

### HTML — các trang còn lại

```html
<!-- baocaoloilocophieu.html, bc_banggia.html, quanlychitieu.html, quanlydongtien.html -->
<a class="rail__item" ...><span>Cổ Phiếu</span></a>
<a class="rail__item" ...><span>Bảng Giá</span></a>
```

## 3. Thay đổi chi tiết

| Menu con | Trước | Sau |
|---|---|---|
| Cổ phiếu (kênh đầu tư) | `Cổ phiếu` | `Cổ Phiếu` |
| Tiết kiệm | `Tiết kiệm` | `Tiết Kiệm` |
| Chứng chỉ quỹ | `Chứng chỉ quỹ` | `Chứng Chỉ Quỹ` |
| Tự động sinh lời | `Tự động sinh lời` | `Tự Động Sinh Lời` |
| Nguồn tiền | `Nguồn tiền` | `Nguồn Tiền` |
| Chi tiêu (menu con) | `Chi tiêu` | `Chi Tiêu` |
| Cổ phiếu (Báo cáo) | `Cổ phiếu` | `Cổ Phiếu` |
| Bảng giá | `Bảng giá` | `Bảng Giá` |

- Không đổi tên nhóm mẹ (`Kênh đầu tư`, `Thu chi`, `Báo cáo`, `Dữ liệu hệ thống`), không đổi liên kết cấp 1 (`Màn hình`: `Sổ giao dịch`, `Báo cáo lời lỗ CP`, `Chi tiêu`), không đổi giá trị `data-cat`/`data-count`/`data-view`/`data-report-view`.
- Không sửa `phanquyen.py`, SQL hay dữ liệu Supabase vì tên menu con nằm tĩnh trong template.

## 4. Kiểm chứng

- Trình duyệt headless (Chromium), tài khoản `pb.ngocbich`:
  - `/sodautu/`: đủ 9 mục menu con hiển thị đúng `Cổ Phiếu`, `Tiết Kiệm`, `Chứng Chỉ Quỹ`, `Tự Động Sinh Lời`, `Nguồn Tiền`, `Chi Tiêu`, `Cổ Phiếu`, `Bảng Giá`, `Phân Quyền Hệ Thống`.
  - Bấm lần lượt 4 kênh đầu tư vẫn chuyển `is-active` đúng theo `data-cat` gốc.
  - `/sodautu/bao-cao-loi-lo`, `/sodautu/bang-gia/`, `/sodautu/chi-tieu/`, `/sodautu/dong-tien/`: menu con Báo cáo đều hiển thị `Cổ Phiếu`, `Bảng Giá`; riêng trang Dòng tiền có thêm mục `Phân Quyền Hệ Thống`.
  - Không lỗi console, không request thất bại.
- Ảnh chụp: `docs/lich_su/anh/2026-12-27_03_menu-con-viet-hoa.png`.
