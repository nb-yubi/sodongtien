# Chi tiêu: thêm 2 danh mục `Gửi Q Như` và `39 đường số 3`

- **Thời gian:** 2026-12-22 11:51
- **Loại:** Dữ liệu / Điều chỉnh UI
- **Tệp liên quan:** CSDL `expense_reference_data`, `static/expense.js`, `static/ledger.css`, `static/theme.css`, `docs/3.quanlychitieu.md`
- **Trạng thái:** Hoàn tất

## Yêu cầu (nguyên văn)

> phần danh mục chi tiêu thêm 2 loại :
> Gửi Q Như
> 39 đường số 3

## 1. Nội dung hiện tại (trước khi sửa)

Bảng `expense_reference_data` có 7 danh mục chi (`record_type = 'expense'`): Ăn uống, Nhà cửa, Di chuyển, Mua sắm, Gia đình & Khác (id 7–11), cộng 2 danh mục không chi (Nạp tiền, Chuyển đầu tư).

`static/expense.js`:

```javascript
  var MAU_DANH_MUC = {
    'Ăn uống': 'var(--cat-td)',
    'Nhà cửa': 'var(--cat-tk)',
    'Di chuyển': 'var(--cat-ccq)',
    'Mua sắm': 'var(--cat-shop)',
    'Gia đình & Khác': 'var(--cat-tm)'
  };
```

`docs/3.quanlychitieu.md` ghi "Chi tiêu theo 5 danh mục", "tổng tiền của 5 nhóm chi".

## 2. Nội dung sau khi sửa

Thêm 2 dòng vào `expense_reference_data` (qua `get_supabase()`, không lưu/đọc API key):

| id | option_type | option_value | default_group | record_type | sort_order |
|---|---|---|---|---|---|
| 25 | category | Gửi Q Như | Linh hoạt | expense | 8 |
| 26 | category | 39 đường số 3 | Thiết yếu | expense | 9 |

`static/expense.js` — bổ sung màu cho biểu đồ:

```javascript
    'Gia đình & Khác': 'var(--cat-tm)',
    'Gửi Q Như': 'var(--cat-gui)',
    '39 đường số 3': 'var(--cat-dia)'
```

`static/ledger.css` (sáng) và `static/theme.css` (tối) — thêm 2 token:

```css
  --cat-gui: #0f6b5c;   /* sáng */   --cat-gui: #78d6bd;  /* tối */
  --cat-dia: #8a5a9e;   /* sáng */   --cat-dia: #c6a6e6;  /* tối */
```

Version JS: `?v=202612221150`. `docs/3.quanlychitieu.md` đổi 5 → 7 danh mục/nhóm chi và liệt kê tên mới.

## 3. Thay đổi chi tiết

| Hạng mục | Trước | Sau |
|---|---|---|
| Số danh mục chi | 5 | 7 |
| `Gửi Q Như` | chưa có | danh mục chi, nhóm mặc định `Linh hoạt`, sort 8 |
| `39 đường số 3` | chưa có | danh mục chi, nhóm mặc định `Thiết yếu`, sort 9 |
| Màu biểu đồ | mặc định `var(--outline)` (xám) | `--cat-gui` (xanh ngọc) / `--cat-dia` (tím) |

Nhóm mặc định được chọn theo ngữ nghĩa; có thể đổi bằng cách cập nhật cột `default_group` của 2 dòng id 25, 26.

## 4. Kiểm chứng

- `/sodautu/chi-tieu/api/data` → `STATUS 200`, danh sách danh mục chi trả về: `['Ăn uống', 'Nhà cửa', 'Di chuyển', 'Mua sắm', 'Gia đình & Khác', 'Gửi Q Như', '39 đường số 3']`; `nhom_mac_dinh` mới = `{'Gửi Q Như': 'Linh hoạt', '39 đường số 3': 'Thiết yếu'}` — hợp lệ với kiểm tra `default_group ∈ nhom` trong `doc_cau_hinh()`.
- `node --check static/expense.js`: không lỗi cú pháp.
- Trình duyệt headless, 0 lỗi console, 0 request thất bại:
  - Dropdown biểu mẫu `#ef-category` và bộ lọc `#category-select` đều có 2 tên mới.
  - Biểu đồ `Cơ cấu chi tiêu theo danh mục` có 7 dòng; 2 dòng mới có màu `var(--cat-gui)` / `var(--cat-dia)`; ghi chú `2 khoản chi · 1/7 nhóm`.
- Ảnh chụp: `docs/lich_su/anh/2026-12-22_09_them-2-danh-muc-chi.png`.

## 5. Ghi chú / việc còn lại

- Đây là thay đổi dữ liệu trên CSDL dùng chung; các màn hình khác đọc cùng bảng `expense_reference_data` nhưng lọc theo `option_type`, nên không bị ảnh hưởng.
- Chưa có giao dịch nào dùng 2 danh mục mới; khi chọn trong biểu mẫu, ô `Phân nhóm` sẽ tự điền theo `default_group` ở trên.
- Nếu muốn đổi nhóm mặc định hoặc thứ tự hiển thị, cập nhật `default_group` / `sort_order` của id 25, 26.
