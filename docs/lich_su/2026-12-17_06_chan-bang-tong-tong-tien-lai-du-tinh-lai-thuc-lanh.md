# Chân bảng kênh Tiết kiệm: xóa dòng cũ, đổi nhãn "Tổng", thêm 3 tổng

- **Thời gian:** 2026-12-17 11:36
- **Loại:** Điều chỉnh UI
- **Tệp liên quan:** `templates/sodautu.html`, `static/ledger.js`
- **Trạng thái:** Hoàn tất

## Yêu cầu (nguyên văn)

> 1.Xóa dòng tôi gạch
> 2.Chữ Tổng các dòng đang hiển thị điều chỉnh lại thành Tổng
> 3.Thêm dòng Tổng tiền, Lãi dự tính, Lãi thực lãnh giúp tôi

Xác nhận qua hỏi đáp:
- Mục 1 = dòng chân bảng `Tổng các lệnh đang hiển thị | -50.000.000 | +0` (dòng bị gạch).
- Mục 3 = **một dòng "Tổng" gộp 3 ô**, mỗi tổng nằm dưới đúng cột của nó.

## 1. Nội dung hiện tại (trước khi sửa)

`templates/sodautu.html` (tfoot):

```html
              <tr class="total-row">
                <td colspan="5">Tổng các lệnh đang hiển thị</td>
                <td class="ta-r mono" id="tong-so-tien">0 ₫</td>
                <td class="ta-r mono" id="tong-chenh-lech">0 ₫</td>
                <td id="ledger-footer-tail" colspan="2"></td>
              </tr>
```

`static/ledger.js` (trong `renderBang`):

```javascript
    var footerLabel = document.querySelector('#ledger-table tfoot td');
    if (footerLabel) footerLabel.colSpan = state.cat === 'Tiết kiệm' ? 2 : 5;
    var footerTail = $('#ledger-footer-tail');
    if (footerTail) footerTail.colSpan = state.cat === 'Tiết kiệm' ? 3 : (state.cat ? 2 : 1);
```

```javascript
    var tongTien = 0, tongLech = 0;
    ds.forEach(function (r) { tongTien += tienCoDau(r); tongLech += tongChenhLech(r); });

    $('#tong-so-tien').textContent = (tongTien >= 0 ? '+' : '−') + soGon(Math.abs(tongTien));
    $('#tong-chenh-lech').textContent = (tongLech >= 0 ? '+' : '−') + soGon(Math.abs(tongLech));
    $('#tong-chenh-lech').className = 'ta-r mono ' + (tongLech > 0 ? 'pos' : tongLech < 0 ? 'neg' : '');
```

Ở kênh Tiết kiệm, dòng chân bảng hiển thị: `Tổng các lệnh đang hiển thị | -50.000.000 | +0`
— trong đó `+0` (tổng chênh lệch, không có ý nghĩa với tiết kiệm) nằm dưới cột Lãi dự tính,
không có tổng Lãi dự tính và Lãi thực lãnh.

## 2. Nội dung sau khi sửa

`templates/sodautu.html` — thêm 2 ô tổng, đổi nhãn:

```html
              <tr class="total-row">
                <td colspan="5">Tổng</td>
                <td class="ta-r mono" id="tong-so-tien">0 ₫</td>
                <td class="ta-r mono" id="tong-chenh-lech">0 ₫</td>
                <td class="ta-r mono" id="tong-lai-du-tinh" style="display:none">0 ₫</td>
                <td class="ta-r mono" id="tong-lai-thuc-lanh" style="display:none">0 ₫</td>
                <td id="ledger-footer-tail" colspan="2"></td>
              </tr>
```

`static/ledger.js` — đổi nhãn + cấu trúc cột theo kênh, tự tạo ô nếu template cũ chưa nạp:

```javascript
    var laTietKiem = state.cat === 'Tiết kiệm';
    var footerLabel = document.querySelector('#ledger-table tfoot td');
    if (footerLabel) {
      footerLabel.colSpan = laTietKiem ? 2 : 5;
      footerLabel.textContent = 'Tổng';
    }
    var footerTail = $('#ledger-footer-tail');
    if (footerTail) footerTail.colSpan = laTietKiem ? 1 : (state.cat ? 2 : 1);
    // Chân bảng: Tiết kiệm hiện 3 tổng (Tổng tiền, Lãi dự tính, Lãi thực lãnh);
    // các kênh khác giữ Tổng chênh lệch như cũ.
    // Tự tạo 2 ô nếu template cũ chưa có (server chưa nạp lại template).
    var oChenhLech = $('#tong-chenh-lech');
    var oDuTinh = $('#tong-lai-du-tinh');
    var oThucLanh = $('#tong-lai-thuc-lanh');
    if (footerTail && (!oDuTinh || !oThucLanh)) {
      if (!oDuTinh) {
        oDuTinh = document.createElement('td');
        oDuTinh.id = 'tong-lai-du-tinh';
        oDuTinh.className = 'ta-r mono';
        oDuTinh.style.display = 'none';
        footerTail.parentNode.insertBefore(oDuTinh, footerTail);
      }
      if (!oThucLanh) {
        oThucLanh = document.createElement('td');
        oThucLanh.id = 'tong-lai-thuc-lanh';
        oThucLanh.className = 'ta-r mono';
        oThucLanh.style.display = 'none';
        footerTail.parentNode.insertBefore(oThucLanh, footerTail);
      }
    }
    if (oChenhLech) oChenhLech.style.display = laTietKiem ? 'none' : '';
    if (oDuTinh) oDuTinh.style.display = laTietKiem ? '' : 'none';
    if (oThucLanh) oThucLanh.style.display = laTietKiem ? '' : 'none';
```

