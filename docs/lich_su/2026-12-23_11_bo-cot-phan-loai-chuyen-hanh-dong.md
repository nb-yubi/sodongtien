# Bỏ cột Phân loại, chuyển Hành động vào vị trí Phân loại và tô màu giống Phân loại

- **Thời gian:** 2026-12-23 10:44
- **Loại:** Điều chỉnh UI
- **Tệp liên quan:** `templates/quanlydongtien.html`, `static/cashflow.js`, `templates/sodautu.html`, `docs/4.quanlydongtien_tienmat.md`
- **Trạng thái:** Hoàn tất

## Yêu cầu (nguyên văn)

> bỏ cột phân loại ,di chuyển cột hành động đến vị trí phân loại , và dữ liệu của cột hành động cũng tô màu giống phân loại

## 1. Nội dung hiện tại (trước khi sửa)

`templates/quanlydongtien.html` — bảng 7 cột, cột thứ 2 là Phân loại:

```html
            <colgroup>
              <col style="width:92px">
              <col style="width:108px">
              <col>
              <col style="width:168px">
              <col style="width:128px">
              <col style="width:190px">
              <col style="width:88px">
            </colgroup>
            <thead>
              <tr>
                <th>Ngày</th>
                <th>Phân loại</th>
                <th>NGUỒN GỐC TIỀN</th>
                <th>Hành động</th>
                <th class="ta-r">Số tiền (VNĐ)</th>
                <th>Ghi chú</th>
                <th class="ta-c">Thao tác</th>
              </tr>
            </thead>
```

```html
            <tfoot id="cash-tfoot">
              <tr class="total-row">
                <td colspan="4">Tổng theo bộ lọc</td>
                <td class="ta-r mono" id="tfoot-net">0 ₫</td>
                <td colspan="2" id="tfoot-detail" class="tfoot-detail"></td>
              </tr>
            </tfoot>
```

`static/cashflow.js` — cột Phân loại dùng `flow-badge` có màu; cột Hành động đứng sau NGUỒN GỐC TIỀN và dùng `action-tag` màu xám:

```javascript
    html += '<td class="cell-date">' + esc(ngayHien(r.tx_date)) + '</td>';
    html += '<td><span class="flow-badge" data-flow="' + esc(r.flow_type) + '"><i></i>' + esc(NHAN_LOAI[r.flow_type] || r.flow_type) + '</span></td>';

    html += '<td class="cell-source"><b>' + esc(r.source || '—') + '</b>' +
      '<div class="ghi-chu">' + esc(r.category) + '</div></td>';

    html += '<td><span class="action-tag">' + esc(r.flow_label) + '</span>' +
      (r.origin === 'expense'
        ? '<div class="action-sub">Từ Quản lý chi tiêu</div>'
        : (r.origin === 'investment'
          ? '<div class="action-sub">Từ Cổ phiếu</div>'
          : (r.sync_to_expense ? '<div class="action-sub">Đã đồng bộ chi tiêu</div>' : ''))) +
      '</td>';
    html += '<td class="ta-r amount-cell ' + tienHien.lop + '">' + tienHien.chu + '</td>';
```

Các dòng chi tiết / sửa / rỗng dùng `colspan="7"`.

## 2. Nội dung sau khi sửa

`templates/quanlydongtien.html` — bảng còn 6 cột, Hành động ở vị trí thứ 2:

```html
            <colgroup>
              <col style="width:92px">
              <col style="width:140px">
              <col>
              <col style="width:128px">
              <col style="width:190px">
              <col style="width:88px">
            </colgroup>
            <thead>
              <tr>
                <th>Ngày</th>
                <th>Hành động</th>
                <th>NGUỒN GỐC TIỀN</th>
                <th class="ta-r">Số tiền (VNĐ)</th>
                <th>Ghi chú</th>
                <th class="ta-c">Thao tác</th>
              </tr>
            </thead>
```

```html
            <tfoot id="cash-tfoot">
              <tr class="total-row">
                <td colspan="3">Tổng theo bộ lọc</td>
                <td class="ta-r mono" id="tfoot-net">0 ₫</td>
                <td colspan="2" id="tfoot-detail" class="tfoot-detail"></td>
              </tr>
            </tfoot>
```

`static/cashflow.js` — cột Hành động dùng đúng `flow-badge` và `data-flow` của Phân loại để tô màu theo loại dòng tiền:

```javascript
    html += '<td class="cell-date">' + esc(ngayHien(r.tx_date)) + '</td>';

    html += '<td><span class="flow-badge" data-flow="' + esc(r.flow_type) + '"><i></i>' + esc(r.flow_label || NHAN_LOAI[r.flow_type] || r.flow_type) + '</span>' +
      (r.origin === 'expense'
        ? '<div class="action-sub">Từ Quản lý chi tiêu</div>'
        : (r.origin === 'investment'
          ? '<div class="action-sub">Từ Cổ phiếu</div>'
          : (r.sync_to_expense ? '<div class="action-sub">Đã đồng bộ chi tiêu</div>' : ''))) +
      '</td>';

    html += '<td class="cell-source"><b>' + esc(r.source || '—') + '</b>' +
      '<div class="ghi-chu">' + esc(r.category) + '</div></td>';

    html += '<td class="ta-r amount-cell ' + tienHien.lop + '">' + tienHien.chu + '</td>';
```

Các dòng chi tiết / sửa / rỗng đổi sang `colspan="6"`. Version JS `cashflow.js?v=202612231035`; iframe Nguồn tiền trong Sổ đầu tư đổi `v=202612231035`.

## 3. Thay đổi chi tiết

| Hạng mục | Trước | Sau |
|---|---|---|
| Số cột bảng lịch sử | 7 | 6 |
| Cột Phân loại | Có (cột 2) | Bỏ |
| Cột Hành động | Cột 4, nhãn `action-tag` xám | Cột 2, badge `flow-badge` màu theo `flow_type` |
| Tiêu đề cột | Ngày, Phân loại, NGUỒN GỐC TIỀN, Hành động, Số tiền, Ghi chú, Thao tác | Ngày, Hành động, NGUỒN GỐC TIỀN, Số tiền, Ghi chú, Thao tác |
| `colspan` dòng tổng / chi tiết / sửa / rỗng | 4-7 | 3-6 |

## 4. Kiểm chứng

- `node --check static/cashflow.js`: sạch.
- Không còn `colspan="7"` hay cột Phân loại trong `quanlydongtien.html`, `cashflow.js`.
- Đã khởi động lại server `app.py` (PID 10232, 10:44:43) để nạp template mới.

## 5. Ghi chú / việc còn lại

- Cần tải lại trang Nguồn tiền (Ctrl+F5 nếu còn cache).
