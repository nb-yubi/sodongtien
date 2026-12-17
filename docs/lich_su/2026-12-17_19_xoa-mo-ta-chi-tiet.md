# Bỏ dòng mô tả chi tiết dưới tên tài sản ở bảng Tiết kiệm

- **Thời gian:** 2026-12-17 20:23
- **Loại:** Điều chỉnh UI
- **Tệp liên quan:** `static/ledger.js`
- **Trạng thái:** Hoàn tất

## Yêu cầu (nguyên văn)

> xóa thông tin này

Kèm ảnh chụp bảng **Kênh đầu tư → Tiết kiệm**: dưới dòng `LD2620363737 · Gửi mới` có
dòng mô tả chi tiết (ngân hàng, kỳ hạn, lãi thực lãnh…). Phạm vi: chỉ bảng kênh Tiết kiệm;
biểu mẫu Sửa/Thêm mới, Chi tiết và các kênh khác giữ nguyên.

## 1. Nội dung hiện tại (trước khi sửa)

`static/ledger.js` — ô `Tài sản & chi tiết` của mọi kênh đều hiển thị `detail_summary`;
riêng Tiết kiệm còn tự nối thêm `lãi thực lãnh …` nếu có lãi thực lãnh:

```javascript
    var moTa = r.detail_summary || '';
    if (r.category === 'Tiết kiệm' && so(r.actual_interest) > 0 && moTa.indexOf('lãi thực lãnh') < 0) {
      moTa = (moTa ? moTa + ' · ' : '') + 'lãi thực lãnh ' + tien(so(r.actual_interest));
    }
    html += '<td class="cell-asset"><b>' + esc(r.asset) + ' · ' + esc(r.action) + '</b>' +
      (moTa ? '<div class="chi-tiet">' + esc(moTa) + '</div>' : '') +
      (r.note ? '<div class="ghi-chu">' + esc(r.note) + '</div>' : '') + '</td>';
```

## 2. Nội dung sau khi sửa

`static/ledger.js` — kênh Tiết kiệm để `moTa` rỗng nên không còn `<div class="chi-tiet">`;
các kênh khác vẫn giữ `detail_summary`, dòng ghi chú `r.note` (nếu có) vẫn hiển thị:

```javascript
    var moTa = r.category === 'Tiết kiệm' ? '' : (r.detail_summary || '');
    html += '<td class="cell-asset"><b>' + esc(r.asset) + ' · ' + esc(r.action) + '</b>' +
      (moTa ? '<div class="chi-tiet">' + esc(moTa) + '</div>' : '') +
      (r.note ? '<div class="ghi-chu">' + esc(r.note) + '</div>' : '') + '</td>';
```

## 3. Thay đổi chi tiết

| Hạng mục | Trước | Sau |
|---|---|---|
| Ô `Tài sản & chi tiết` — Tiết kiệm | Dòng chính `Mã sổ · Gửi mới`, bên dưới có dòng mô tả chi tiết (ngân hàng, kỳ hạn, lãi thực lãnh…) | Chỉ còn dòng chính `Mã sổ · Gửi mới`; không còn dòng mô tả chi tiết |
| Ghi chú người dùng (`note`) | Hiển thị nếu có | Giữ nguyên, hiển thị nếu có |
| Ô `Tài sản & chi tiết` — kênh khác (Cổ phiếu, Chứng chỉ quỹ, Tiền mặt…) | Hiển thị mô tả chi tiết | Giữ nguyên |
| Biểu mẫu Sửa / Thêm mới / Chi tiết | Có đủ các trường ngân hàng, kỳ hạn, lãi thực lãnh… | Giữ nguyên |
| Tìm kiếm | Tìm theo cả mô tả chi tiết | Giữ nguyên logic dữ liệu (`detail_summary`, `institution_name`…) nên vẫn tìm được |
| Dữ liệu DB / backend | — | Không đổi, không sửa `sodautu.py` hay DB |

## 4. Kiểm chứng

- `node --check static/ledger.js` → OK.
- Trình duyệt headless (cookie QA tạm, server 5000, màn 1280px), kênh Tiết kiệm:

  | Kiểm tra | Kết quả |
  |---|---|
  | Tiêu đề bảng | Đủ 9 cột như trước: `Ngày · Tài sản & chi tiết · Ngày đáo hạn · Ngày tất toán · Trạng thái · Tổng tiền · Lãi dự tính · Lãi thực lãnh · Thao tác` |
  | Nội dung ô Tài sản (2 sổ) | Chỉ `LD2620363737 · Gửi mới`, `LD2620301362 · Gửi mới`; `.chi-tiet` = 0, `.ghi-chu` = 0; chiều cao dòng 57/58px |
  | Chuỗi `kỳ hạn 6 tháng` / `lãi thực lãnh` trong thân bảng | Không còn (`false` / `false`) |
  | Ngày đáo hạn / Ngày tất toán / Trạng thái | Vẫn đúng: `2027/01/22` & `2027/01/23`, `—`, `Chưa tất toán` |
  | Tràn ngang | `.table-wrap` 0; trang 0 |
  | Tìm `NCB` | Vẫn ra 2 sổ Tiết kiệm (logic tìm không đổi) |
  | Mở Chi tiết | Đủ trường `institution_name = NCB`, `term_months`, `actual_interest`, colspan 9 |
  | Sang Cổ phiếu | 7 dòng vẫn có dòng mô tả `.chi-tiet` (vd. `Bán 200 CP · giá 21.000 ₫ · phí 0,25% (10.500 ₫)`), 9 ô |
  | Console lỗi / Request lỗi | 0 / 0 |

- Ảnh: [anh/2026-12-17_19_xoa-mo-ta-chi-tiet.png](anh/2026-12-17_19_xoa-mo-ta-chi-tiet.png)

## 5. Ghi chú / việc còn lại

- Chỉ sửa `static/ledger.js` (tệp tĩnh no-cache): **Ctrl+F5** là nhận thay đổi, không cần chạy SQL.
- Nếu trước đó chưa khởi động lại app sau các thay đổi template trước (`Ngày đáo hạn`, `Ngày tất toán`)
  thì vẫn nên chạy lại `run_web.bat` rồi Ctrl+F5.
- Yêu cầu `db/them_cot_settlement_date.sql` của mục 69 vẫn cần chạy nếu chưa chạy để lưu Ngày tất toán.
