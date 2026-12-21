# Tạo menu Nguồn tiền

- **Thời gian:** 2026-12-19 13:27
- **Loại:** UI mới / Dữ liệu / Điều chỉnh UI
- **Tệp liên quan:** `templates/sodautu.html`, `templates/quanlydongtien.html`, `static/ledger.js`, `static/cashflow.js`, `static/cashflow.css`, `cash.py`, `db/expense_reference_data.sql`, `tests/test_expense_reference_data.py`
- **Trạng thái:** Hoàn tất

## Yêu cầu (nguyên văn)

> Dựa vào file spec-menu-nguon-tien.md để tạo menu mới.

## 1. Nội dung hiện tại (trước khi sửa)

Mục `Thu chi` trong `templates/sodautu.html` chỉ có `Tiền mặt` và `Chi tiêu`.

```html
<button class="rail__item" type="button" data-cat="Tiền mặt">
  <span>Tiền mặt</span><span class="rail__count" data-count="Tiền mặt">0</span>
</button>
<button class="rail__item" type="button" data-view="chi-tieu">
  <span>Chi tiêu</span>
</button>
```

Form dòng tiền có bốn điều khiển chính và một nguồn nhập tự do:

```html
<select id="cf-action">
  <option value="Nạp tiền">Nạp tiền (+)</option>
  <option value="Tái đầu tư">Tái đầu tư (−)</option>
  <option value="Rút tiền">Rút tiền (−)</option>
</select>
<input id="cf-source" list="source-options" placeholder="VD: TK Chứng khoán VPS">
```

## 2. Nội dung sau khi sửa

Mục `Nguồn tiền` được thêm vào nhóm `Thu chi`, trước `Chi tiêu`.

```html
<button class="rail__item" type="button" data-cat="Tiền mặt">
  <span>Tiền mặt</span><span class="rail__count" data-count="Tiền mặt">0</span>
</button>
<button class="rail__item" type="button" data-view="nguon-tien">
  <span>Nguồn tiền</span>
</button>
<button class="rail__item" type="button" data-view="chi-tieu">
  <span>Chi tiêu</span>
</button>
```

Form được tổ chức theo đủ 6 trường: Ngày, Nạp/Rút, Số tiền, Nguồn gốc, Mục đích rút, Ghi chú.

```html
<select id="cf-action">
  <option value="Nạp tiền">Nạp tiền (+)</option>
  <option value="Rút tiền">Rút tiền (−)</option>
</select>
<select id="cf-source-origin">
  <option value="">Chọn nguồn gốc</option>
</select>
<select id="cf-withdraw-purpose" disabled>
  <option value="">Chọn mục đích</option>
</select>
```

## 3. Thay đổi chi tiết

| Hạng mục | Trước | Sau |
|---|---|---|
| Vị trí menu | Chưa có | Trong nhóm Thu chi, trước Chi tiêu |
| Tầng thống kê | 4 KPI dòng tiền cũ | Số tiền còn lại, đã nạp, đã rút |
| Tầng tra tìm | Cùng khu vực bảng | Nằm riêng phía trên form |
| Nạp/Rút | Có thêm Tái đầu tư | Chỉ còn Nạp tiền và Rút tiền |
| Nguồn gốc | Nhập tự do | Lấy từ `expense_reference_data.option_type = fund_source` |
| Mục đích rút | Không có | Lấy từ `expense_reference_data.option_type = withdraw_purpose` |
| Xem chi tiết | Chưa có | Hàng chi tiết chỉ đọc mở/đóng được |
| Sửa/Xóa | Chỉ xóa | Có sửa và xóa; rút Chi tiêu đồng bộ sang Quản lý chi tiêu |

## 4. Kiểm chứng

- Đã compile thành công các tệp Python `app.py`, `cash.py`, `chitieu.py`.
- Đã chạy 6 test trong `tests/test_expense_reference_data.py`; tất cả đạt.
- Đã kiểm tra `git diff --check`.

## 5. Ghi chú / việc còn lại

- Cần chạy SQL `db/expense_reference_data.sql` trong Supabase để mở rộng `option_type` và nạp danh mục nguồn gốc/mục đích rút.
- Cần khởi động lại ứng dụng sau khi chạy SQL để nạp danh mục mới.
