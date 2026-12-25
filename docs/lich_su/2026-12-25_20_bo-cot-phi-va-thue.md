# Bỏ cột Phí & Thuế khỏi bảng báo cáo

- **Thời gian:** 2026-12-25 11:45
- **Loại:** Điều chỉnh UI
- **Tệp liên quan:** `templates/baocaoloilocophieu.html`, `static/pnl-report.js`, `static/pnl-report.css`, `docs/2.baocaoloilocophieu.md`
- **Trạng thái:** Hoàn tất

## Yêu cầu (nguyên văn)

> BỎ CỘT NÀY: Phí & Thuế

## 1. Nội dung hiện tại (trước khi sửa)

Bảng có 13 cột, trong đó cột thứ 11 là `Phí & Thuế`.

`templates/baocaoloilocophieu.html` (trước):

```html
              <col style="width:6.8%">
```

```html
                <th class="ta-r">Phí &amp; Thuế</th>
```

```html
                <td class="ta-r mono" id="report-total-spread-sell">0 ₫</td>
                <td colspan="3"></td>
```

`static/pnl-report.js` (trước):

```javascript
    html += '<td class="ta-r cell-num">' + (p.fees ? soGon(p.fees) : '—') + '</td>';
```

```javascript
      html += '<tr class="detail-row"><td colspan="13">' + chiTietHTML(p) + '</td></tr>';
```

`static/pnl-report.css` (trước): `.pnl-table` `min-width: 1080px`.

## 2. Nội dung sau khi sửa

Bỏ cột `Phí & Thuế`; bảng còn 12 cột. Phí từng lệnh vẫn hiển thị ở dòng chi tiết mở rộng (kèm phí mỗi CP).

`templates/baocaoloilocophieu.html` (sau):

```html
            <colgroup>
              <col style="width:7.7%">
              <col style="width:8%">
              <col style="width:9.7%">
              <col style="width:7.5%">
              <col style="width:8%">
              <col style="width:8.5%">
              <col style="width:8.5%">
              <col style="width:7.9%">
              <col style="width:8.7%">
              <col style="width:8.7%">
              <col style="width:9.2%">
              <col style="width:7.6%">
            </colgroup>
```

```html
                <th class="ta-r">TỔNG C.LỆCH<br>(BÁN)</th>
                <th class="ta-r">Lời / Lỗ ròng</th>
```

```html
                <td class="ta-r mono" id="report-total-spread-sell">0 ₫</td>
                <td colspan="2"></td>
```

`static/pnl-report.js` (sau): xóa dòng dựng ô `Phí & Thuế`; dòng chi tiết mở rộng `colspan="12"`.

```javascript
      html += '<tr class="detail-row"><td colspan="12">' + chiTietHTML(p) + '</td></tr>';
```

`static/pnl-report.css` (sau): `.pnl-table` `min-width: 1020px`.

`templates/baocaoloilocophieu.html` (sau): cache-bust `pnl-report.css?v=202612251145`, `pnl-report.js?v=202612251145`.

`docs/2.baocaoloilocophieu.md` (sau): bảng 12 cột (bỏ mục Phí & Thuế), bề rộng cột mới, `min-width: 1020px`.

## 3. Thay đổi chi tiết

| Hạng mục | Trước | Sau |
|---|---|---|
| Số cột bảng | 13 | 12 |
| Cột `Phí & Thuế` | Có | Bỏ |
| `tfoot` phần đuôi | `colspan="3"` | `colspan="2"` |
| Dòng chi tiết mở rộng | `colspan="13"` | `colspan="12"` |
| `min-width` bảng | `1080px` | `1020px` |

## 4. Kiểm chứng

- `node --check static/pnl-report.js` không báo lỗi cú pháp.
- Tổng số cột `thead` = 12, mỗi dòng dữ liệu dựng 12 ô, `tfoot` = 6 + 1 + 1 + 1 + 1 + 2 = 12.

## 5. Ghi chú / việc còn lại

- Cần tải lại trang trên trình duyệt (Ctrl+F5) để kiểm tra trực quan.
- Ghi chú cuối bảng về `TỔNG TIỀN MUA` / `TỔNG TIỀN BÁN` vẫn giữ nguyên.
