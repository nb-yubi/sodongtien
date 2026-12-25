# Quản lý chi tiêu — thêm mới khoản chi: chọn danh mục không tự động chọn nhóm chi

- **Thời gian:** 2026-12-23 21:22
- **Loại:** Điều chỉnh UI
- **Tệp liên quan:** `static/expense.js`, `templates/quanlychitieu.html`, `docs/3.quanlychitieu.md`
- **Trạng thái:** Hoàn tất

## Yêu cầu (nguyên văn)

> điều chỉnh khi thêm mới khoản chi, chọn danh mục không tự động chọn nhóm chi

Diễn giải: ở chế độ **Thêm khoản chi**, khi người dùng đổi **Danh mục** thì **Nhóm chi** không tự động đổi theo nhóm mặc định của danh mục. Chế độ **Sửa giao dịch** giữ nguyên hành vi cũ (đổi danh mục thì cập nhật nhóm chi theo nhóm mặc định).

## 1. Nội dung hiện tại (trước khi sửa)

`static/expense.js` — sự kiện đổi danh mục luôn tự cập nhật nhóm chi ở cả thêm mới lẫn sửa:

```javascript
    $('#ef-category').addEventListener('change', function () {
      var cat = this.value;
      var nhomMacDinh = state.meta.nhom_mac_dinh || {};
      if (nhomMacDinh[cat]) $('#ef-group').value = tenNhom(nhomMacDinh[cat]);
    });
```

`templates/quanlychitieu.html`:

```html
<script src="{{ url_for('static', filename='expense.js') }}?v=202612232031"></script>
```

## 2. Nội dung sau khi sửa

`static/expense.js` — chỉ tự cập nhật nhóm chi khi đang sửa giao dịch (có `state.editingId`); thêm mới thì giữ nguyên nhóm chi người dùng đang thấy/chọn:

```javascript
    $('#ef-category').addEventListener('change', function () {
      // Thêm mới: chọn danh mục không tự động chọn nhóm chi; chỉ đổi nhóm khi sửa giao dịch.
      if (!state.editingId) return;
      var cat = this.value;
      var nhomMacDinh = state.meta.nhom_mac_dinh || {};
      if (nhomMacDinh[cat]) $('#ef-group').value = tenNhom(nhomMacDinh[cat]);
    });
```

`templates/quanlychitieu.html` — tăng phiên bản cache JS:

```html
<script src="{{ url_for('static', filename='expense.js') }}?v=202612232122"></script>
```

`docs/3.quanlychitieu.md` — ghi rõ hành vi:

```markdown
- **Phân nhóm** (`#ef-group`): ẩn `Nạp tiền`, `Đầu tư`; có `Thiết yếu`, `Linh hoạt`, `Khẩn Cấp`, `Cố Định`. Khi **thêm mới**, chọn danh mục không tự động chọn/đổi nhóm chi; chỉ khi **sửa giao dịch** đổi danh mục mới cập nhật nhóm chi theo nhóm mặc định của danh mục.
```

## 3. Thay đổi chi tiết

| Hạng mục | Trước | Sau |
|---|---|---|
| Thêm mới: đổi Danh mục `Ăn uống` → `Mua sắm` | Nhóm chi tự đổi `Thiết yếu` → `Linh hoạt` | Nhóm chi giữ nguyên `Thiết yếu` (không tự chọn) |
| Sửa giao dịch: đổi Danh mục `Ăn uống` → `Mua sắm` | Nhóm chi đổi `Thiết yếu` → `Linh hoạt` | Giữ nguyên: đổi `Thiết yếu` → `Linh hoạt` |
| Cache JS | `?v=202612232031` | `?v=202612232122` |

## 4. Kiểm chứng

- `node --check static/expense.js`: cú pháp hợp lệ.
- Trình duyệt headless (đã đăng nhập bằng session cookie hợp lệ), mở `http://127.0.0.1:5000/sodautu/chi-tieu/`: 0 lỗi console, 0 request thất bại, không có toast lỗi.
- **Thêm khoản chi:** mở form (`category = Ăn uống`, `group = Thiết yếu`), đổi danh mục sang `Mua sắm` → `group` vẫn là `Thiết yếu`.
- **Sửa giao dịch:** mở dòng `Ăn uống` / `Thiết yếu`, đổi danh mục sang `Mua sắm` → `group` đổi thành `Linh hoạt` như cũ.

## 5. Ghi chú / việc còn lại

- Chỉ sửa `static/expense.js` (và tăng cache JS), không thay đổi backend hay dữ liệu.
- Người dùng tải lại trang Quản lý chi tiêu (Ctrl+F5) để nhận JS phiên bản mới.
