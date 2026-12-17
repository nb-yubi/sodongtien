# Thêm cột Ngày đáo hạn và Trạng thái tất toán (kênh Tiết kiệm)

- **Thời gian:** 2026-12-17 18:55
- **Loại:** Điều chỉnh UI
- **Tệp liên quan:** `static/ledger.js`
- **Trạng thái:** Hoàn tất

## Yêu cầu (nguyên văn)

> tôi muốn thêm cột Ngày đáo hạn và cột ghi chú đax tất toán hay chưa

Xác nhận qua hỏi đáp:
- **Ngày đáo hạn:** đặt **sau cột Kỳ hạn (tháng)** trong biểu mẫu kênh Tiết kiệm
  (Thêm mới / Sửa / Chi tiết).
- **Cột trạng thái:** tiêu đề `Trạng thái`, nội dung `Đã tất toán` / `Chưa tất toán`.

## 1. Nội dung hiện tại (trước khi sửa)

`static/ledger.js` — `formHTML()`, khu vực Tiết kiệm: sau `Kỳ hạn (tháng)` là
`Hình thức tái tục`, chưa có Ngày đáo hạn và Trạng thái:

```javascript
    html += truong('Kỳ hạn (tháng)', 'term_months', {
      nhom: 'tk', kieu: 'number', thapPhan: 0, giaTri: r.term_months
    });
    html += truong('Hình thức tái tục', 'renewal_type', {
      nhom: 'tk', kieu: 'select',
      luaChon: TAI_TUC.map(function (x) { return { v: x, t: x }; }),
      giaTri: chuanHoaTaiTuc(r.renewal_type)
    });
    html += truong('Tổng tiền', 'total_amount', {
```

`static/ledger.js` — `ganSuKienForm()` chưa cập nhật ngày đáo hạn khi đổi ngày / kỳ hạn:

```javascript
      } else if (el.dataset.f === 'use_cash' || el.dataset.f === 'tx_date') {
        // không cần tính lại
      }
    });

    scope.addEventListener('input', function (e) {
      var el = e.target.closest('[data-f]');
      if (!el) return;
      if (el.dataset.f === 'asset') capNhatInHoaTaiSan(scope);
      if (el.dataset.f === 'yield_text') el.dataset.tuSua = '1';
```

```javascript
    if (window.SoDinhDang) window.SoDinhDang.ganTatCa(scope);
    khoiTaoLich(scope);
    capNhatNhom(scope);
    capNhatInHoaTaiSan(scope);
    tinhTienForm(scope);
  }
```

## 2. Nội dung sau khi sửa

`static/ledger.js` — thêm hàm tính ngày đáo hạn và trạng thái tất toán (đặt trước `esc`):

```javascript
  /* Ngày đáo hạn của sổ Tiết kiệm: Ngày gửi + Kỳ hạn (tháng), chỉ ở lệnh Gửi mới. */
  function ngayDaoHan(r) {
    if (!r || r.action !== 'Gửi mới') return '';
    var ngay = ngayISO(r.tx_date);
    var ky = so(r.term_months);
    if (!ngay || ky <= 0) return '';
    return ngayHien(ngayCongThang(ngay, ky));
  }

  /* Trạng thái tất toán của sổ Tiết kiệm, cùng quy tắc với 5 thẻ KPI:
     có giao dịch Rút gốc, hoặc đã qua ngày đáo hạn của lần Gửi mới gần nhất. */
  function trangThaiTatToan(r) {
    if (!r || r.category !== 'Tiết kiệm') return '';
    var khoa = String(r.asset || r.institution_name || '(sổ chưa đặt tên)');
    var suKien = [], thuTu = 0;
    state.records.forEach(function (x) {
      if (!x || x.category !== 'Tiết kiệm') return;
      if (String(x.asset || x.institution_name || '(sổ chưa đặt tên)') !== khoa) return;
      if (x.action === 'Gửi mới') {
        suKien.push({ ngay: ngayISO(x.tx_date), ky: so(x.term_months) || 12, thuTu: thuTu++, rutGoc: false });
      } else if (x.action === 'Rút gốc') {
        suKien.push({ ngay: ngayISO(x.tx_date), ky: 0, thuTu: thuTu++, rutGoc: true });
      }
    });
    if (!suKien.length) return 'Chưa tất toán';
    suKien.sort(function (a, b) {
      return String(a.ngay || '').localeCompare(String(b.ngay || '')) || a.thuTu - b.thuTu;
    });
    var cuoi = suKien[suKien.length - 1];
    if (cuoi.rutGoc) return 'Đã tất toán';
    var dao = ngayCongThang(cuoi.ngay, cuoi.ky);
    return (!dao || dao > homNayISO()) ? 'Chưa tất toán' : 'Đã tất toán';
  }
```

