# Phục hồi dòng mô tả Tiết kiệm, chỉ bỏ phần gạch đỏ

- **Thời gian:** 2026-12-17 20:27
- **Loại:** Điều chỉnh UI
- **Tệp liên quan:** `static/ledger.js`
- **Trạng thái:** Hoàn tất

## Yêu cầu (nguyên văn)

> tôi chị yêu cầu xóa những thông tin tôi gạch màu đỏ thôi, bạn phục hồi lại giúp tôi

Ảnh kèm theo: 2 dòng Tiết kiệm có dòng mô tả
`Gửi mới 50.000.000 đ · NCB · kỳ hạn 6 tháng · 8,95%/năm · Không quay vòng · lãi thực lãnh 2.255.890 đ`;
phần gạch đỏ là **`Gửi mới 50.000.000 đ`** và **`lãi thực lãnh 2.255.890 đ`**. Yêu cầu: phục hồi
dòng mô tả nhưng chỉ bỏ đúng 2 phần gạch đỏ, giữ `NCB · kỳ hạn 6 tháng · 8,95%/năm · Không quay vòng`.
(Thay thế kết quả của mục 71 — trước đó đã bỏ cả dòng mô tả.)

## 1. Nội dung hiện tại (trước khi sửa)

`static/ledger.js` — sau mục 71, kênh Tiết kiệm bỏ hẳn dòng mô tả:

```javascript
    var moTa = r.category === 'Tiết kiệm' ? '' : (r.detail_summary || '');
    html += '<td class="cell-asset"><b>' + esc(r.asset) + ' · ' + esc(r.action) + '</b>' +
      (moTa ? '<div class="chi-tiet">' + esc(moTa) + '</div>' : '') +
      (r.note ? '<div class="ghi-chu">' + esc(r.note) + '</div>' : '') + '</td>';
```

Dữ liệu `detail_summary` trong DB của 2 sổ Tiết kiệm:
`Gửi mới 50.000.000 ₫ · NCB · kỳ hạn 6 tháng · 8,95%/năm · Không quay vòng`
(đoạn `lãi thực lãnh …` do frontend tự nối thêm trước đây).

## 2. Nội dung sau khi sửa

`static/ledger.js` — phục hồi `detail_summary`, với kênh Tiết kiệm lọc bỏ đoạn đầu
`<Hành động> <số tiền> ₫` và đoạn `lãi thực lãnh …`, giữ các đoạn còn lại:

```javascript
    var moTa = r.detail_summary || '';
    if (r.category === 'Tiết kiệm') {
      /* Bỏ đoạn "Gửi mới <số tiền> ₫" và "lãi thực lãnh …" ở dòng mô tả, giữ các thông tin còn lại. */
      moTa = moTa.split(' · ').filter(function (phan, i) {
        if (i === 0 && phan.indexOf((r.action || '') + ' ') === 0) return false;
        return phan.indexOf('lãi thực lãnh') !== 0;
      }).join(' · ');
    }
    html += '<td class="cell-asset"><b>' + esc(r.asset) + ' · ' + esc(r.action) + '</b>' +
      (moTa ? '<div class="chi-tiet">' + esc(moTa) + '</div>' : '') +
      (r.note ? '<div class="ghi-chu">' + esc(r.note) + '</div>' : '') + '</td>';
```

## 3. Thay đổi chi tiết

| Hạng mục | Trước (sau mục 71) | Sau |
|---|---|---|
| Dòng phụ dưới tên tài sản — Tiết kiệm | Không có | `NCB · kỳ hạn 6 tháng · 8,95%/năm · Không quay vòng` |
| Đoạn `Gửi mới 50.000.000 ₫` | Không hiển thị | **Không hiển thị** (bỏ đoạn đầu `<Hành động> <số tiền> ₫`) |
| Đoạn `lãi thực lãnh 2.255.890 ₫` | Không hiển thị | **Không hiển thị** (không nối thêm nữa) |
| Dòng chính `Mã sổ · Gửi mới` | Có | Giữ nguyên |
| Ghi chú người dùng (`note`) | Hiển thị nếu có | Giữ nguyên |
| Kênh khác (Cổ phiếu, Chứng chỉ quỹ, Tiền mặt…) | Hiển thị mô tả chi tiết | Giữ nguyên |
| Biểu mẫu Sửa / Thêm mới / Chi tiết | Đủ trường | Giữ nguyên |
| Tìm kiếm | Không đổi | Không đổi logic, vẫn tìm theo `NCB`… |
| Backend / DB | — | Không đổi; `detail_summary` trong DB giữ nguyên |

## 4. Kiểm chứng

- `node --check static/ledger.js` → OK.
- Trình duyệt headless (cookie QA tạm, server 5000, màn 1280px):

  | Kiểm tra | Kết quả |
  |---|---|
  | Dòng phụ 2 sổ Tiết kiệm | `NCB · kỳ hạn 6 tháng · 8,95%/năm · Không quay vòng` (đúng cả 2 dòng, `.chi-tiet` = 1) |
  | Không còn phần gạch đỏ | Không có `50.000.000` hay `lãi thực lãnh` trong dòng phụ; dòng chính vẫn `LD2620363737 · Gửi mới`, `LD2620301362 · Gửi mới` |
  | Cột khác | `2027/01/22`, `2027/01/23`; Ngày tất toán `—`; `Chưa tất toán`; đủ 9 cột |
  | Tràn ngang | `.table-wrap` 0; trang 0 |
  | Mở Chi tiết | Colspan 9; đủ `institution_name = NCB`, `term_months`, `actual_interest`, `renewal_type` |
  | Tìm `NCB` | Ra 2 sổ Tiết kiệm |
  | Sang Cổ phiếu | 7 dòng vẫn có dòng mô tả chi tiết (vd. `Bán 200 CP · giá 21.000 ₫ · phí 0,25% (10.500 ₫)`), 9 ô |
  | Console lỗi / Request lỗi | 0 / 0 |

- Ảnh: [anh/2026-12-17_20_khoi-phuc-mo-ta-tiet-kiem.png](anh/2026-12-17_20_khoi-phuc-mo-ta-tiet-kiem.png)

## 5. Ghi chú / việc còn lại

- Chỉ sửa `static/ledger.js` (tệp tĩnh no-cache): **Ctrl+F5** là nhận thay đổi, không cần chạy SQL.
- Quy tắc lọc dùng `r.action` hiện tại của giao dịch (vd. `Gửi mới`), nên nếu sau này có hành động
  Tiết kiệm khác (Rút gốc, Tất toán…) thì đoạn đầu `<Hành động> <số tiền> ₫` cũng được bỏ tương tự.
- Yêu cầu `db/them_cot_settlement_date.sql` của mục 69 vẫn cần chạy nếu chưa chạy để lưu Ngày tất toán.
