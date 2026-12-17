# Đổi nhãn Mã sổ Tiết kiệm

- **Thời gian:** 2026-12-17 15:31
- **Loại:** Điều chỉnh UI
- **Tệp liên quan:** `static/ledger.js`, `templates/sodautu.html`
- **Trạng thái:** Hoàn tất

## Yêu cầu (nguyên văn)

> menu đầu tư/tiết kiệm điều chỉnh tên cột Mã / Tên tài sản thành Mã sổ TK

## 1. Nội dung hiện tại (trước khi sửa)

```javascript
function nhanTaiSan(cat) {
  return cat === 'Tiết kiệm' ? 'Mã sổ' : 'Mã / Tên tài sản';
}
```

## 2. Nội dung sau khi sửa

```javascript
function nhanTaiSan(cat) {
  return cat === 'Tiết kiệm' ? 'Mã sổ TK' : 'Mã / Tên tài sản';
}
```

## 3. Thay đổi chi tiết

| Hạng mục | Trước | Sau |
|---|---|---|
| Nhãn tài sản ở kênh Tiết kiệm | `Mã sổ` | `Mã sổ TK` |
| Nhãn tài sản ở kênh khác | `Mã / Tên tài sản` | Không đổi |

## 4. Kiểm chứng

- Đã kiểm tra nhãn được lấy từ hàm `nhanTaiSan()` khi form kênh Tiết kiệm render.
- Đã tăng phiên bản cache cho `ledger.css` và `ledger.js`.

## 5. Thêm nút mũi tên chi tiết

Thêm nút mũi tên `⌄`/`⌃` trong cột Thao tác của kênh Tiết kiệm.
Khi mở chi tiết, nút chuyển sang `⌃`; khi thu gọn, nút chuyển sang `⌄`.

## 6. Thêm nội dung Mã sổ TK trên dòng bảng

Trong ô Tài sản & chi tiết của kênh Tiết kiệm, thêm dòng rõ nhãn:

```text
Mã sổ TK: NCB001
```

## 7. Nối Mã số TK vào dòng chi tiết

Dòng phụ Tiết kiệm được ghép tiếp chuỗi `Mã số TK <mã_sổ>` sau lãi thực lãnh,
không tạo dòng riêng.