`static/ledger.js` — thêm hàm cập nhật ngày đáo hạn trực tiếp trong biểu mẫu (đặt sau
`capNhatNhanTaiSan`):

```javascript
  /* Cập nhật Ngày đáo hạn theo Ngày giao dịch + Kỳ hạn đang nhập trong biểu mẫu. */
  function capNhatNgayDaoHan(scope) {
    var o = scope.querySelector('[data-f="due_date"]');
    if (!o) return;
    var action = scope.querySelector('[data-f="action"]');
    var ngay = scope.querySelector('[data-f="tx_date"]');
    var ky = scope.querySelector('[data-f="term_months"]');
    var iso = ngayISO(ngay ? ngay.value : '');
    var soKy = so(ky ? ky.value : 0);
    var laGuiMoi = !action || action.value === 'Gửi mới';
    o.value = laGuiMoi && iso && soKy > 0 ? ngayHien(ngayCongThang(iso, soKy)) : '';
  }
```

`static/ledger.js` — `formHTML()`, thêm 2 trường vào khu vực Tiết kiệm:

```javascript
    html += truong('Kỳ hạn (tháng)', 'term_months', {
      nhom: 'tk', kieu: 'number', thapPhan: 0, giaTri: r.term_months
    });
    html += truong('Ngày đáo hạn', 'due_date', {
      nhom: 'tk', giaTri: ngayDaoHan(r), readonly: true, goiY: 'Tự tính', mono: true
    });
    html += truong('Hình thức tái tục', 'renewal_type', {
      nhom: 'tk', kieu: 'select',
      luaChon: TAI_TUC.map(function (x) { return { v: x, t: x }; }),
      giaTri: chuanHoaTaiTuc(r.renewal_type)
    });
    html += truong('Trạng thái', 'settlement_status', {
      nhom: 'tk', giaTri: trangThaiTatToan(r), readonly: true
    });
    html += truong('Tổng tiền', 'total_amount', {
```

`static/ledger.js` — `ganSuKienForm()`, cập nhật ngày đáo hạn khi đổi Hành động / Ngày giao dịch / Kỳ hạn và lúc mở biểu mẫu:

```javascript
        capNhatNgayDaoHan(scope);
        tinhTienForm(scope);
      } else if (el.dataset.f === 'dividend_type') {
        capNhatNhom(scope);
      } else if (el.dataset.f === 'tx_date' || el.dataset.f === 'term_months') {
        capNhatNgayDaoHan(scope);
      } else if (el.dataset.f === 'use_cash') {
        // không cần tính lại
      }
    });

    scope.addEventListener('input', function (e) {
      var el = e.target.closest('[data-f]');
      if (!el) return;
      if (el.dataset.f === 'asset') capNhatInHoaTaiSan(scope);
      if (el.dataset.f === 'tx_date' || el.dataset.f === 'term_months') capNhatNgayDaoHan(scope);
      if (el.dataset.f === 'yield_text') el.dataset.tuSua = '1';
```

```javascript
    if (window.SoDinhDang) window.SoDinhDang.ganTatCa(scope);
    khoiTaoLich(scope);
    capNhatNhom(scope);
    capNhatInHoaTaiSan(scope);
    capNhatNgayDaoHan(scope);
    tinhTienForm(scope);
  }
```

## 3. Thay đổi chi tiết

