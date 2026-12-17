# Đổi màu nhãn Ngày đáo hạn: lớn hơn hôm nay xanh lá, nhỏ hơn hôm nay đỏ

- **Thời gian:** 2026-12-17 21:22
- **Loại:** Điều chỉnh UI
- **Tệp liên quan:** `static/ledger.js`
- **Trạng thái:** Hoàn tất

## Yêu cầu (nguyên văn)

> - Ngày đáo hạn lớn hơn hôm nay → nhãn xanh lá.
> - Ngày đáo hạn nhỏ hơn hôm nay → nhãn đỏ.
> - Còn lại (đúng hôm nay hoặc không có ngày đáo hạn) → hiển thị bình thường, không nhãn.

Phạm vi: bảng kênh **Tiết kiệm**, ô `Ngày đáo hạn` (pill như cột Trạng thái). Đây là lần đổi
ngược màu so với mục 79.

## 1. Nội dung hiện tại (trước khi sửa)

`static/ledger.js` — `mauNgayDaoHan(r)` đang cho `> hôm nay` ra đỏ và `< hôm nay` ra xanh:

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

## 2. Nội dung sau khi sửa

`static/ledger.js` — đổi `ok`/`error` cho hai nhánh:

```javascript
  /* Màu nhãn của ô Ngày đáo hạn sổ Tiết kiệm (hiển thị dạng pill giống cột Trạng thái):
     - đáo hạn sau hôm nay → 'ok' (pill xanh lá);
     - đáo hạn trước hôm nay → 'error' (pill đỏ);
     - còn lại (đúng hôm nay, hoặc không có ngày đáo hạn) → chữ thường, không nhãn màu. */
  function mauNgayDaoHan(r) {
    if (!r || r.category !== 'Tiết kiệm') return '';
    var daoHan = ngayISO(ngayDaoHan(r));
    if (!daoHan) return '';
    var homNay = homNayISO();
    if (daoHan > homNay) return 'ok';
    if (daoHan < homNay) return 'error';
    return '';
  }
```

Phần hiển thị pill trong `dongHTML()` và CSS giữ nguyên như mục 78.

## 3. Thay đổi chi tiết

| Trường hợp | Trước (mục 79) | Sau |
|---|---|---|
| `Ngày đáo hạn > hôm nay` | Nhãn đỏ | **Nhãn xanh lá** (`.pill--ok`) |
| `Ngày đáo hạn < hôm nay` | Nhãn xanh lá | **Nhãn đỏ** (`.pill--error`) |
| `Ngày đáo hạn = hôm nay` | Chữ thường | Chữ thường (không đổi) |
| Không có ngày đáo hạn (`—`) | Chữ thường | Chữ thường (không đổi) |
| Điều kiện Ngày tất toán | Không xét | Không xét (không đổi) |
| Màu sắc, kích thước pill | Như mục 78 | Không đổi |
| CSS / template / backend / DB | — | Không sửa; chỉ `static/ledger.js` |

## 4. Kiểm chứng

- `node --check static/ledger.js` → OK.
- Trình duyệt headless (cookie QA tạm, server 5000, màn 1280px; hôm nay = 2026-12-17):

  | Kiểm tra | Kết quả |
  |---|---|
  | Dữ liệu thật (8 sổ Tiết kiệm) | Cả 8 sổ đáo hạn năm 2027 (`> hôm nay`) → nhãn xanh `.pill--ok`, nền `rgb(230, 244, 234)` |
  | Mock quá khứ (`2026/02/02`), không/có tất toán | Nhãn đỏ `.pill--error`, nền `rgb(255, 218, 214)` |
  | Mock tương lai (`2027/02/02`), không/có tất toán | Nhãn xanh `.pill--ok` |
  | Mock đáo hạn đúng hôm nay `2026/12/17` | Không pill, chữ thường |
  | Mock không có ngày đáo hạn (`—`) | Không pill màu, chữ `—` |
  | Giao diện tối | Xanh `rgba(123, 220, 157, 0.16)`, đỏ `rgba(255, 180, 171, 0.14)` — đúng chiều mới |
  | Tràn ngang | `.table-wrap` 0px, trang 0px |
  | Console lỗi / Request lỗi | 0 / 0 |
  | Ghi DB | Không có thao tác lưu/xóa; dữ liệu thật giữ nguyên 8 sổ Tiết kiệm |

- Ảnh:
  - [anh/2026-12-17_28_doi-mau-ngay-dao-han.png](anh/2026-12-17_28_doi-mau-ngay-dao-han.png) — dữ liệu thật, giao diện Sáng
  - [anh/2026-12-17_28_doi-mau-ngay-dao-han-mau.png](anh/2026-12-17_28_doi-mau-ngay-dao-han-mau.png) — dữ liệu mô phỏng, giao diện Sáng
  - [anh/2026-12-17_28_doi-mau-ngay-dao-han-toi.png](anh/2026-12-17_28_doi-mau-ngay-dao-han-toi.png) — giao diện Tối

## 5. Ghi chú / việc còn lại

- Chỉ sửa `static/ledger.js` (tệp tĩnh no-cache): **Ctrl+F5** là nhận thay đổi, không cần
  khởi động lại app hay chạy SQL.
