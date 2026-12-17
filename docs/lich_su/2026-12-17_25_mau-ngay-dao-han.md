# Tô nền ô Ngày đáo hạn bảng Tiết kiệm theo tình trạng quá hạn / chưa tất toán

- **Thời gian:** 2026-12-17 21:09
- **Loại:** Điều chỉnh UI
- **Tệp liên quan:** `static/ledger.js`, `static/ledger.css`
- **Trạng thái:** Hoàn tất

## Yêu cầu (nguyên văn)

> cột Ngày đáo hạn nếu nhỏ hơn ngày hiện tại thì hiển thị nền xanh lá, nếu ngày đáo hạn lớn ngày hiện tại và ngày tất toán chưa có thì hiển thị nền màu đó, người lại thì hiển thị bình thường

Ảnh kèm theo: bảng Tiết kiệm (giao diện tối), khoanh đỏ hai cột `NGÀY ĐÁO HẠN` và `NGÀY TẤT TOÁN`,
dòng có `Ngày đáo hạn = 2026/02/02`, `Ngày tất toán = —`, `Trạng thái = Chưa tất toán`.

Quy ước áp dụng (phạm vi bảng kênh **Tiết kiệm**, ô `Ngày đáo hạn`):
- `due_date < hôm nay` → nền **xanh lá**.
- `due_date > hôm nay` và chưa có `Ngày tất toán` (`settlement_date` trống) → nền **đỏ**
  ("màu đó" trong yêu cầu được hiểu là màu đỏ cảnh báo; nếu ý bạn là màu khác, báo lại để đổi).
- Còn lại (`due_date = hôm nay`, `due_date > hôm nay` nhưng đã có Ngày tất toán, hoặc không có
  ngày đáo hạn) → hiển thị bình thường như cũ.

## 1. Nội dung hiện tại (trước khi sửa)

`static/ledger.js` — ô Ngày đáo hạn chỉ có các lớp chung `cell-date cell-due-date`, không xét
màu theo ngày; chưa có hàm `lopMauNgayDaoHan()`:

```javascript
  /* Ngày tất toán sổ Tiết kiệm: ngày người dùng chọn tay (cột settlement_date);
     để trống thì hiển thị gạch ngang. */
  function ngayTatToan(r) {
```

```javascript
      var ngayDH = ngayDaoHan(r);
      html += '<td class="cell-date cell-due-date">' +
        (ngayDH ? esc(ngayDH) : '<span class="muted">—</span>') + '</td>';
```

`static/ledger.css` — chưa có quy tắc nền riêng cho ô Ngày đáo hạn:

```css
.cell-date { font-family: var(--font-mono); font-size: 11px; color: var(--on-surface-variant); white-space: nowrap; padding-top: 10px !important; }
```

## 2. Nội dung sau khi sửa

`static/ledger.js` — thêm hàm `lopMauNgayDaoHan(r)`:

```javascript
  /* Lớp màu nền cho ô Ngày đáo hạn của sổ Tiết kiệm:
     - đáo hạn trước hôm nay → nền xanh lá;
     - đáo hạn sau hôm nay và chưa có Ngày tất toán → nền đỏ;
     - còn lại (đúng hôm nay, đã có Ngày tất toán, hoặc không có ngày đáo hạn) → bình thường. */
  function lopMauNgayDaoHan(r) {
    if (!r || r.category !== 'Tiết kiệm') return '';
    var daoHan = ngayISO(ngayDaoHan(r));
    if (!daoHan) return '';
    var homNay = homNayISO();
    if (daoHan < homNay) return ' cell-due-date--past';
    if (daoHan > homNay && !ngayTatToan(r)) return ' cell-due-date--pending';
    return '';
  }

  /* Ngày tất toán sổ Tiết kiệm: ngày người dùng chọn tay (cột settlement_date);
     để trống thì hiển thị gạch ngang. */
  function ngayTatToan(r) {
```

`static/ledger.js` — gắn lớp màu vào ô Ngày đáo hạn trong `dongHTML()`:

```javascript
      var ngayDH = ngayDaoHan(r);
      html += '<td class="cell-date cell-due-date' + lopMauNgayDaoHan(r) + '">' +
        (ngayDH ? esc(ngayDH) : '<span class="muted">—</span>') + '</td>';
```

`static/ledger.css` — thêm nền/màu chữ theo hai trạng thái, dùng biến màu của theme (sáng/tối):

```css
.cell-date { font-family: var(--font-mono); font-size: 11px; color: var(--on-surface-variant); white-space: nowrap; padding-top: 10px !important; }

/* Ô Ngày đáo hạn bảng Tiết kiệm: đã qua hôm nay → nền xanh lá;
   còn hạn (sau hôm nay) và chưa có Ngày tất toán → nền đỏ. */
.cell-date.cell-due-date--past {
  background: var(--success-container);
  color: var(--on-success-container);
}
.cell-date.cell-due-date--pending {
  background: var(--error-container);
  color: var(--on-error-container);
}
```

