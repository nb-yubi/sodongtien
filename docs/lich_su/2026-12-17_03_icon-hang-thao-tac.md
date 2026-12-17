# Cải thiện icon cột Thao tác

- **Thời gian:** 2026-12-17 15:39
- **Loại:** Điều chỉnh UI
- **Tệp liên quan:** `templates/sodautu.html`, `static/ledger.js`, `static/ledger.css`
- **Trạng thái:** Hoàn tất

## Yêu cầu (nguyên văn)

> icon bạn để ngang hàng với icon sửa và xóa nha
> tôi thấy vẫn chưa điều chỉnh, nó nhìn vô xấu quá, nếu bạn có icon nào tốt hơn thì có thể tự điều chỉnh cũng được

## 1. Nội dung hiện tại (trước khi sửa)

Icon mở/thu gọn dùng ký tự `⌄/⌃`; icon Sửa và Xóa dùng ký tự `✎/🗑`, nhìn không đồng nhất.

```javascript
(state.editingId === r.id ? '⌃' : '⌄')
```

## 2. Nội dung sau khi sửa

Ba nút dùng SVG nét mảnh đồng nhất:

- Chevron xuống/lên để mở hoặc thu gọn chi tiết
- Bút chì để sửa
- Thùng rác để xóa

```javascript
<svg class="icon" viewBox="0 0 24 24" aria-hidden="true">
  <use href="#i-chevron-down"></use>
</svg>
```

## 3. Thay đổi chi tiết

| Hạng mục | Trước | Sau |
|---|---|---|
| Mở/thu gọn | Ký tự `⌄/⌃` | SVG chevron xuống/lên |
| Sửa | Ký tự `✎` | SVG bút chì |
| Xóa | Ký tự `🗑` | SVG thùng rác |
| Bố trí | Ba nút chưa đồng nhất kiểu icon | Ba nút ngang hàng, SVG 14px |

## 4. Kiểm chứng

- Đã kiểm tra cú pháp JavaScript.
- Đã kiểm tra các symbol `i-chevron-down`, `i-chevron-up`, `i-edit`, `i-trash`.

## 5. Khôi phục chevron trực tiếp

Chevron được chuyển sang SVG `<path>` nội tuyến trong nút mở/thu gọn để tránh phụ thuộc symbol và không bị mất icon.

## 6. Tách xem chi tiết và chỉnh sửa

Nút chevron chỉ mở khung **Chi tiết sổ tiết kiệm** ở chế độ chỉ xem.
Các trường trong khung này không có ô nhập liệu và không có nút lưu.
Chỉ nút ✎ mới mở form chỉnh sửa và cho phép nhập dữ liệu.

## 7. Dùng chung giao diện form

Khung xem chi tiết sử dụng lại `formHTML()` của form Thêm/Sửa, với đầy đủ bố cục và nhãn trường.
Các `input` và `select` trong khung xem bị disabled; phần `Lãi dự tính` được điền sẵn để hiển thị.

## 8. Đồng bộ cùng số cột với form sửa

Khung xem và form sửa đều dùng:

- wrapper `edit-card`
- grid `form-grid`
- cùng 4 cột trên desktop
- cùng xử lý `capNhatNhom()` để hiển thị đúng trường theo kênh Tiết kiệm
