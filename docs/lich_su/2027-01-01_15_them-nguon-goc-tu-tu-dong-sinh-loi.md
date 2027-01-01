# Thêm nguồn gốc tiền `Từ Tự Động Sinh Lời`

- **Thời gian:** 2027-01-01 11:58
- **Loại:** Điều chỉnh UI / Dữ liệu danh mục
- **Tệp liên quan:** `db/expense_reference_data.sql`, `specs/spec-menu-nguon-tien.md`, `docs/lich_su/README.md`
- **Trạng thái:** Hoàn tất

## Yêu cầu (nguyên văn)

> thêm nguồn tiền từ tự động sinh lời

(Ảnh khoanh đỏ ô chọn `Nguồn gốc tiền` trong form `Thêm nguồn tiền`: các lựa chọn đang có `Từ Tiền lương`, `Từ Cổ Phiếu`, `Từ Tiết Kiệm`, `Từ Nguồn khác`, `Từ Quản Lý Chi Tiêu`.)

## 1. Nội dung hiện tại (trước khi sửa)

```sql
-- db/expense_reference_data.sql
    ('fund_source', 'Từ Tiền lương', null, null, 1),
    ('fund_source', 'Từ Cổ Phiếu', null, null, 2),
    ('fund_source', 'Từ Tiết Kiệm', null, null, 3),
    ('fund_source', 'Từ Nguồn khác', null, null, 4),
    ('fund_source', 'Từ Quản Lý Chi Tiêu', null, null, 5),
```

```sql
-- Danh sách giữ lại khi chạy lại script
delete from public.expense_reference_data
where option_type = 'fund_source'
  and option_value not in (
      'Từ Tiền lương',
      'Từ Cổ Phiếu',
      'Từ Tiết Kiệm',
      'Từ Nguồn khác',
      'Từ Quản Lý Chi Tiêu'
  );
```

```markdown
<!-- specs/spec-menu-nguon-tien.md -->
- **Nguồn gốc tiền:** `Từ Tiền lương`, `Từ Cổ Phiếu`, `Từ Tiết Kiệm`, `Từ Nguồn khác`, `Từ Quản Lý Chi Tiêu`.
```

CSDL `expense_reference_data` (`fund_source`) trả về 5 lựa chọn trên nên dropdown `Nguồn gốc tiền` (lấy động từ API) không có `Từ Tự Động Sinh Lời`.

## 2. Nội dung sau khi sửa

```sql
-- db/expense_reference_data.sql
    ('fund_source', 'Từ Tiền lương', null, null, 1),
    ('fund_source', 'Từ Cổ Phiếu', null, null, 2),
    ('fund_source', 'Từ Tiết Kiệm', null, null, 3),
    ('fund_source', 'Từ Tự Động Sinh Lời', null, null, 4),
    ('fund_source', 'Từ Nguồn khác', null, null, 5),
    ('fund_source', 'Từ Quản Lý Chi Tiêu', null, null, 6),
```

```sql
-- Danh sách giữ lại khi chạy lại script (đã thêm lựa chọn mới)
delete from public.expense_reference_data
where option_type = 'fund_source'
  and option_value not in (
      'Từ Tiền lương',
      'Từ Cổ Phiếu',
      'Từ Tiết Kiệm',
      'Từ Tự Động Sinh Lời',
      'Từ Nguồn khác',
      'Từ Quản Lý Chi Tiêu'
  );
```

```sql
-- Bổ sung cho CSDL đang chạy
insert into public.expense_reference_data
    (option_type, option_value, default_group, record_type, sort_order)
values
    ('fund_source', 'Từ Tự Động Sinh Lời', null, null, 4)
on conflict (option_type, option_value) do nothing;

update public.expense_reference_data
   set sort_order = 5, updated_at = now()
 where option_type = 'fund_source'
   and option_value = 'Từ Nguồn khác';
update public.expense_reference_data
   set sort_order = 6, updated_at = now()
 where option_type = 'fund_source'
   and option_value = 'Từ Quản Lý Chi Tiêu';
```

```markdown
<!-- specs/spec-menu-nguon-tien.md -->
- **Nguồn gốc tiền:** `Từ Tiền lương`, `Từ Cổ Phiếu`, `Từ Tiết Kiệm`, `Từ Tự Động Sinh Lời`, `Từ Nguồn khác`, `Từ Quản Lý Chi Tiêu`.
```

## 3. Thay đổi chi tiết

| Hạng mục | Trước | Sau |
|---|---|---|
| Lựa chọn `Nguồn gốc tiền` | 5 lựa chọn, không có `Từ Tự Động Sinh Lời` | 6 lựa chọn, thêm `Từ Tự Động Sinh Lời` sau `Từ Tiết Kiệm`, trước `Từ Nguồn khác` |
| Thứ tự hiển thị (`sort_order`) | `Từ Nguồn khác` = 4, `Từ Quản Lý Chi Tiêu` = 5 | `Từ Tự Động Sinh Lời` = 4, `Từ Nguồn khác` = 5, `Từ Quản Lý Chi Tiêu` = 6 |
| Giao diện / JS | Dropdown lấy động từ `state.meta.nguon_goc` | Không cần sửa `static/cashflow.js` hay template; dữ liệu mới tự hiển thị ở form thêm/sửa và bộ lọc `Nguồn gốc tiền` |
| CSDL Supabase | 5 dòng `fund_source` | Đã thêm dòng `Từ Tự Động Sinh Lời` và cập nhật `sort_order` 2 dòng còn lại |
| Tài liệu | Danh sách 5 nguồn gốc | Cập nhật `specs/spec-menu-nguon-tien.md` và `db/expense_reference_data.sql` |

## 4. Kiểm chứng

- `cash.doc_cau_hinh_nguon_tien()` sau cập nhật trả về:
  `nguon_goc = ['Từ Tiền lương', 'Từ Cổ Phiếu', 'Từ Tiết Kiệm', 'Từ Tự Động Sinh Lời', 'Từ Nguồn khác', 'Từ Quản Lý Chi Tiêu']`.
- Không cần đổi mã nguồn nghiệp vụ vì danh sách nguồn gốc được đọc động từ `expense_reference_data` (`fund_source`).
- Không cần tăng cache JS/template.

## 5. Ghi chú / việc còn lại

- Tải lại trang **Nguồn tiền** (Ctrl+F5) để thấy lựa chọn mới trong ô `Nguồn gốc tiền` và bộ lọc nguồn gốc.
