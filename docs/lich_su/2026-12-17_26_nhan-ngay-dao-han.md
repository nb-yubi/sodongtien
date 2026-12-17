# Đổi màu Ngày đáo hạn sang dạng nhãn (pill) giống cột Trạng thái

- **Thời gian:** 2026-12-17 21:13
- **Loại:** Điều chỉnh UI
- **Tệp liên quan:** `static/ledger.js`, `static/ledger.css`
- **Trạng thái:** Hoàn tất

## Yêu cầu (nguyên văn)

> sao mà xấu vậy, bạn làm giống cột Trạng thái nha

Ảnh kèm theo: bảng Tiết kiệm giao diện tối — ô `Ngày đáo hạn` đang tô kín nền cả ô (xanh/đỏ),
còn cột `Trạng thái` dùng nhãn bo tròn (`Chưa tất toán`). Yêu cầu: thay nền kín ô bằng **nhãn
bo tròn (pill)** bọc quanh ngày, cùng kiểu với cột Trạng thái; vẫn giữ quy tắc màu của mục 77
(quá hạn → xanh lá, còn hạn chưa có Ngày tất toán → đỏ, còn lại bình thường).

## 1. Nội dung hiện tại (trước khi sửa)

`static/ledger.js` — gắn lớp màu trực tiếp lên ô `<td>`:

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
```

```javascript
      var ngayDH = ngayDaoHan(r);
      html += '<td class="cell-date cell-due-date' + lopMauNgayDaoHan(r) + '">' +
        (ngayDH ? esc(ngayDH) : '<span class="muted">—</span>') + '</td>';
```

`static/ledger.css` — tô nền kín cả ô `td`:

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

```css
.pill--ok { background: var(--success-container); color: var(--on-success-container); }
.pill--warn { background: var(--warning-container); color: var(--on-warning-container); }
.pill--muted { background: var(--surface-container); color: var(--on-surface-variant); }
```

## 2. Nội dung sau khi sửa

`static/ledger.js` — đổi thành mã màu `'ok'` / `'error'` để bọc ngày trong `<span class="pill">`:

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

```javascript
      var ngayDH = ngayDaoHan(r);
      var mauDH = mauNgayDaoHan(r);
      html += '<td class="cell-date cell-due-date">' +
        (ngayDH
          ? (mauDH
            ? '<span class="pill ' + (mauDH === 'ok' ? 'pill--ok' : 'pill--error') + '">' + esc(ngayDH) + '</span>'
            : esc(ngayDH))
          : '<span class="muted">—</span>') + '</td>';
```

`static/ledger.css` — bỏ nền kín ô `td`, thêm biến thể pill đỏ dùng bộ màu lỗi của theme:

```css
.cell-date { font-family: var(--font-mono); font-size: 11px; color: var(--on-surface-variant); white-space: nowrap; padding-top: 10px !important; }
```

```css
.pill--ok { background: var(--success-container); color: var(--on-success-container); }
.pill--warn { background: var(--warning-container); color: var(--on-warning-container); }
.pill--error { background: var(--error-container); color: var(--on-error-container); }
.pill--muted { background: var(--surface-container); color: var(--on-surface-variant); }
```

## 3. Thay đổi chi tiết

| Hạng mục | Trước | Sau |
|---|---|---|
| Kiểu hiển thị ô Ngày đáo hạn | Tô nền kín cả ô `td` | Nhãn bo tròn `.pill` cùng kiểu cột Trạng thái, nền ô trong suốt |
| Quá hạn (`< hôm nay`) | Nền xanh kín ô | Pill `.pill--ok` — xanh lá, chữ xanh đậm |
| Còn hạn (`> hôm nay`) chưa có Ngày tất toán | Nền đỏ kín ô | Pill `.pill--error` — đỏ, chữ đỏ đậm |
| Còn lại (hôm nay / đã tất toán / không có ngày) | Chữ thường, không nền | Chữ thường như cũ, không pill |
| Cỡ chữ nhãn | Chữ ngày 11px mono | Kế thừa ô `cell-date`: Space Mono 11px, đậm 600; pill rộng 81px nằm gọn trong ô 103px |
| Padding/hình dáng | Kín ô, không bo góc | Bo tròn 9999px, padding `1px 7px` giống cột Trạng thái |
| Màu giao diện Sáng | — | Xanh `#e6f4ea` / chữ `#0d5022`; đỏ `#ffdad6` / chữ `#93000a` |
| Màu giao diện Tối | — | Xanh `rgba(123,220,157,0.16)` / chữ `#a9e6c0`; đỏ `rgba(255,180,171,0.14)` / chữ `#ffdad6` |
| Cột Trạng thái | `pill--ok` / `pill--warn` | Không đổi |
| Quy tắc xét màu | — | Giữ nguyên như mục 77 |
| Kênh khác / DB / backend | — | Không đổi |

## 4. Kiểm chứng

- `node --check static/ledger.js` → OK.
- Trình duyệt headless (cookie QA tạm, server 5000, màn 1280px; hôm nay = 2026-12-17):

  | Kiểm tra | Kết quả |
  |---|---|
  | Dữ liệu thật (8 sổ Tiết kiệm) | Sổ đáo hạn `2026/02/02` → `<span class="pill pill--ok">2026/02/02</span>`, nền xanh nhạt; 7 sổ đáo hạn `2027/...` chưa có Ngày tất toán → `<span class="pill pill--error">…</span>`, nền đỏ nhạt; nền ô `td` trong suốt |
  | Mock quá hạn, không/có tất toán | `pill--ok` (xanh lá) |
  | Mock tương lai, chưa tất toán | `pill--error` (đỏ) |
  | Mock tương lai, đã tất toán | Chữ thường, không pill |
  | Mock đáo hạn đúng hôm nay | Chữ thường, không pill |
  | Mock không có ngày đáo hạn | `—` (`.muted`), không pill |
  | Giao diện tối | Nền/chữ pill đổi đúng theo biến theme |
  | Kích thước pill | Rộng 81px, cao 18px, nằm gọn trong ô `Ngày đáo hạn` rộng 103px |
  | Cột khác / tràn ngang | Cột `Thao tác` 116px, bảng không tràn (`.table-wrap` 0px), trang 0px |
  | Console lỗi / Request lỗi | 0 / 0 |
  | Ghi DB | Không có thao tác lưu/xóa; dữ liệu thật giữ nguyên 8 sổ Tiết kiệm |

- Ảnh:
  - [anh/2026-12-17_26_nhan-ngay-dao-han.png](anh/2026-12-17_26_nhan-ngay-dao-han.png) — dữ liệu thật, giao diện Sáng
  - [anh/2026-12-17_26_nhan-ngay-dao-han-mau.png](anh/2026-12-17_26_nhan-ngay-dao-han-mau.png) — dữ liệu mô phỏng, giao diện Sáng
  - [anh/2026-12-17_26_nhan-ngay-dao-han-toi.png](anh/2026-12-17_26_nhan-ngay-dao-han-toi.png) — giao diện Tối

## 5. Ghi chú / việc còn lại

- Chỉ sửa `static/ledger.js` và `static/ledger.css` (tệp tĩnh no-cache): **Ctrl+F5** là nhận
  thay đổi, không cần khởi động lại app hay chạy SQL.
- Pill đỏ dùng lớp mới `.pill--error` với bộ màu lỗi sẵn có của theme; nếu muốn dùng màu vàng
  cam như pill `Chưa tất toán` của cột Trạng thái thì báo lại để đổi sang `pill--warn`.