| Hạng mục | Trước | Sau |
|---|---|---|
| Vị trí `Ngày đáo hạn` | Không có | Ngay sau `Kỳ hạn (tháng)`, trước `Hình thức tái tục` |
| Giá trị `Ngày đáo hạn` | Không có | Tự tính = Ngày giao dịch + Kỳ hạn (tháng), dạng `YYYY/MM/DD`; chỉ có ở lệnh `Gửi mới`, chỉ đọc |
| Cập nhật trực tiếp | Không | Đổi `Ngày giao dịch`, `Kỳ hạn (tháng)` hoặc `Hành động` là ngày đáo hạn đổi theo ngay |
| Vị trí `Trạng thái` | Không có | Sau `Hình thức tái tục`, trước `Tổng tiền` |
| Giá trị `Trạng thái` | Không có | `Đã tất toán` / `Chưa tất toán`, chỉ đọc; xác định theo sổ giống 5 thẻ KPI (có `Rút gốc` hoặc đã qua ngày đáo hạn của lần `Gửi mới` gần nhất) |
| Hành vi lưu | Không đổi | Hai trường mới chỉ đọc, server bỏ qua khi lưu (không thêm cột DB) |
| Các kênh khác | Không đổi | Ẩn theo nhóm `tk`, không ảnh hưởng |

## 4. Kiểm chứng

- `node --check static/ledger.js` → syntax OK.
- Kiểm thử trình duyệt thật (headless, cookie phiên QA tạm), trang `/sodautu/` → menu **Tiết kiệm**:

  | Kiểm tra | Kết quả |
  |---|---|
  | Thứ tự nhãn trong form Sửa (sổ `LD2620363737`) | `Kỳ hạn (tháng)` → `Ngày đáo hạn` → `Hình thức tái tục` → `Trạng thái` |
  | `Ngày đáo hạn` của sổ `LD2620363737` (gửi 2026/07/23, kỳ hạn 6) | `2027/01/23`, chỉ đọc |
  | `Trạng thái` của sổ trên | `Chưa tất toán`, chỉ đọc |
  | Đổi Kỳ hạn 6 → 12 trong form Sửa | Ngày đáo hạn đổi ngay `2027/07/23` |
  | Đổi Ngày giao dịch thành 2026/01/10 | Ngày đáo hạn đổi ngay `2026/07/10` |
  | Form Chi tiết (mũi tên mở rộng) | `Ngày đáo hạn` và `Trạng thái` bị `disabled`, đúng giá trị |
  | Form Thêm mới (điền kỳ hạn 6) | Ngày đáo hạn = hôm nay + 6 tháng, `Trạng thái` = `Chưa tất toán` |
  | Đổi Hành động sang `Rút gốc` ở form Thêm mới | Ngày đáo hạn trống; đổi lại `Gửi mới` thì tính lại đúng |
  | Thử dữ liệu QA: `QA-MATURED` gửi 2025/01/01 kỳ hạn 6 (đáo hạn 2025/07/01) | `Trạng thái` = `Đã tất toán` |
  | Thử dữ liệu QA: `QA-RUTGOC` gửi 2026/12/01 + rút gốc 2026/12/10 | Dòng `Rút gốc` có `Trạng thái` = `Đã tất toán`, Ngày đáo hạn trống |
  | Dọn dữ liệu QA | Đã xóa cả 3 dòng QA; dữ liệu thật còn nguyên 2 sổ Tiết kiệm hiện có |
  | Console lỗi / Request lỗi | 0 / 0 |

- Ảnh: [anh/2026-12-17_11_ngay-dao-han-trang-thai.png](anh/2026-12-17_11_ngay-dao-han-trang-thai.png)

## 5. Ghi chú / việc còn lại

- Chỉ sửa `static/ledger.js`; không đổi template, CSS, API hay dữ liệu DB.
- Không cần khởi động lại server; **Ctrl+F5** để trình duyệt nạp `ledger.js` mới.
- `Ngày đáo hạn` là giá trị tự tính (chỉ đọc) từ `Ngày giao dịch + Kỳ hạn (tháng)` ở lệnh
  `Gửi mới`; chưa nhập kỳ hạn thì ô để trống.
- `Trạng thái` lấy theo trạng thái hiện tại của cả sổ (theo mã sổ) và chỉ đổi sau khi lưu
  giao dịch mới (form render lại sau khi lưu).
