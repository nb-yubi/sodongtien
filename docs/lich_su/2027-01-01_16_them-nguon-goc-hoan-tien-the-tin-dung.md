# Thêm 2 nguồn gốc tiền `Hoàn tiền thẻ tín dụng` và `Đổi điểm hoàn tiền`

- **Thời gian:** 2027-01-01 12:00
- **Loại:** Điều chỉnh UI / Dữ liệu danh mục
- **Tệp liên quan:** `db/expense_reference_data.sql`, `specs/spec-menu-nguon-tien.md`, `docs/lich_su/README.md`
- **Trạng thái:** Hoàn tất

## Yêu cầu (nguyên văn)

> thêm giúp 2 loại
> Hoàn tiền thẻ tín dụng và Đổi điểm hoàn tiền

## 1. Nội dung hiện tại (trước khi sửa)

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

```markdown
<!-- specs/spec-menu-nguon-tien.md -->
- **Nguồn gốc tiền:** `Từ Tiền lương`, `Từ Cổ Phiếu`, `Từ Tiết Kiệm`, `Từ Tự Động Sinh Lời`, `Từ Nguồn khác`, `Từ Quản Lý Chi Tiêu`.
```

## 2. Nội dung sau khi sửa

```sql
-- db/expense_reference_data.sql
    ('fund_source', 'Từ Tiền lương', null, null, 1),
    ('fund_source', 'Từ Cổ Phiếu', null, null, 2),
    ('fund_source', 'Từ Tiết Kiệm', null, null, 3),
    ('fund_source', 'Từ Tự Động Sinh Lời', null, null, 4),
    ('fund_source', 'Từ Nguồn khác', null, null, 5),
    ('fund_source', 'Từ Quản Lý Chi Tiêu', null, null, 6),
    ('fund_source', 'Hoàn tiền thẻ tín dụng', null, null, 7),
    ('fund_source', 'Đổi điểm hoàn tiền', null, null, 8),
```

```sql
delete from public.expense_reference_data
where option_type = 'fund_source'
  and option_value not in (
      'Từ Tiền lương',
      'Từ Cổ Phiếu',
      'Từ Tiết Kiệm',
      'Từ Tự Động Sinh Lời',
      'Từ Nguồn khác',
      'Từ Quản Lý Chi Tiêu',
      'Hoàn tiền thẻ tín dụng',
      'Đổi điểm hoàn tiền'
  );
```

```sql
-- Bổ sung cho CSDL đang chạy
insert into public.expense_reference_data
    (option_type, option_value, default_group, record_type, sort_order)
values
    ('fund_source', 'Hoàn tiền thẻ tín dụng', null, null, 7),
    ('fund_source', 'Đổi điểm hoàn tiền', null, null, 8)
on conflict (option_type, option_value) do nothing;
```

```markdown
<!-- specs/spec-menu-nguon-tien.md -->
- **Nguồn gốc tiền:** `Từ Tiền lương`, `Từ Cổ Phiếu`, `Từ Tiết Kiệm`, `Từ Tự Động Sinh Lời`, `Từ Nguồn khác`, `Từ Quản Lý Chi Tiêu`, `Hoàn tiền thẻ tín dụng`, `Đổi điểm hoàn tiền`.
```

## 3. Thay đổi chi tiết

| Hạng mục | Trước | Sau |
|---|---|---|
| Lựa chọn `Nguồn gốc tiền` | 6 lựa chọn | 8 lựa chọn, thêm `Hoàn tiền thẻ tín dụng` (sort 7) và `Đổi điểm hoàn tiền` (sort 8) sau `Từ Quản Lý Chi Tiêu` |
| CSDL Supabase | 6 dòng `fund_source` | Đã thêm 2 dòng mới |
| Giao diện / JS | Dropdown lấy động từ `expense_reference_data` | Không cần sửa mã nguồn; form thêm/sửa và bộ lọc `Nguồn gốc tiền` tự hiển thị |
| Tài liệu | Danh sách 6 nguồn gốc | Cập nhật `specs/spec-menu-nguon-tien.md`, `db/expense_reference_data.sql` |

## 4. Kiểm chứng

- `cash.doc_cau_hinh_nguon_tien()["nguon_goc"]` trả về:
  `['Từ Tiền lương', 'Từ Cổ Phiếu', 'Từ Tiết Kiệm', 'Từ Tự Động Sinh Lời', 'Từ Nguồn khác', 'Từ Quản Lý Chi Tiêu', 'Hoàn tiền thẻ tín dụng', 'Đổi điểm hoàn tiền']`.
- Không cần tăng cache JS/template; chỉ cần tải lại trang Nguồn tiền (Ctrl+F5 nếu còn cache).
