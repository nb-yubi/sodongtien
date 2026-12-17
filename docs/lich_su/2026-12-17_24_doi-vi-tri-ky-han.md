# Đưa trường Kỳ hạn (tháng) ra trước Lãi dự tính trong biểu mẫu Tiết kiệm

- **Thời gian:** 2026-12-17 20:55
- **Loại:** Điều chỉnh UI
- **Tệp liên quan:** `static/ledger.js`
- **Trạng thái:** Hoàn tất

## Yêu cầu (nguyên văn)

> điều chỉnh vị trí  Kỳ hạn (tháng)  để trước cột Lãi dự tính

Phạm vi: biểu mẫu **Tiết kiệm** (Chi tiết sổ tiết kiệm, Sửa giao dịch, Thêm giao dịch) — chuyển
trường `Kỳ hạn (tháng)` (`term_months`) lên ngay trước `Lãi dự tính` (`estimated_interest`), vẫn
giữ bố cục 5 cột/dòng và 3 dòng của mục 75.

## 1. Nội dung hiện tại (trước khi sửa)

`static/ledger.js` — thứ tự trường Tiết kiệm đặt `term_months` sau nhóm lãi:

```javascript
  var THU_TU_TRUONG_TIET_KIEM = [
    'action', 'tx_date', 'institution_name', 'asset',
    'total_amount', 'interest_rate', 'estimated_interest', 'actual_interest',
    'term_months', 'due_date', 'renewal_type', 'settlement_date',
    'settlement_status', 'note'
  ];
```

Biểu mẫu hiển thị (5 cột):

| Dòng | Cột 1 | Cột 2 | Cột 3 | Cột 4 | Cột 5 |
|---|---|---|---|---|---|
| 1 | Hành động | Ngày giao dịch | Ngân hàng | Mã số TK | Tổng tiền |
| 2 | Lãi suất (%/năm) | Lãi dự tính | Lãi thực lãnh | **Kỳ hạn (tháng)** | Ngày đáo hạn |
| 3 | Hình thức tái tục | Ngày tất toán | Trạng thái | Ghi chú (rộng 2 cột) | |

## 2. Nội dung sau khi sửa

`static/ledger.js` — đưa `term_months` lên trước `estimated_interest`:

```javascript
  var THU_TU_TRUONG_TIET_KIEM = [
    'action', 'tx_date', 'institution_name', 'asset',
    'total_amount', 'interest_rate', 'term_months', 'estimated_interest', 'actual_interest',
    'due_date', 'renewal_type', 'settlement_date',
    'settlement_status', 'note'
  ];
```

Biểu mẫu hiển thị (5 cột, vẫn 3 dòng):

| Dòng | Cột 1 | Cột 2 | Cột 3 | Cột 4 | Cột 5 |
|---|---|---|---|---|---|
| 1 | Hành động | Ngày giao dịch | Ngân hàng | Mã số TK | Tổng tiền |
| 2 | Lãi suất (%/năm) | **Kỳ hạn (tháng)** | Lãi dự tính | Lãi thực lãnh | Ngày đáo hạn |
| 3 | Hình thức tái tục | Ngày tất toán | Trạng thái | Ghi chú (rộng 2 cột) | |

## 3. Thay đổi chi tiết

| Hạng mục | Trước | Sau |
|---|---|---|
| Vị trí `Kỳ hạn (tháng)` | Dòng 2, cột 4 (sau Lãi thực lãnh) | **Dòng 2, cột 2 (ngay trước Lãi dự tính)** |
| Dòng 2 | Lãi suất · Lãi dự tính · Lãi thực lãnh · Kỳ hạn · Ngày đáo hạn | Lãi suất · **Kỳ hạn** · Lãi dự tính · Lãi thực lãnh · Ngày đáo hạn |
| Dòng 1, dòng 3 | — | Không đổi (dòng 3 vẫn Hình thức tái tục · Ngày tất toán · Trạng thái · Ghi chú) |
| Số cột / số dòng | 5 cột / 3 dòng | 5 cột / 3 dòng (giữ nguyên) |
| Áp dụng | — | Chi tiết sổ tiết kiệm, Sửa giao dịch Tiết kiệm, Thêm giao dịch kênh Tiết kiệm |
| Kênh khác | Thứ tự riêng | Không đổi |
| CSS / backend / DB / template | — | Không sửa |

## 4. Kiểm chứng

- `node --check static/ledger.js` → OK.
- Trình duyệt headless (cookie QA tạm, server 5000, màn 1280px):

  | Kiểm tra | Kết quả |
  |---|---|
  | Chi tiết sổ tiết kiệm | Thứ tự: `action, tx_date, institution_name, asset, total_amount, interest_rate, term_months, estimated_interest, actual_interest, due_date, renewal_type, settlement_date, settlement_status, note`; 3 dòng (5 / 5 / 4 trường) |
  | Sửa giao dịch Tiết kiệm | Đúng thứ tự trên, 3 dòng |
  | Thêm giao dịch kênh Tiết kiệm | Đúng thứ tự trên, 3 dòng |
  | Tràn ngang | `.table-wrap` 0px, trang 0px ở cả 3 biểu mẫu |
  | Sửa giao dịch Cổ phiếu | Thứ tự Cổ phiếu không đổi (`tx_date, category, action, asset, quantity, unit_price, fee_pct, ref_price, fee_amount, total_amount, yield_text, note`) |
  | Console lỗi / Request lỗi | 0 / 0 |
  | Ghi DB | Không có thao tác lưu/xóa trên giao diện QA |

- Ảnh:
  - [anh/2026-12-17_24_doi-vi-tri-ky-han.png](anh/2026-12-17_24_doi-vi-tri-ky-han.png) — Chi tiết sổ tiết kiệm, Kỳ hạn trước Lãi dự tính
  - [anh/2026-12-17_24_doi-vi-tri-ky-han-them-moi.png](anh/2026-12-17_24_doi-vi-tri-ky-han-them-moi.png) — Thêm giao dịch, Kỳ hạn trước Lãi dự tính

## 5. Ghi chú / việc còn lại

- Chỉ sửa `static/ledger.js` (tệp tĩnh no-cache): **Ctrl+F5** là nhận thay đổi, không cần
  khởi động lại app hay chạy SQL.
