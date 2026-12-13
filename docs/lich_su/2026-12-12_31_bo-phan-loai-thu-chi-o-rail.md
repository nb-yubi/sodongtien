# Bỏ mục "Phân loại thu chi" ở thanh điều hướng trái (màn hình Chi tiêu)

- **Thời gian:** 2026-12-12 23:02
- **Loại:** Điều chỉnh UI
- **Tệp liên quan:** `templates/quanlychitieu.html`, `static/expense.js`, `docs/3.quanlychitieu.md`
- **Trạng thái:** Hoàn tất

## Yêu cầu (nguyên văn)

> bỏ chức năng này
>
> (ảnh chụp: mục **PHÂN LOẠI THU CHI** trong thanh điều hướng trái của màn hình Quản lý chi tiêu — danh sách `Tất cả giao dịch`, `Nạp tiền vào quỹ`, `Chuyển sang đầu tư`, `Ăn uống`, `Nhà cửa`, `Di chuyển`, `Mua sắm`, `Gia đình & Khác` kèm số đếm)

## 1. Nội dung hiện tại (trước khi sửa)

Trong `templates/quanlychitieu.html`, thanh điều hướng trái có thêm một nhóm lọc danh mục:

```html
<nav class="rail__group" id="rail-expense-filters" aria-label="Phân loại thu chi">
  <div class="rail__label">Phân loại thu chi</div>
  <button class="rail__item is-active" type="button" data-cat-filter="all">
    <span>Tất cả giao dịch</span><span class="rail__count" data-count="all">0</span>
  </button>
  <button class="rail__item" type="button" data-cat-filter="Nạp tiền">
    <span>Nạp tiền vào quỹ</span><span class="rail__count" data-count="Nạp tiền">0</span>
  </button>
  <button class="rail__item" type="button" data-cat-filter="Chuyển đầu tư">
    <span>Chuyển sang đầu tư</span><span class="rail__count" data-count="Chuyển đầu tư">0</span>
  </button>
  <button class="rail__item" type="button" data-cat-filter="Ăn uống">
    <span>Ăn uống</span><span class="rail__count" data-count="Ăn uống">0</span>
  </button>
  <button class="rail__item" type="button" data-cat-filter="Nhà cửa">
    <span>Nhà cửa</span><span class="rail__count" data-count="Nhà cửa">0</span>
  </button>
  <button class="rail__item" type="button" data-cat-filter="Di chuyển">
    <span>Di chuyển</span><span class="rail__count" data-count="Di chuyển">0</span>
  </button>
  <button class="rail__item" type="button" data-cat-filter="Mua sắm">
    <span>Mua sắm</span><span class="rail__count" data-count="Mua sắm">0</span>
  </button>
  <button class="rail__item" type="button" data-cat-filter="Gia đình &amp; Khác">
    <span>Gia đình &amp; Khác</span><span class="rail__count" data-count="Gia đình &amp; Khác">0</span>
  </button>
</nav>
```

`static/expense.js` cập nhật số đếm và gắn sự kiện cho nhóm này:

```js
    $$('#rail-expense-filters [data-count]').forEach(function (el) {
      var k = el.dataset.count;
      el.textContent = k === 'all' ? countAll : (count[k] || 0);
    });
```

```js
  function dongBoLocDanhMuc() {
    $$('[data-cat-filter]', $('#rail-expense-filters')).forEach(function (x) {
      x.classList.toggle('is-active', x.dataset.catFilter === state.cat);
    });
    $('#category-select').value = state.cat;
  }
```

```js
    // Rail lọc
    $('#rail-expense-filters').addEventListener('click', function (e) {
      var nut = e.target.closest('[data-cat-filter]');
      if (!nut) return;
      state.cat = nut.dataset.catFilter;
      dongBoLocDanhMuc();
      dongRail();
      renderTable();
    });
```

Đặc tả `docs/3.quanlychitieu.md` cũng mô tả bộ lọc này:

```markdown
    - Bộ lọc nhanh theo **Phân loại thu chi** (`data-cat-filter`):
      - `Tất cả giao dịch` (`all`)
      - `Nạp tiền vào quỹ` (`Nạp tiền`)
      - `Chuyển sang đầu tư` (`Chuyển đầu tư`)
      - 5 danh mục chi tiêu: `Ăn uống`, `Nhà cửa`, `Di chuyển`, `Mua sắm`, `Gia đình & Khác`.
```

## 2. Nội dung sau khi sửa

