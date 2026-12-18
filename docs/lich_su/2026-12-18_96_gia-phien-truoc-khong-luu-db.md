# Lấy giá phiên giao dịch trước, không lưu vào database

- **Thời gian:** 2026-12-18 10:15
- **Loại:** Dữ liệu / Điều chỉnh UI
- **Tệp liên quan:** `price_source.py`, `sodautu.py`, `static/ledger.js`, `docs/Cau_truc_table.md`, `docs/lich_su/2026-12-18_95_them-gia-hom-qua-co-phieu.md`
- **Trạng thái:** Hoàn tất

## Yêu cầu (nguyên văn)

> tôi muốn chính xác lấy dữ liệu của ngày hôm qua mà không lưu vào db
>
> nếu hôm nay là thứ 7, chủ nhật hoặc là ngày lễ thì lấy giá của ngày gần với với giá của ngày gần nhất , ví dụ hôm nay là chủ nhật, giá hôm nay sẽ là giá của ngày thứ 6 và giá hôm qua chính là giá của ngày thứ 5

## 1. Nội dung hiện tại (trước khi sửa)

```javascript
if (state.cat === 'Cổ phiếu') {
  var giaHomQua = p ? so(p.previous_price) : 0;
  html += '<td class="ta-r cell-num">' + (giaHomQua > 0 ? soGon(giaHomQua) : '—') + '</td>';
}
```

```python
{
    "ticker": ma,
    "current_price": round(g, 2),
    "previous_price": gia_hom_qua.get(ma),
    "price_source": nguon.get(ma, "Tự động"),
    "updated_at": now,
}
```

## 2. Nội dung sau khi sửa

**HTML trước khi sửa:**

```html
<th class="ta-r" id="ledger-previous-price-header" style="display:none">Giá hôm qua</th>
```

**HTML sau khi sửa (không đổi):**

```html
<th class="ta-r" id="ledger-previous-price-header" style="display:none">Giá hôm qua</th>
```

```javascript
if (state.cat === 'Cổ phiếu') {
  var giaHomQua = so(state.previousPrices[String(r.asset || '').trim().toUpperCase()]);
  html += '<td class="ta-r cell-num">' + (giaHomQua > 0 ? soGon(giaHomQua) : '—') + '</td>';
}
```

```python
{
    "ticker": ma,
    "current_price": round(g, 2),
    "price_source": nguon.get(ma, "Tự động"),
    "updated_at": now,
}
```

## 3. Thay đổi chi tiết

| Hạng mục | Trước | Sau |
|---|---|---|
| Giá hôm qua | Đọc `previous_price` từ database | Tải riêng qua `/api/prices/previous`, chỉ giữ trong state trình duyệt |
| Ngày nghỉ/cuối tuần | Không xác định theo ngày giao dịch | Dùng giá đóng cửa phiên liền trước; cuối tuần/ngày nghỉ lấy hai phiên gần nhất có dữ liệu |
| Database | Migration thêm cột `previous_price` | Không thêm hoặc lưu cột giá phiên trước |
| Làm mới giá | Ghi giá phiên trước cùng giá hiện tại | Chỉ ghi giá hiện tại; trả giá phiên trước tạm thời trong response |

## 4. Kiểm chứng

- Chạy kiểm thử liên quan đến nguồn giá và kiểm tra cú pháp Python/JavaScript.
- Kiểm tra `git diff --check`.
- Xác nhận không còn đọc hoặc ghi `previous_price` vào bảng giá.

## 5. Ghi chú / việc còn lại

- Không chạy migration database cho `previous_price`.
- Giá hôm qua được làm mới khi chọn kênh Cổ phiếu hoặc bấm Làm mới giá; dữ liệu phiên trước không được lưu lâu dài.