## 3. Thay đổi chi tiết

| Trường hợp | Điều kiện | Hiển thị |
|---|---|---|
| Quá hạn | `Ngày đáo hạn < hôm nay` (dù đã có hay chưa có Ngày tất toán) | Nền xanh lá (`.cell-due-date--past`) |
| Còn hạn, chưa tất toán | `Ngày đáo hạn > hôm nay` và `Ngày tất toán` trống | Nền đỏ (`.cell-due-date--pending`) |
| Còn hạn, đã có Ngày tất toán | `Ngày đáo hạn > hôm nay` và có `Ngày tất toán` | Bình thường (không nền) |
| Đáo hạn đúng hôm nay | `Ngày đáo hạn = hôm nay` | Bình thường |
| Không có ngày đáo hạn | Ô hiển thị `—` | Bình thường |

| Hạng mục | Trước | Sau |
|---|---|---|
| Ô Ngày đáo hạn khi quá hạn | Không nền | Nền xanh lá + chữ xanh đậm |
| Ô Ngày đáo hạn khi còn hạn, chưa có Ngày tất toán | Không nền | Nền đỏ + chữ đỏ đậm |
| Các trường hợp còn lại | Bình thường | Bình thường (không đổi) |
| Giao diện Sáng | — | Nền `#e6f4ea`, chữ `#0d5022` (xanh); nền `#ffdad6`, chữ `#93000a` (đỏ) |
| Giao diện Tối | — | Nền `rgba(123,220,157,0.16)`, chữ `#a9e6c0` (xanh); nền `rgba(255,180,171,0.14)`, chữ `#ffdad6` (đỏ) |
| Cột Ngày tất toán / Trạng thái | — | Không đổi |
| Kênh khác | — | Không ảnh hưởng (hàm chỉ áp dụng cho `category === 'Tiết kiệm'`) |
| Ngày đáo hạn tự tính (chưa nhập tay) | — | Vẫn được tô màu theo đúng ngày hiển thị trên bảng |

## 4. Kiểm chứng

- `node --check static/ledger.js` → OK.
- Trình duyệt headless (cookie QA tạm, server 5000, màn 1280px; hôm nay = 2026-12-17):

  | Kiểm tra | Kết quả |
  |---|---|
  | Dữ liệu thật (8 sổ Tiết kiệm) | Sổ đáo hạn `2026/02/02` → `.cell-due-date--past`, nền `rgb(230, 244, 234)`; 7 sổ đáo hạn `2027/...` chưa có Ngày tất toán → `.cell-due-date--pending`, nền `rgb(255, 218, 214)` |
  | Mock: đáo hạn `2026/02/02`, không có tất toán | `--past`, nền xanh lá |
  | Mock: đáo hạn `2026/02/02`, có tất toán `2026/12/01` | `--past`, nền xanh lá |
  | Mock: đáo hạn `2027/02/02`, không có tất toán | `--pending`, nền đỏ |
  | Mock: đáo hạn `2027/02/02`, có tất toán `2026/12/10` | Không lớp màu, nền trong suốt, chữ bình thường |
  | Mock: đáo hạn đúng hôm nay `2026/12/17` | Không lớp màu, nền trong suốt |
  | Mock: không có ngày đáo hạn (`—`) | Không lớp màu, nền trong suốt |
  | Giao diện tối | Nền/chữ đổi đúng theo biến theme (xanh `rgba(123, 220, 157, 0.16)` / đỏ `rgba(255, 180, 171, 0.14)`) |
  | Tràn ngang | `.table-wrap` 0px, trang 0px |
  | Console lỗi / Request lỗi | 0 / 0 |
  | Ghi DB | Không có thao tác lưu/xóa; dữ liệu thật giữ nguyên 8 sổ Tiết kiệm |

- Ảnh:
  - [anh/2026-12-17_25_mau-ngay-dao-han.png](anh/2026-12-17_25_mau-ngay-dao-han.png) — giao diện Sáng, 3 trường hợp xanh / xanh / đỏ
  - [anh/2026-12-17_25_mau-ngay-dao-han-toi.png](anh/2026-12-17_25_mau-ngay-dao-han-toi.png) — giao diện Tối

## 5. Ghi chú / việc còn lại

- Chỉ sửa `static/ledger.js` và `static/ledger.css` (tệp tĩnh no-cache): **Ctrl+F5** là nhận
  thay đổi, không cần khởi động lại app hay chạy SQL.
- Màu nền dùng bộ màu thành công / lỗi sẵn có (`--success-container`, `--error-container`) nên
  tự phù hợp cả giao diện Sáng và Tối.