`templates/quanlychitieu.html` — chỉ còn nhóm điều hướng màn hình và thanh ngân sách:

```html
<nav class="rail__group">
  <div class="rail__label">Màn hình</div>
  <a class="rail__link" href="{{ url_for('sodautu.trang_chu') }}">Sổ giao dịch <span aria-hidden="true">→</span></a>
  <a class="rail__link" href="{{ url_for('sodautu.bao_cao_loi_lo') }}">Báo cáo lời lỗ CP <span aria-hidden="true">→</span></a>
  <a class="rail__link" href="{{ url_for('cash.trang_chu') }}">Quản lý dòng tiền <span aria-hidden="true">→</span></a>
  <a class="rail__link is-active" href="{{ url_for('chitieu.trang_chu') }}" aria-current="page">
    Chi tiêu <span class="rail__count" id="rail-expense-count">0</span>
  </a>
</nav>

<div class="budget-meter">
```

`static/expense.js` — bỏ phần cập nhật số đếm và sự kiện của nhóm lọc:

```js
  function renderRail(dsThang) {
    var countAll = dsThang.length;
    $('#rail-expense-count').textContent = countAll;
```

```js
  function dongBoLocDanhMuc() {
    $('#category-select').value = state.cat;
  }
```

```js
    // Tháng
    $('#month-select').addEventListener('change', function (e) {
      state.month = e.target.value;
      renderAll();
    });

    // Bộ lọc danh mục
    $('#category-select').addEventListener('change', function (e) {
      state.cat = e.target.value;
      dongBoLocDanhMuc();
      renderTable();
    });
```

`docs/3.quanlychitieu.md` — bỏ mô tả bộ lọc ở thanh trái:

```markdown
  - **Thanh điều hướng trái (`aside#category-rail`)**:
    - Điều hướng giữa 4 màn hình chính: `Sổ giao dịch`, `Báo cáo lời lỗ CP`, `Quản lý dòng tiền`, `Quản lý chi tiêu` (đang chọn, hiển thị tổng số giao dịch `#rail-expense-count`).
    - Thanh chỉ báo **Đã dùng ngân sách** (`#rail-budget-pct`, `#rail-budget-bar`) hiển thị tỷ lệ chi tiêu so với hạn mức tháng.
```

## 3. Thay đổi chi tiết

| Hạng mục | Trước | Sau |
|---|---|---|
| Nhóm "Phân loại thu chi" ở thanh trái | Có, 8 nút lọc | Đã bỏ khỏi giao diện |
| Số đếm theo danh mục ở thanh trái | Cập nhật qua `#rail-expense-filters` | Không còn |
| Bộ lọc danh mục ở thanh công cụ (`#category-select`) | Có | Giữ nguyên, vẫn lọc được |
| Điều hướng màn hình + số giao dịch `#rail-expense-count` | Có | Giữ nguyên |
| Thanh "Đã dùng ngân sách" | Nằm dưới nhóm lọc | Giữ nguyên, dịch lên ngay dưới nhóm điều hướng |
| Mã JS phụ thuộc nhóm lọc cũ | 3 chỗ | Đã bỏ, không còn tham chiếu phần tử không tồn tại |
| Đặc tả `docs/3.quanlychitieu.md` | Có mục bộ lọc nhanh | Đã cập nhật theo giao diện mới |

## 4. Kiểm chứng

Dựng bản xem trước tĩnh từ template, chạy trình duyệt headless ở chế độ tối:

- `#rail-expense-filters` = 0 phần tử; `[data-cat-filter]` = 0 phần tử.
- Nội dung thanh trái chỉ còn: nhóm **Màn hình** (4 liên kết) và thẻ **Đã dùng ngân sách**.
- `#category-select` vẫn tồn tại và hoạt động như bộ lọc danh mục duy nhất.
- **0 lỗi console, 0 yêu cầu mạng thất bại** — không còn lỗi do phần tử đã xóa.
- Ảnh chụp xác nhận bố cục thanh trái gọn, thanh ngân sách dồn xuống đáy như thiết kế.

## 5. Ghi chú / việc còn lại

- Quy tắc CSS riêng cho `#category-rail` trong `static/expense.css` (`padding-bottom`, khoảng cách nhóm) vẫn được giữ vì còn dùng cho nhóm điều hướng màn hình.
- Bộ lọc theo danh mục vẫn dùng được ở thanh công cụ phía trên bảng (ô "Mọi danh mục"), nên không mất khả năng lọc.
