# Điều chỉnh bảng kênh Tiết kiệm

- **Thời gian:** 2026-12-17 08:55
- **Loại:** Điều chỉnh UI
- **Tệp liên quan:** `templates/sodautu.html`, `static/ledger.js`
- **Trạng thái:** Hoàn tất

## Yêu cầu (nguyên văn)

> menu kênh đầu tư/tiết kiệm, điều chỉnh theo các yêu cầu sau:
> 1. Loại bỏ 2 cột Loại đầu tư, Lãi/Kỳ vọng
> 2. Cột tổng tiền thành toán (VND): sửa thành Tổng tiền
> 3. Thêm cột lãi dự tính để sau cột Tổng tiền, cột này hệ thống tự tính số tiền lãi sẽ nhận được
> 4. Lãi thực lãnh để sau cột Lãi dự tính: cột này user sẽ tự nhập

## 1. Nội dung hiện tại (trước khi sửa)

```html
<th id="ledger-category-header">Loại đầu tư</th>
<th class="ta-r">Số tiền (VNĐ)</th>
<th class="ta-r" id="ledger-yield-header">Lãi / Kỳ vọng</th>
<th class="ta-r" id="ledger-estimated-interest-header" style="display:none">Lãi dự tính</th>
<th class="ta-r" id="ledger-actual-interest-header" style="display:none">Lãi thực lãnh</th>
```

```javascript
html += truong('Tổng thanh toán (VNĐ)', 'total_amount', {
  kieu: 'number', thapPhan: 0, giaTri: r.total_amount, goiY: '0'
});
```

## 2. Nội dung sau khi sửa

```html
<th class="ta-r" id="ledger-amount-header">Tổng tiền</th>
<th class="ta-r" id="ledger-estimated-interest-header" style="display:none">Lãi dự tính</th>
<th class="ta-r" id="ledger-actual-interest-header" style="display:none">Lãi thực lãnh</th>
```

```javascript
html += truong('Tổng tiền', 'total_amount', {
  kieu: 'number', thapPhan: 0, giaTri: r.total_amount, goiY: '0'
});
```

Ở kênh Tiết kiệm, hai cột `Loại đầu tư` và `Lãi / Kỳ vọng` được ẩn; các cột liên quan cổ phiếu cũng được ẩn để bảng chỉ giữ: Ngày, Tài sản & chi tiết, Tổng tiền, Lãi dự tính, Lãi thực lãnh, Thao tác.

## 3. Thay đổi chi tiết

| Hạng mục | Trước | Sau |
|---|---|---|
| Loại đầu tư | Hiện ở kênh Tiết kiệm | Ẩn |
| Lãi / Kỳ vọng | Hiện ở kênh Tiết kiệm | Ẩn |
| Số tiền | `Số tiền (VNĐ)` / `Tổng thanh toán (VNĐ)` | `Tổng tiền` |
| Lãi dự tính | Có, sau tổng chênh lệch | Giữ, đặt ngay sau Tổng tiền |
| Lãi thực lãnh | Có, sau lãi dự tính | Giữ, cho người dùng nhập |

## 4. Kiểm chứng

- Đã kiểm tra mã bảng và form nhập ở kênh Tiết kiệm.
- Công thức lãi dự tính: `Tổng tiền × lãi suất/năm × kỳ hạn/tháng ÷ 12`, làm tròn đến đồng.

## 5. Ghi chú / việc còn lại

- Không tính thuế trong lãi dự tính.
- Cột Lãi thực lãnh phụ thuộc cột `actual_interest` trong Supabase; nếu chưa có cột, chạy `db/them_cot_actual_interest.sql`.

## 6. Bổ sung sau phản hồi giao diện

- Ẩn thêm hai trường form **Loại đầu tư** và **Lãi / Kỳ vọng** khi đang sửa giao dịch ở kênh Tiết kiệm.
- Thêm phiên bản `?v=202612170901` cho `ledger.css` và `ledger.js` để trình duyệt nạp lại thay vì dùng cache cũ.

## 7. Điều chỉnh hai cột lãi

### Nội dung trước