Tính tổng theo các dòng **đang hiển thị** (sau bộ lọc):

```javascript
    var tongTien = 0, tongLech = 0, tongDuTinh = 0, tongThucLanh = 0;
    ds.forEach(function (r) {
      tongTien += tienCoDau(r);
      tongLech += tongChenhLech(r);
      var duTinh = laiDuTinh(r);
      if (duTinh) tongDuTinh += duTinh;
      tongThucLanh += so(r.actual_interest) || 0;
    });

    $('#tong-so-tien').textContent = (tongTien >= 0 ? '+' : '−') + soGon(Math.abs(tongTien));
    $('#tong-chenh-lech').textContent = (tongLech >= 0 ? '+' : '−') + soGon(Math.abs(tongLech));
    $('#tong-chenh-lech').className = 'ta-r mono ' + (tongLech > 0 ? 'pos' : tongLech < 0 ? 'neg' : '');
    if (oDuTinh) oDuTinh.textContent = soGon(tongDuTinh);
    if (oThucLanh) oThucLanh.textContent = soGon(tongThucLanh);
```

Kết quả ở kênh Ti tiết kiệm:

```text
Tổng | -50.000.000 | 2.237.500 | 123
```

## 3. Thay đổi chi tiết

| Hạng mục | Trước | Sau |
|---|---|---|
| Nhãn chân bảng | `Tổng các lệnh đang hiển thị` | `Tổng` |
| Dòng `+0` (tổng chênh lệch) ở Tiết kiệm | Hiện, nằm dưới cột Lãi dự tính | Ẩn ở Tiết kiệm; giữ nguyên ở các kênh khác |
| Tổng Lãi dự tính | Không có | Có — cộng `laiDuTinh` của dòng đang hiển thị |
| Tổng Lãi thực lãnh | Không có | Có — cộng `actual_interest` của dòng đang hiển thị |
| Cấu trúc chân bảng Tiết kiệm | label(2)+Tổng tiền+Chênh lệch+tail(3) | label(2)+Tổng tiền+Lãi dự tính+Lãi thực lãnh+tail(1) = 6 cột |
| Các kênh khác | label(5)+Tổng tiền+Chênh lệch+tail | Giữ nguyên (chỉ đổi nhãn thành `Tổng`) |

## 4. Kiểm chứng

- `node --check static/ledger.js` → syntax OK.
- Kiểm thử trình duyệt thật (headless, cookie phiên QA tạm), đọc trực tiếp `tfoot`:

  | View | Nhãn | label colspan | Tổng tiền | Chênh lệch | Lãi dự tính | Lãi thực lãnh | tail |
  |---|---|---|---|---|---|---|---|
  | Tất cả tài sản | `Tổng` | 5 | −199.322.972 | +193.137.232 (hiện) | 2.237.500 (ẩn) | 123 (ẩn) | 1 |
  | Cổ phiếu | `Tổng` | 5 | −149.322.972 | +193.137.232 (hiện) | ẩn | ẩn | 2 |
  | Tiết kiệm | `Tổng` | 2 | −50.000.000 | **ẩn** | **2.237.500 (hiện)** | **123 (hiện)** | 1 |

- Cột Thao tác vẫn hiển thị bình thường (kiểm tra `#ledger-actions-header`, `#ledger-actions-col`, nút ✎ — tất cả `hien`).
- Console lỗi: 0 · Request lỗi: 0.
- Ảnh: [anh/2026-12-17_06_chan-bang-tong.png](anh/2026-12-17_06_chan-bang-tong.png)

## 5. Ghi chú / việc còn lại

- **Ctrl+F5** để nạp `ledger.js` mới — không cần restart server (JS tự tạo 2 ô tổng nếu
  template cũ chưa có).
- Server Flask chạy `debug=False` nên **template `sodautu.html` chỉ được nạp lại khi restart
  server**. Lúc đó HTML mới có sẵn 2 ô tổng; JS chạy trước hay sau đều cho kết quả giống
  nhau (không nhân đôi).
- `table.ledger { min-width: 1080px }` (CSS có sẵn): ở cửa sổ hẹp (~1280px) bảng cuộn ngang
  nên cột Thao tác nằm ngoài khung nhìn — không phải lỗi của thay đổi này; cửa sổ rộng hơn
  thì thấy đủ.
