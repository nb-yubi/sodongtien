# Hỏi đáp: giá trị `Phí: 0,25% / 0,15%` ở dòng gợi ý dưới bảng Cổ phiếu

- **Thời gian:** 2026-12-24 19:36
- **Loại:** Hỏi đáp
- **Tệp liên quan:** `static/ledger.js`, `kdt_cophieu.py`, `docs/2.baocaoloilocophieu.md`
- **Trạng thái:** Hoàn tất

## Yêu cầu (nguyên văn)

> giá trị này là phí mua và thuế bán?

(kèm ảnh dòng gợi ý cuối bảng Cổ phiếu: `Nguồn giá: SSI iBoard · dự phòng VNDirect · Phí: 0,25% / 0,15%`)

## 1. Nội dung hiện tại

- Dòng gợi ý cuối bảng Cổ phiếu (`#goi-y-gia`) gom các giá trị `fee_pct` khác nhau của mọi giao dịch `Mua` / `Bán` thuộc Cổ phiếu đang hiển thị (hàm `phiPctCua(r)` trong `static/ledger.js`).
- Ứng dụng chỉ có một trường `fee_pct` tên là **Phí & thuế (%)**, không tách riêng phí và thuế.
- Mặc định trong `kdt_cophieu.py`: `PHI_MAC_DINH = {"Mua": 0.15, "Bán": 0.25}`.

## 2. Kiểm tra dữ liệu thực tế

| Ngày | Hành động | Mã | SL | Giá | `fee_pct` | `fee_amount` |
|---|---|---|---|---|---:|---:|
| 2026-12-14 | Mua | HCM | 9.771 | 19.440 | 0,15% | 284.922 ₫ |
| 2026-12-14 | Mua | BSR | 900 | 25.330 | 0,15% | 34.196 ₫ |
| 2026-12-14 | Mua | CTG | 1.000 | 35.170 | 0,15% | 52.755 ₫ |
| 2026-12-14 | Mua | DPG | 2.000 | 36.700 | 0,15% | 110.100 ₫ |
| 2026-12-14 | Mua | TCB | 300 | 14.560 | 0,15% | 6.552 ₫ |
| 2026-12-14 | Mua | VAB | 1.669 | 10.400 | 0,15% | 26.036 ₫ |
| 2026-12-24 | Bán | VAB | 1.000 | 9.000 | 0,25% | 22.500 ₫ |

## 3. Trả lời

- `0,15%` là tỷ lệ **Phí & thuế (%)** của các lệnh **Mua** hiện có.
- `0,25%` là tỷ lệ **Phí & thuế (%)** của lệnh **Bán** hiện có (đã gộp phí bán + thuế bán trong một trường, không tách riêng).
- Thứ tự `0,25% / 0,15%` chỉ do thứ tự dòng giao dịch đang hiển thị (lệnh Bán 24/12 đứng trước các lệnh Mua 14/12), không phải quy ước cố định.

## 4. Kiểm chứng

- Đọc dữ liệu `investment_transactions` qua `db_connection.fetch_all`, lọc `category = 'Cổ phiếu'` và `action` là `Mua`/`Bán`.
- Đối chiếu `static/ledger.js` hàm `phiPctCua(r)` và đoạn dựng `goiY` cho `state.cat === 'Cổ phiếu'`.
