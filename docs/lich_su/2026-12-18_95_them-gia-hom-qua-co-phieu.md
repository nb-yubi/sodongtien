# Thêm giá phiên trước vào bảng Cổ phiếu

- **Thời gian:** 2026-12-18 09:52
- **Loại:** Điều chỉnh UI
- **Tệp liên quan:** `templates/sodautu.html`, `static/ledger.js`, `sodautu.py`, `price_source.py`, `db/them_cot_previous_price.sql`
- **Trạng thái:** Phương án ban đầu đã được thay thế ở mục 96; không áp dụng migration database

## Yêu cầu (nguyên văn)

> điều chỉnh lai thông tin giao dịch, chỉ lấy thông tin về cổ phiếu
>
> thêm cột GIÁ HÔM QUA trước cột GIÁ HIỆN TAI

## 1. Nội dung hiện tại (trước khi sửa)

```html
<th class="ta-r" id="ledger-current-price-header">Giá hiện tại</th>
```

```javascript
html += '<td class="ta-r cell-num"><span class="gia-thu-cong" data-gia="' + esc(r.asset) + '" title="Bấm để nhập giá thủ công">' +
  (gia ? soGon(gia) : '—') + '</span>' +
  (p ? '<span class="sub">' + esc(p.price_source) + '</span>' : '<span class="sub">chưa có giá</span>') + '</td>';
```

## 2. Nội dung sau khi sửa

```html
<th class="ta-r" id="ledger-previous-price-header" style="display:none">Giá hôm qua</th>
<th class="ta-r" id="ledger-current-price-header">Giá hiện tại</th>
```

```javascript
if (state.cat === 'Cổ phiếu') {
  var giaHomQua = p ? so(p.previous_price) : 0;
  html += '<td class="ta-r cell-num">' + (giaHomQua > 0 ? soGon(giaHomQua) : '—') + '</td>';
}
html += '<td class="ta-r cell-num"><span class="gia-thu-cong" data-gia="' + esc(r.asset) + '" title="Bấm để nhập giá thủ công">' +
  (gia ? soGon(gia) : '—') + '</span>' +
  (p ? '<span class="sub">' + esc(p.price_source) + '</span>' : '<span class="sub">chưa có giá</span>') + '</td>';
```

Giá hôm qua lấy giá đóng cửa phiên trước từ SSI iBoard (`priorClosePrice`), dự phòng bằng giá phiên trước của VNDirect. Việc lấy giá vẫn chỉ chọn giao dịch thuộc kênh `Cổ phiếu`.

## 3. Thay đổi chi tiết

| Hạng mục | Trước | Sau |
|---|---|---|
| Cột giá trong bảng Cổ phiếu | Chỉ có Giá hiện tại | Giá hôm qua đứng trước Giá hiện tại |
| Thiếu dữ liệu phiên trước | Không có cột | Hiển thị `—` |
| Nguồn giá | Chỉ lưu giá hiện tại | Lưu thêm `previous_price` |
| Cơ sở dữ liệu | Không có cột `previous_price` | Thêm migration `db/them_cot_previous_price.sql` |
| URL JavaScript | `ledger.js?v=202612180947` | `ledger.js?v=202612180952` |

## 4. Kiểm chứng

- Kiểm tra cú pháp JavaScript và Python.
- Kiểm thử bộ phân tích giá SSI/VNDirect bằng phản hồi giả, không gọi mạng.
- Kiểm tra whitespace bằng `git diff --check`.

## 5. Ghi chú / việc còn lại

- Phương án lưu `previous_price` vào database đã được thay thế theo yêu cầu mới ở mục 96.
- Không chạy migration `db/them_cot_previous_price.sql`; tệp migration đã được gỡ bỏ.
