# Thêm thông tin lãi thực lãnh vào dòng chi tiết của giao dịch Tiết kiệm

- **Thời gian:** 2026-12-17 11:13
- **Loại:** Điều chỉnh UI
- **Tệp liên quan:** `static/ledger.js`
- **Trạng thái:** Hoàn tất

## Yêu cầu (nguyên văn)

> bạn thêm thông tin lãi thực lãnh vô giúp tôi

Ảnh đính kèm: khoanh đỏ dòng chi tiết `Gửi mới 50.000.000 đ · NCB - kỳ hạn 6 tháng · 8,95%/năm`
trong cột **TÀI SẢN & CHI TIẾT** (kênh Tiết kiệm) — yêu cầu bổ sung lãi thực lãnh vào đây.

## 1. Nội dung hiện tại (trước khi sửa)

Dòng chi tiết hiển thị nguyên `r.detail_summary` từ server, không có lãi thực lãnh:

```javascript
    html += '<td class="cell-asset"><b>' + esc(r.asset) + ' · ' + esc(r.action) + '</b>' +
      (r.detail_summary ? '<div class="chi-tiet">' + esc(r.detail_summary) + '</div>' : '') +
      (r.note ? '<div class="ghi-chu">' + esc(r.note) + '</div>' : '') + '</td>';
```

`detail_summary` do server tính trong `_tao_mo_ta()` (`sodautu.py`) khi tạo/sửa bản ghi và
**lưu vào DB** — không chứa lãi thực lãnh, và các dòng cũ đã lưu thì không tự cập nhật lại.

## 2. Nội dung sau khi sửa

Bổ sung ngay lúc hiển thị (frontend) — tự tính theo `actual_interest` hiện tại của từng dòng,
chỉ với kênh Tiết kiệm, giá trị > 0, và chống nhân đôi:

```javascript
    var moTa = r.detail_summary || '';
    if (r.category === 'Tiết kiệm' && so(r.actual_interest) > 0 && moTa.indexOf('lãi thực lãnh') < 0) {
      moTa = (moTa ? moTa + ' · ' : '') + 'lãi thực lãnh ' + tien(so(r.actual_interest));
    }
    html += '<td class="cell-asset"><b>' + esc(r.asset) + ' · ' + esc(r.action) + '</b>' +
      (moTa ? '<div class="chi-tiet">' + esc(moTa) + '</div>' : '') +
      (r.note ? '<div class="ghi-chu">' + esc(r.note) + '</div>' : '') + '</td>';
```

Kết quả với dòng NCB001:

```text
Gửi mới 50.000.000 đ · NCB - kỳ hạn 6 tháng · 8,95%/năm · lãi thực lãnh 123 ₫
```

## 3. Thay đổi chi tiết

| Hạng mục | Trước | Sau |
|---|---|---|
| Dòng chi tiết (cột Tài sản & chi tiết) | Chỉ `detail_summary` | Cộng thêm `· lãi thực lãnh {số} ₫` khi Tiết kiệm và `actual_interest > 0` |
| Dòng chưa nhập lãi thực lãnh | Không có phần lãi | Không thêm gì (tránh `0 ₫` sai nghĩa) |
| Phạm vi | — | Chỉ kênh Tiết kiệm; áp dụng ở cả "Tất cả tài sản" |
| Cách thực hiện | — | Hiển thị lúc render (frontend) — không cần restart server |

## 4. Kiểm chứng

- `node --check static/ledger.js` → syntax OK.
- Kiểm thử trình duyệt thật (headless, cookie phiên QA tạm):
  - Kênh Tiết kiệm: dòng chi tiết = `Gửi mới 50.000.000 ₫ · NCB · kỳ hạn 6 tháng · 8,95%/năm · lãi thực lãnh 123 ₫` ✓
  - Mục `Tất cả tài sản`: dòng Tiết kiệm cũng có phần lãi thực lãnh; 7 dòng cổ phiếu không bị đổi ✓
  - Không nhân đôi (`lãi thực lãnh` tối đa 1 lần/dòng) ✓
  - Console lỗi: 0 · Request lỗi: 0.
- Ảnh: [anh/2026-12-17_05_dong-chi-tiet-lai-thuc-lanh.png](anh/2026-12-17_05_dong-chi-tiet-lai-thuc-lanh.png)

## 5. Ghi chú / việc còn lại

- **Ctrl+F5** để nạp lại `ledger.js` (không cần khởi động lại server).
- Làm ở frontend nên mục tìm kiếm (`Tìm mã, kênh, ghi chú…`) không khớp theo chuỗi lãi thực
  lãnh vừa nối — nếu muốn tìm được theo thì chuyển phần này sang `_tao_mo_ta()` /
  `_chuan_hoa_doc()` phía server (lúc đó phải restart server).
