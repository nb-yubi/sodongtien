# Thêm khoản chi: thêm lịch ngày, lọc danh mục / phân nhóm / nguồn tiền

- **Thời gian:** 2026-12-22 13:17
- **Loại:** Dữ liệu / Điều chỉnh UI
- **Tệp liên quan:** CSDL `expense_reference_data`, `static/expense.js`, `templates/quanlychitieu.html`, `docs/3.quanlychitieu.md`
- **Trạng thái:** Hoàn tất

## Yêu cầu (nguyên văn)

> thêm khoản chi điều chỉnh:
> 1.Ngày giao dịch thêm lịch vạn niên
> 2.Danh mục: xóa chuyển đầu tư, nạp tiền, thêm Rút tiền về Nguồn tiền
> 3.Thiết yếu: bỏ thu thập và đầu tư, thêm Khẩn Cấp, Cố Định
> 4.NGuồn tiền: bỏ Tiền rút từ đầu tư

"thu thập" được hiểu là `Thu nhập` (nhóm có trong CSDL). Mục 3 hiểu là danh sách **Phân nhóm** (`#ef-group`) — bỏ `Thu nhập`, `Đầu tư`, thêm `Khẩn Cấp`, `Cố Định`.

## 1. Nội dung hiện tại (trước khi sửa)

`static/expense.js` — form lấy toàn bộ danh mục/nhóm/nguồn tiền từ config, không lọc; `#ef-date` chỉ là ô text:

```javascript
    $('#ef-category').innerHTML = danhMuc.map(function (c) {
      return '<option value="' + esc(c.name) + '">' + esc(c.name) + '</option>';
    }).join('');
    $('#ef-group').innerHTML = (state.meta.nhom || []).map(function (g) {
      return '<option value="' + esc(g) + '">' + esc(g) + '</option>';
    }).join('');
    $('#ef-source').innerHTML = (state.meta.nguon_tien || []).map(function (n) {
      return '<option value="' + esc(n) + '">' + esc(n) + '</option>';
    }).join('');
```

Danh mục trong form gồm cả `Nạp tiền`, `Chuyển đầu tư`; nhóm gồm `Thu nhập`, `Đầu tư`; nguồn tiền gồm `Tiền rút từ đầu tư`. Không có flatpickr cho `#ef-date`. Version JS `?v=202612221155`.

## 2. Nội dung sau khi sửa

CSDL `expense_reference_data` — thêm 3 dòng (giữ nguyên mọi dòng cũ):

| id | option_type | option_value | default_group | record_type | sort_order |
|---|---|---|---|---|---|
| 27 | group | Khẩn Cấp | null | null | 3 |
| 28 | group | Cố Định | null | null | 4 |
| 29 | category | Rút tiền về Nguồn tiền | Linh hoạt | expense | 10 |

`static/expense.js` — hằng lọc và áp dụng khi nạp select:

```javascript
  var DANH_MUC_AN = ['Nạp tiền', 'Chuyển đầu tư'];
  var NHOM_AN = ['Thu nhập', 'Đầu tư'];
  var NGUON_AN = ['Tiền rút từ đầu tư'];
```

```javascript
    $('#ef-category').innerHTML = danhMuc.filter(function (c) {
      return c.record_type === 'expense' && DANH_MUC_AN.indexOf(c.name) === -1;
    }).map(...).join('');
    $('#ef-group').innerHTML = (state.meta.nhom || []).filter(function (g) {
      return NHOM_AN.indexOf(g) === -1;
    }).map(...).join('');
    $('#ef-source').innerHTML = (state.meta.nguon_tien || []).filter(function (n) {
      return NGUON_AN.indexOf(n) === -1;
    }).map(...).join('');
```

Lịch vạn niên cho ngày giao dịch:

```javascript
  var fpNgay = null;
  ...
  fpNgay = flatpickr($('#ef-date'), { dateFormat: 'Y/m/d', allowInput: true, disableMobile: true });
  ...
  $('#ef-date').value = ngayHien(d.tx_date);
  if (fpNgay) fpNgay.setDate(d.tx_date ? ngayHien(d.tx_date) : null, false);
```

Hàm `themOptionNeuThieu(sel, value)` thêm tạm option `(cũ)` khi mở Sửa một bản ghi có danh mục/nhóm/nguồn đã bị ẩn, để không mất giá trị lưu. Màu biểu đồ: `'Rút tiền về Nguồn tiền': 'var(--cat-cp)'`.

Version JS: `?v=202612221215`. `docs/3.quanlychitieu.md` cập nhật 7 → 8 danh mục và mô tả form.

## 3. Thay đổi chi tiết

| Trường | Trước | Sau |
|---|---|---|
| Ngày giao dịch | text thường | flatpickr `Y/m/d`, vẫn gõ tay được |
| Danh mục | 9 (gồm Nạp tiền, Chuyển đầu tư) | 8 khoản chi, có `Rút tiền về Nguồn tiền` |
| Phân nhóm | Thiết yếu, Linh hoạt, Thu nhập, Đầu tư | Thiết yếu, Linh hoạt, Khẩn Cấp, Cố Định |
| Nguồn tiền / Ví | 4 (gồm Tiền rút từ đầu tư) | 3 (TKNH, Thẻ TD, Ví tiền mặt) |

Không xóa dòng khỏi CSDL: các bản ghi/giao dịch cũ và luồng đồng bộ vẫn dùng được; các lựa chọn cũ được ẩn ở giao diện và tự thêm lại khi sửa bản ghi cũ. Bộ lọc danh mục của bảng (`#category-select`) vẫn giữ đầy đủ để lọc dữ liệu cũ.

## 4. Kiểm chứng

- `/api/data` → danh mục chi có 8 tên; `chuan_bi_ghi()` với `category='Rút tiền về Nguồn tiền'`, `tx_group='Khẩn Cấp'` trả về bản ghi `expense` hợp lệ (không lỗi `default_group`).
- `node --check static/expense.js`: sạch.
- Trình duyệt headless (đã đăng nhập), mở drawer **Thêm khoản chi**, 0 lỗi console, 0 request thất bại:
  - `#ef-date` có `_flatpickr`, giá trị `2026/12/22`; click vào ô → lịch hiện (`calendarOpen: true`).
  - Danh mục: `['Ăn uống', 'Nhà cửa', 'Di chuyển', 'Mua sắm', 'Gia đình & Khác', 'Gửi Q Như', '39 đường số 3', 'Rút tiền về Nguồn tiền']`.
  - Phân nhóm: `['Thiết yếu', 'Linh hoạt', 'Khẩn Cấp', 'Cố Định']`.
  - Nguồn tiền: `['Tài khoản ngân hàng', 'Thẻ tín dụng', 'Ví tiền mặt']`.
- Ảnh chụp: `docs/lich_su/anh/2026-12-22_11_form-them-khoan-chi.png`.

## 5. Ghi chú / việc còn lại

- Nhóm mặc định của `Rút tiền về Nguồn tiền` là `Linh hoạt` (chọn khi cần); đổi `default_group` dòng id 29 nếu muốn khác.
- `Ngày cũ nhất` trong select sắp xếp bảng vẫn là ngày `tx_date` tăng dần; lịch chọn ngày ở form không đổi định dạng lưu `YYYY-MM-DD`.
- Nếu bạn muốn **xóa hẳn** 3 lựa chọn cũ khỏi CSDL (thay vì chỉ ẩn), cần cập nhật lại dữ liệu/giao dịch cũ tương ứng trước.
