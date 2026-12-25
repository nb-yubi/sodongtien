# Trừ phí giao dịch vào Tổng chênh lệch cổ phiếu

- **Thời gian:** 2026-12-24 08:52
- **Loại:** Sửa lỗi / Điều chỉnh tính toán
- **Tệp liên quan:** `static/ledger.js`, `specs/spec-menu-co-phieu.md`
- **Trạng thái:** Hoàn tất

## Yêu cầu (nguyên văn)

> tất cả phải thêm trừ phí

## 1. Nội dung hiện tại (trước khi sửa)

`static/ledger.js`:

```js
  function chenhLech(r) {
    if (r.category !== 'Cổ phiếu') return null;
    var gia = giaCua(r);
    if (gia === null || !gia) return null;
    var goc = 0;
    if (r.action === 'Mua') goc = so(r.unit_price);
    else if (r.action === 'Bán') goc = so(r.ref_price);
    if (!goc) return null;
    return { tien: gia - goc, pct: (gia - goc) / goc * 100, soLuong: so(r.quantity) };
  }

  function tongChenhLech(r) {
    var c = chenhLech(r);
    return c ? c.tien * c.soLuong : 0;
  }
```

## 2. Nội dung sau khi sửa

`static/ledger.js`:

```js
  function chenhLech(r) {
    if (r.category !== 'Cổ phiếu') return null;
    var gia = giaCua(r);
    if (gia === null || !gia) return null;
    var goc = 0;
    if (r.action === 'Mua') goc = so(r.unit_price);
    else if (r.action === 'Bán') goc = so(r.ref_price);
    if (!goc) return null;
    var soLuong = so(r.quantity);
    var phiMoiCp = soLuong > 0 ? so(r.fee_amount) / soLuong : 0;
    var chenhMoiCp = gia - goc - phiMoiCp;
    return { tien: chenhMoiCp, pct: chenhMoiCp / goc * 100, soLuong: soLuong };
  }

  function tongChenhLech(r) {
    var c = chenhLech(r);
    if (!c) return 0;
    var goc = r.action === 'Bán' ? so(r.ref_price) : so(r.unit_price);
    return (so(giaCua(r)) - goc) * c.soLuong - so(r.fee_amount);
  }
```

`specs/spec-menu-co-phieu.md` — mục 9 tầng bảng dữ liệu:

Trước:

```md
9. `Tổng chênh lệch` chỉ hiển thị cho cổ phiếu đang nắm giữ và có dữ liệu tính toán; các dòng không đủ dữ liệu hiển thị `—`.
```

Sau:

```md
9. `Tổng chênh lệch` và `Lãi / Kỳ vọng` (dạng số tiền) chỉ hiển thị cho cổ phiếu đang nắm giữ và có dữ liệu tính toán, đã trừ phí giao dịch (`Phí & thuế`); các dòng không đủ dữ liệu hiển thị `—`.
```

## 3. Thay đổi chi tiết

| Hạng mục | Trước | Sau |
|---|---|---|
| `Chênh lệch` mỗi CP | `Giá hiện tại − Giá mua/bán` | Trừ thêm `Phí & thuế / Số lượng` |
| `Tổng chênh lệch` mỗi dòng | `(Giá hiện tại − Giá mua/bán) × SL` | Trừ thêm toàn bộ `Phí & thuế` của lệnh |
| Dòng `Tổng` chân bảng | Cộng `Tổng chênh lệch` chưa phí | Cộng `Tổng chênh lệch` đã trừ phí, khớp thẻ `Lãi/Lỗ chưa chốt` |

## 4. Kiểm chứng

Với dữ liệu trong ảnh:

- Tổng phí 6 lệnh = `514.561 ₫`.
- Tổng chênh lệch trước khi sửa = `−4.760.040 ₫`.
- Tổng chênh lệch sau khi trừ phí = `−4.760.040 − 514.561 = −5.274.601 ₫`, khớp thẻ `Lãi/Lỗ chưa chốt`.
- `node --check static/ledger.js` không báo lỗi cú pháp.
