# Đổi cột "Hình thức tái tục" (kênh Tiết kiệm) sang danh sách xổ xuống

- **Thời gian:** 2026-12-17 18:35
- **Loại:** Điều chỉnh UI
- **Tệp liên quan:** `static/ledger.js`
- **Trạng thái:** Hoàn tất

## Yêu cầu (nguyên văn)

> từ bây giờ chỉ điều chỉnh menu kênh đầu tư tiết kiệm, khi nào thay đổi menu tôi sẽ báo bạn .
> Cột hình thức tái tục cho dữ liệu xổ xuống cho user chọn gồm:
> Không quay vòng
> Tự động quay vòng gốc
> Tự động quay vòng gốc và lãi

Phạm vi từ nay: chỉ chỉnh menu **Kênh đầu tư → Tiết kiệm**. Thay đổi lần này nằm ở
trường `Hình thức tái tục` (nhóm `tk`) trong biểu mẫu Thêm mới / Sửa / Chi tiết của kênh
Tiết kiệm.

## 1. Nội dung hiện tại (trước khi sửa)

`static/ledger.js` — `formHTML()`, dòng 418–420: trường là ô nhập văn bản (`truong()`
không có `kieu: 'select'` nên trả về `<input type="text">`):

```javascript
    html += truong('Hình thức tái tục', 'renewal_type', {
      nhom: 'tk', giaTri: r.renewal_type, goiY: 'Tái tục gốc'
    });
```

## 2. Nội dung sau khi sửa

`static/ledger.js` — bổ sung danh sách lựa chọn + quy đổi giá trị cũ (đặt sau
`GOI_Y_TAI_SAN`):

```javascript
  /* Danh sách chọn cho cột "Hình thức tái tục" (kênh Tiết kiệm). */
  var TAI_TUC = [
    'Không quay vòng',
    'Tự động quay vòng gốc',
    'Tự động quay vòng gốc và lãi'
  ];
  /* Đổi giá trị cũ (từ dữ liệu đã lưu) sang nhãn tương ứng trong danh sách. */
  var TAI_TUC_CU = {
    'Tất toán cuối kỳ': 'Không quay vòng',
    'Không tái tục': 'Không quay vòng',
    'Tái tục gốc': 'Tự động quay vòng gốc',
    'Tái tục gốc & lãi': 'Tự động quay vòng gốc và lãi',
    'Tái tục gốc và lãi': 'Tự động quay vòng gốc và lãi'
  };
  function chuanHoaTaiTuc(v) {
    var s = String(v === null || v === undefined ? '' : v).trim();
    if (TAI_TUC.indexOf(s) >= 0) return s;
    return TAI_TUC_CU[s] || TAI_TUC[0];
  }
```

`static/ledger.js` — `formHTML()`, dòng 438–442: trường đổi thành `<select>` với 3 lựa chọn:

```javascript
    html += truong('Hình thức tái tục', 'renewal_type', {
      nhom: 'tk', kieu: 'select',
      luaChon: TAI_TUC.map(function (x) { return { v: x, t: x }; }),
      giaTri: chuanHoaTaiTuc(r.renewal_type)
    });
```

## 3. Thay đổi chi tiết

| Hạng mục | Trước | Sau |
|---|---|---|
| Ô `Hình thức tái tục` (Thêm mới / Sửa / Chi tiết — kênh Tiết kiệm) | `<input>` văn bản tự do, gợi ý `Tái tục gốc` | `<select>` xổ xuống, 3 lựa chọn cố định |
| Danh sách lựa chọn | Không có | `Không quay vòng` · `Tự động quay vòng gốc` · `Tự động quay vòng gốc và lãi` |
| Giá trị đang lưu là `NULL` (như sổ NCB001) | Ô nhập trống | Chọn sẵn `Không quay vòng` (lựa chọn đầu tiên) |
| Giá trị cũ trong DB (`Tất toán cuối kỳ`, `Tái tục gốc`, `Tái tục gốc & lãi`…) | Hiện nguyên văn trong ô nhập | Được quy đổi sang nhãn mới tương ứng khi mở Sửa / Chi tiết |
| Lưu xuống DB | Chuỗi tự do | Giá trị của lựa chọn đang chọn (`renewal_type`), `sodautu.py` giữ nguyên cách lưu |
| Chế độ Chi tiết | Ô nhập bị `disabled` | `<select disabled>` hiển thị đúng lựa chọn |
| CSS | Dùng `.field input` | Dùng `.field select` có sẵn, không cần thêm CSS |
| Các kênh khác | Không đổi | Không đổi (trường chỉ hiện ở nhóm `tk`) |

## 4. Kiểm chứng

- `node --check static/ledger.js` → syntax OK.
- Kiểm thử trình duyệt thật (headless, cookie phiên QA tạm), trang `/sodautu/` → menu **Tiết kiệm**:

  | Kiểm tra | Kết quả |
  |---|---|
  | Form Sửa: thẻ của `[data-f="renewal_type"]` | `SELECT`, nhãn `Hình thức tái tục` |
  | Các `<option>` | Đúng 3 giá trị: `Không quay vòng`, `Tự động quay vòng gốc`, `Tự động quay vòng gốc và lãi` |
  | Giá trị ban đầu của sổ NCB001 (`renewal_type = null`) | `Không quay vòng` |
  | Form Chi tiết (bấm mũi tên mở rộng) | `<select disabled>`, cùng 3 lựa chọn, giá trị `Không quay vòng` |
  | Form Thêm mới (bấm `+ Thêm giao dịch`) | `<select>` hiển thị, cùng 3 lựa chọn, mặc định `Không quay vòng` |
  | Thêm thử giao dịch QA `QA-RENEWAL`, chọn `Tự động quay vòng gốc và lãi` | Lưu thành công; API trả `renewal_type: "Tự động quay vòng gốc và lãi"`; dòng chi tiết có `· Tự động quay vòng gốc và lãi` |
  | Dọn dữ liệu QA | Đã xóa; dữ liệu trở lại **8 dòng**, kênh Tiết kiệm chỉ còn `NCB001` với `renewal_type = null` |
  | Console lỗi / Request lỗi | 0 / 0 |

- Ảnh: [anh/2026-12-17_10_hinh-thuc-tai-tuc-xo-xuong.png](anh/2026-12-17_10_hinh-thuc-tai-tuc-xo-xuong.png)

## 5. Ghi chú / việc còn lại

- Chỉ sửa `static/ledger.js`; không đổi template, CSS, API hay dữ liệu DB.
- Không cần khởi động lại server (`debug=False` nhưng template không đổi); **Ctrl+F5** để
  trình duyệt nạp `ledger.js` mới (server đã gửi header không cache cho `/static/`).
- Các bản ghi Tiết kiệm cũ nếu đang lưu nhãn cũ trong `detail_summary` (chuỗi mô tả đã lưu
  sẵn trong DB) sẽ chỉ đổi sang nhãn mới sau khi mở Sửa và bấm `Lưu thay đổi`.