```javascript
var giaTriLaiThucLanh = dinhDangSo(r.actual_interest, 0);
```

Ô **Lãi thực lãnh** có thể hiển thị `0` khi dữ liệu chưa được người dùng nhập.

### Nội dung sau

```javascript
var giaTriLaiThucLanh = so(r.actual_interest) > 0
  ? dinhDangSo(r.actual_interest, 0)
  : '';
```

Ô **Lãi thực lãnh** để trống nếu chưa có giá trị lớn hơn `0`; người dùng nhập trực tiếp tại cột sau **Lãi dự tính**.

**Lãi dự tính** tiếp tục dùng công thức:

```text
Tổng tiền × lãi suất/năm × kỳ hạn/tháng / 12
```

## 8. Đặt Tổng tiền sau Hình thức tái tục

### Nội dung trước

`Tổng tiền` được render sau nhóm Tự động sinh lời và Tiền mặt, nên trong form Tiết kiệm nó xuất hiện ở hàng phía dưới.

### Nội dung sau

`Tổng tiền` được render ngay sau `Hình thức tái tục` trong form Tiết kiệm.

## 9. Đặt Lãi suất sau Tổng tiền

### Nội dung trước

`Lãi suất (%/năm)` được render sau trường `Lãi thực lãnh`.

### Nội dung sau

Thứ tự form Tiết kiệm: `Hình thức tái tục` → `Tổng tiền` → `Lãi suất (%/năm)` → `Lãi thực lãnh`.

## 10. Đặt Lãi dự tính sau Lãi thực lãnh

Thứ tự bảng Tiết kiệm: `Tổng tiền` → `Lãi thực lãnh` → `Lãi dự tính`.

Trong form Tiết kiệm, `Lãi dự tính` là ô chỉ đọc được đặt ngay sau `Lãi thực lãnh` và tự cập nhật theo:

```text
Tổng tiền × lãi suất/năm × kỳ hạn/tháng / 12
```

## 11. Sửa tên thành Lãi dự kiến

### Nội dung trước

Bảng và form dùng nhãn **Lãi dự tính**, chưa đúng đúng tên người dùng yêu cầu.

### Nội dung sau

Bảng và form dùng thống nhất nhãn **Lãi dự kiến**, nằm sau **Lãi thực lãnh**.

## 12. Khôi phục tên Lãi dự tính

Theo yêu cầu cuối, nhãn hiển thị được khôi phục thành **Lãi dự tính**.
Thứ tự giữ nguyên: **Tổng tiền → Lãi thực lãnh → Lãi dự tính**.

## 13. Xóa dòng thông báo lãi dự kiến dưới form

Dòng phụ hiển thị `Lãi dự kiến 6 tháng: ... (chưa tính thuế)` được ẩn; ô/cột Lãi dự tính vẫn tự tính.

## 14. Đổi thứ tự hai cột lãi

Thứ tự cuối: **Lãi dự tính → Lãi thực lãnh**.

## 17. Hoán đổi nhãn tiêu đề hai cột lãi

Theo yêu cầu, tiêu đề hai cột được hoán đổi:

- Cột **Lãi dự tính** đổi thành **Lãi thực lãnh**.
- Cột **Lãi thực lãnh** đổi thành **Lãi dự tính**.

## 18. Khôi phục thứ tự cuối hai cột lãi

Thứ tự cuối: **Lãi dự tính** nằm trước **Lãi thực lãnh** trong bảng và form.

## 16. Ẩn dòng nguồn giá ở kênh Tiết kiệm

Dòng phụ ở cuối bảng chỉ hiển thị tên nguồn giá ở các kênh có dữ liệu giá.
Khi `state.cat === 'Tiết kiệm'`, phần gợi ý này được đặt về chuỗi rỗng để không hiển thị dòng nguồn giá.

## 19. Khoá ô Lãi thực lãnh trên dòng bảng

Ô **Lãi thực lãnh** trên bảng Tiết kiệm được đặt ở trạng thái readonly.
Giá trị chỉ được chỉnh sửa trong form sau khi người dùng bấm nút Chỉnh sửa (✎).
