# Giải thích cách tính `%` dưới cột Giá hiện tại

- **Thời gian:** 2026-12-25 10:35
- **Loại:** Hỏi đáp
- **Tệp liên quan:** `static/pnl-report.js`, `docs/2.baocaoloilocophieu.md`
- **Trạng thái:** Hoàn tất

## Yêu cầu (nguyên văn)

> % này bạn tính so với gì
> (Ảnh: Giá vốn TB 19.440, Giá hiện tại 22.100, +2.631/CP, +13.7%)

## Nội dung trả lời

`%` là chênh lệch giữa **giá hiện tại** và **giá vốn trung bình** (`avgBuyPrice`), theo công thức trong `static/pnl-report.js`:

```javascript
var lechPct = cur !== null && p.avgBuyPrice > 0
  ? ((cur - p.avgBuyPrice) / p.avgBuyPrice) * 100
  : null;
```

Với HCM: `(22.100 − 19.440) / 19.440 × 100 = 13,68%` → làm tròn 1 chữ số thập phân thành `+13,7%`.

Lưu ý:
- `Giá hiện tại` là giá thị trường (hoặc giá nhập thủ công).
- `Giá vốn TB` = `buyVal / buyQty` (bình quân `quantity × unit_price` các lệnh Mua, **không gồm phí mua**, làm tròn đồng).
- Vì vậy `%` chưa trừ phí mua; dòng `+2.631/CP` bên trên mới là chênh lệch mỗi CP đã trừ phí (thuộc cột `TỔNG C.LỆCH (MUA)`).

## Ghi chú

- Nếu muốn `%` tính trên giá vốn đã gồm phí mua (giống `holdingCost`) thì báo để đổi công thức.
