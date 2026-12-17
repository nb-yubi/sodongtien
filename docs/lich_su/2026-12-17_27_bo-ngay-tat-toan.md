# Bỏ điều kiện Ngày tất toán khi tô nhãn Ngày đáo hạn

- **Thời gian:** 2026-12-17 21:20
- **Loại:** Điều chỉnh UI
- **Tệp liên quan:** `static/ledger.js`
- **Trạng thái:** Hoàn tất

## Yêu cầu (nguyên văn)

> quá hạn (> hôm nay) : nhãn đỏ
> còn hạn (< hôm nay): xanh lá
> còn lại không làm gì cả

Phạm vi: bảng kênh **Tiết kiệm**, ô `Ngày đáo hạn` (pill như cột Trạng thái). Quy tắc mới chỉ
xét ngày đáo hạn so với hôm nay, bỏ điều kiện "chưa có Ngày tất toán":
- `Ngày đáo hạn > hôm nay` → nhãn **đỏ** (`.pill--error`).
- `Ngày đáo hạn < hôm nay` → nhãn **xanh lá** (`.pill--ok`).
- Còn lại (`= hôm nay` hoặc không có ngày đáo hạn) → hiển thị bình thường, không nhãn màu.

## 1. Nội dung hiện tại (trước khi sửa)

`static/ledger.js` — `mauNgayDaoHan(r)` còn xét thêm `!ngayTatToan(r)` mới ra nhãn đỏ:

```javascript
  /* Màu nhãn của ô Ngày đáo hạn sổ Tiết kiệm (hiển thị dạng pill giống cột Trạng thái):
     - 'ok'   : đáo hạn trước hôm nay → pill xanh lá;
     - 'error': đáo hạn sau hôm nay và chưa có Ngày tất toán → pill đỏ;
     - còn lại (đúng hôm nay, đã có Ngày tất toán, hoặc không có ngày đáo hạn) → chữ thường. */
  function mauNgayDaoHan(r) {
    if (!r || r.category !== 'Tiết kiệm') return '';
    var daoHan = ngayISO(ngayDaoHan(r));
    if (!daoHan) return '';
    var homNay = homNayISO();
    if (daoHan < homNay) return 'ok';
    if (daoHan > homNay && !ngayTatToan(r)) return 'error';
    return '';
  }
```

## 2. Nội dung sau khi sửa

`static/ledger.js` — chỉ so sánh ngày đáo hạn với hôm nay:

```javascript
  /* Màu nhãn của ô Ngày đáo hạn sổ Tiết kiệm (hiển thị dạng pill giống cột Trạng thái):
     - đáo hạn sau hôm nay → 'error' (pill đỏ);
     - đáo hạn trước hôm nay → 'ok' (pill xanh lá);
     - còn lại (đúng hôm nay, hoặc không có ngày đáo hạn) → chữ thường, không nhãn màu. */
  function mauNgayDaoHan(r) {
    if (!r || r.category !== 'Tiết kiệm') return '';
    var daoHan = ngayISO(ngayDaoHan(r));
    if (!daoHan) return '';
    var homNay = homNayISO();
    if (daoHan > homNay) return 'error';
    if (daoHan < homNay) return 'ok';
    return '';
  }
```

Phần hiển thị pill trong `dongHTML()` và CSS (`.pill--ok`, `.pill--error`) giữ nguyên như mục 78.

## 3. Thay đổi chi tiết

| Trường hợp | Trước (mục 78) | Sau |
|---|---|---|
| `Ngày đáo hạn > hôm nay`, **chưa** có Ngày tất toán | Nhãn đỏ | Nhãn đỏ |
| `Ngày đáo hạn > hôm nay`, **đã** có Ngày tất toán | Chữ thường (không nhãn) | **Nhãn đỏ** |
| `Ngày đáo hạn < hôm nay` (có hay chưa có Ngày tất toán) | Nhãn xanh lá | Nhãn xanh lá (không đổi) |
| `Ngày đáo hạn = hôm nay` | Chữ thường | Chữ thường (không làm gì) |
| Không có ngày đáo hạn (`—`) | Chữ thường | Chữ thường (không làm gì) |
| Màu sắc, kích thước pill | Như mục 78 | Không đổi (đỏ `pill--error`, xanh `pill--ok`, 81×18px) |
| Cột Trạng thái / kênh khác / DB | — | Không đổi |

## 4. Kiểm chứng

- `node --check static/ledger.js` → OK.
- Trình duyệt headless (cookie QA tạm, server 5000, màn 1280px; hôm nay = 2026-12-17):

  | Kiểm tra | Kết quả |
  |---|---|
  | Dữ liệu thật (8 sổ Tiết kiệm) | Cả 8 sổ có Ngày đáo hạn năm 2027 (`2027/02/09`, `2027/07/22`, `2027/01/22`) → đều nhãn đỏ `.pill--error`, nền `rgb(255, 218, 214)` |
  | Mock quá khứ (`2026/02/02`), không/có tất toán | Nhãn xanh `.pill--ok` |
  | Mock tương lai (`2027/02/02`), chưa tất toán | Nhãn đỏ `.pill--error` |
  | Mock tương lai (`2027/02/02`), **đã** tất toán `2026/12/10` | **Nhãn đỏ** `.pill--error` (đúng quy tắc mới) |
  | Mock đáo hạn đúng hôm nay `2026/12/17` | Không pill, chữ thường |
  | Mock không có ngày đáo hạn (`—`) | Không pill màu, chữ `—` |
  | Giao diện tối | Pill đổi màu đúng theo theme (đỏ `rgba(255, 180, 171, 0.14)`, xanh `rgba(123, 220, 157, 0.16)`) |
  | Tràn ngang | `.table-wrap` 0px, trang 0px |
  | Console lỗi / Request lỗi | 0 / 0 |
  | Ghi DB | Không có thao tác lưu/xóa; dữ liệu thật giữ nguyên 8 sổ Tiết kiệm |

- Ảnh:
  - [anh/2026-12-17_27_bo-ngay-tat-toan.png](anh/2026-12-17_27_bo-ngay-tat-toan.png) — dữ liệu thật, giao diện Sáng
  - [anh/2026-12-17_27_bo-ngay-tat-toan-mau.png](anh/2026-12-17_27_bo-ngay-tat-toan-mau.png) — dữ liệu mô phỏng, giao diện Sáng
  - [anh/2026-12-17_27_bo-ngay-tat-toan-toi.png](anh/2026-12-17_27_bo-ngay-tat-toan-toi.png) — giao diện Tối

## 5. Ghi chú / việc còn lại

- Chỉ sửa `static/ledger.js` (tệp tĩnh no-cache): **Ctrl+F5** là nhận thay đổi, không cần
  khởi động lại app hay chạy SQL.
- Quy tắc so sánh giữ đúng theo ký hiệu bạn ghi: lớn hơn hôm nay → đỏ, nhỏ hơn hôm nay → xanh lá,
  bằng hôm nay hoặc không có ngày đáo hạn → không làm gì.
