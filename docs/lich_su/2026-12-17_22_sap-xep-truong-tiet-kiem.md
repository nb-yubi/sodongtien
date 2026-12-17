# Sắp xếp lại thứ tự trường biểu mẫu Tiết kiệm theo số thứ tự trong ảnh

- **Thời gian:** 2026-12-17 20:45
- **Loại:** Điều chỉnh UI
- **Tệp liên quan:** `static/ledger.js`
- **Trạng thái:** Hoàn tất

## Yêu cầu (nguyên văn)

> điều chỉnh cách sắp xếp như hình

Ảnh kèm theo: biểu mẫu **Chi tiết sổ tiết kiệm** có đánh số đỏ 1–13 cho các trường:
1 Hành động, 2 Ngày giao dịch, 3 Ngân hàng, 4 Mã số TK, 5 Tổng tiền, 6 Lãi suất (%/năm),
7 Lãi dự tính, 8 Lãi thực lãnh, 9 Kỳ hạn (tháng), 10 Ngày đáo hạn, 11 Hình thức tái tục,
12 Ngày tất toán, 13 Ghi chú; riêng `Trạng thái` không đánh số nên giữ ngay sau `Ngày tất toán`
(trước `Ghi chú`) như thứ tự hiện có. Phạm vi: biểu mẫu Tiết kiệm (Chi tiết, Sửa, Thêm mới);
các kênh khác giữ nguyên.

## 1. Nội dung hiện tại (trước khi sửa)

`static/ledger.js` — `formHTML()` sinh các trường theo thứ tự cố định; với Tiết kiệm (các trường
ẩn của kênh khác bị bỏ qua khi xếp lưới) thứ tự hiển thị là:
`Ngày giao dịch · Hành động · Mã sổ TK · Ngân hàng · Kỳ hạn · Ngày đáo hạn · Hình thức tái tục ·
Ngày tất toán · Trạng thái · Tổng tiền · Lãi suất · Lãi dự tính · Lãi thực lãnh · Ghi chú`.
Chưa có hàm sắp xếp lại trường; `formHTML()` giữ nguyên thứ tự khi gọi trong `chiTietHTML()` và
`ganSuKienForm()`:

```javascript
  function formHTML(r, prefix) {
    ...
    html += truong('Ngày giao dịch', 'tx_date', { ... });
    html += truong('Loại đầu tư', 'category', { ... });
    html += truong('Hành động', 'action', { ... });
    html += truong(nhanTaiSan(cat), 'asset', { ... });
    ...
    html += truong('Ngân hàng', 'institution_name', { ... });
    html += truong('Kỳ hạn (tháng)', 'term_months', { ... });
    html += truong('Ngày đáo hạn', 'due_date', { ... });
    html += truong('Hình thức tái tục', 'renewal_type', { ... });
    html += truong('Ngày tất toán', 'settlement_date', { ... });
    html += truong('Trạng thái', 'settlement_status', { ... });
    html += truong('Tổng tiền', 'total_amount', { ... });
    html += truong('Lãi suất (%/năm)', 'interest_rate', { ... });
    html += truong('Lãi dự tính', 'estimated_interest', { ... });
    html += truong('Lãi thực lãnh', 'actual_interest', { ... });
    ...
    html += truong('Ghi chú', 'note', { lop: 'field--span2', ... });
```

```javascript
      if (el.dataset.f === 'category') {
        dienHanhDong(scope);
        capNhatNhom(scope);
        capNhatInHoaTaiSan(scope);
        capNhatNhanTaiSan(scope);
        tinhTienForm(scope);
```

```javascript
    if (window.SoDinhDang) window.SoDinhDang.ganTatCa(scope);
    khoiTaoLich(scope);
    capNhatNhom(scope);
    capNhatInHoaTaiSan(scope);
    capNhatNgayDaoHan(scope);
    tinhTienForm(scope);
```

```javascript
    var scopeView = tbody.querySelector('[data-form="view"]');
    if (scopeView) {
      capNhatNhom(scopeView);
      capNhatInHoaTaiSan(scopeView);
      if (window.SoDinhDang) window.SoDinhDang.ganTatCa(scopeView);
    }
```

## 2. Nội dung sau khi sửa

`static/ledger.js` — thêm danh sách thứ tự trường Tiết kiệm và hàm `sapXepTruongTietKiem(scope)`;
đổi kênh khác thì trả lại thứ tự gốc:

```javascript
  /* Thứ tự các trường hiển thị của biểu mẫu Tiết kiệm (theo yêu cầu người dùng).
     Các trường dùng chung vẫn giữ nguyên thứ tự gốc khi đổi sang kênh khác. */
  var THU_TU_TRUONG_TIET_KIEM = [
    'action', 'tx_date', 'institution_name', 'asset',
    'total_amount', 'interest_rate', 'estimated_interest', 'actual_interest',
    'term_months', 'due_date', 'renewal_type', 'settlement_date',
    'settlement_status', 'note'
  ];

  function sapXepTruongTietKiem(scope) {
    if (!scope) return;
    if (!scope._thuTuGoc) {
      scope._thuTuGoc = Array.prototype.slice.call(scope.children);
    }
    var oCat = scope.querySelector('[data-f="category"]');
    var laTietKiem = oCat && oCat.value === 'Tiết kiệm';
    if (!laTietKiem) {
      scope._thuTuGoc.forEach(function (el) { scope.appendChild(el); });
      return;
    }
    var oTheoF = {};
    $$('[data-f]', scope).forEach(function (el) {
      var hop = el.closest('.field');
      if (hop && hop.parentNode === scope) oTheoF[el.dataset.f] = hop;
    });
    var datTruoc = [];
    THU_TU_TRUONG_TIET_KIEM.forEach(function (f) {
      if (oTheoF[f]) {
        datTruoc.push(oTheoF[f]);
        delete oTheoF[f];
      }
    });
    // Các phần tử còn lại (trường ẩn của kênh khác, checkbox, tinh-toan) giữ thứ tự gốc.
    var conLai = scope._thuTuGoc.filter(function (el) {
      return datTruoc.indexOf(el) < 0;
    });
    datTruoc.concat(conLai).forEach(function (el) { scope.appendChild(el); });
  }
```

`static/ledger.js` — gọi sắp xếp khi đổi Loại đầu tư, khi khởi tạo form (Sửa/Thêm mới) và khi
hiển thị form Chi tiết:

```javascript
      if (el.dataset.f === 'category') {
        dienHanhDong(scope);
        capNhatNhom(scope);
        capNhatInHoaTaiSan(scope);
        capNhatNhanTaiSan(scope);
        sapXepTruongTietKiem(scope);
        tinhTienForm(scope);
```

```javascript
    if (window.SoDinhDang) window.SoDinhDang.ganTatCa(scope);
    khoiTaoLich(scope);
    capNhatNhom(scope);
    sapXepTruongTietKiem(scope);
    capNhatInHoaTaiSan(scope);
    capNhatNgayDaoHan(scope);
    tinhTienForm(scope);
```

```javascript
    var scopeView = tbody.querySelector('[data-form="view"]');
    if (scopeView) {
      capNhatNhom(scopeView);
      sapXepTruongTietKiem(scopeView);
      capNhatInHoaTaiSan(scopeView);
      if (window.SoDinhDang) window.SoDinhDang.ganTatCa(scopeView);
    }
```

## 3. Thay đổi chi tiết

| Hạng mục | Trước | Sau |
|---|---|---|
| Hàng 1 | Ngày giao dịch · Hành động · Mã sổ TK · Ngân hàng | **Hành động (1) · Ngày giao dịch (2) · Ngân hàng (3) · Mã sổ TK (4)** |
| Hàng 2 | Kỳ hạn · Ngày đáo hạn · Hình thức tái tục · Ngày tất toán | **Tổng tiền (5) · Lãi suất (6) · Lãi dự tính (7) · Lãi thực lãnh (8)** |
| Hàng 3 | Trạng thái · Tổng tiền · Lãi suất · Lãi dự tính | **Kỳ hạn (9) · Ngày đáo hạn (10) · Hình thức tái tục (11) · Ngày tất toán (12)** |
| Hàng 4 | Lãi thực lãnh · Ghi chú (span 2) | **Trạng thái · Ghi chú (13, span 2)** |
| Trường `Trạng thái` | Không đánh số, đứng sau Ngày tất toán | Giữ sau Ngày tất toán, trước Ghi chú |
| Phạm vi áp dụng | — | Chi tiết sổ tiết kiệm, Sửa giao dịch Tiết kiệm, Thêm giao dịch ở kênh Tiết kiệm |
| Kênh khác (Cổ phiếu, Chứng chỉ quỹ, Tự động sinh lời, Tiền mặt) | Thứ tự cố định | Không đổi; nếu đổi Loại đầu tư trong form thì trả lại thứ tự gốc |
| Giá trị, khóa, nút lưu | — | Không đổi; các ô trong Chi tiết vẫn bị khóa |
| Backend / DB / template | — | Không sửa; chỉ `static/ledger.js` |

## 4. Kiểm chứng

- `node --check static/ledger.js` → OK.
- Trình duyệt headless (cookie QA tạm, server 5000, màn 1280px, dữ liệu thật hiện có 10 dòng):

  | Kiểm tra | Kết quả |
  |---|---|
  | Chi tiết sổ tiết kiệm | Thứ tự: `action → tx_date → institution_name → asset → total_amount → interest_rate → estimated_interest → actual_interest → term_months → due_date → renewal_type → settlement_date → settlement_status → note` |
  | Tọa độ lưới Chi tiết | H1 y=509: Hành động, Ngày giao dịch, Ngân hàng, Mã sổ TK; H2 y=579: Tổng tiền, Lãi suất, Lãi dự tính, Lãi thực lãnh; H3 y=649: Kỳ hạn, Ngày đáo hạn, Hình thức tái tục, Ngày tất toán; H4 y=719: Trạng thái, Ghi chú (rộng 472px) |
  | Ô trong Chi tiết | 27/27 input/select bị `disabled` |
  | Sửa giao dịch Tiết kiệm | Đúng thứ tự 14 trường trên |
  | Đổi Loại đầu tư trong form Sửa | Sang Cổ phiếu: thứ tự gốc `tx_date, category, action, asset, quantity, unit_price, fee_pct, ref_price, fee_amount, total_amount, yield_text, note`; đổi lại Tiết kiệm: đúng thứ tự mới |
  | Thêm mới trong kênh Tiết kiệm | Đúng thứ tự 14 trường mới |
  | Sửa giao dịch Cổ phiếu | Thứ tự Cổ phiếu giữ nguyên như trước |
  | Console lỗi / Request lỗi | 0 / 0 |
  | Ghi DB | Không có thao tác lưu/xóa nào; dữ liệu hiện có 10 dòng (thêm 1 sổ người dùng tạo lúc 20:37) giữ nguyên |

- Ảnh:
  - [anh/2026-12-17_22_sap-xep-truong-tiet-kiem.png](anh/2026-12-17_22_sap-xep-truong-tiet-kiem.png) — Chi tiết sổ tiết kiệm
  - [anh/2026-12-17_22_sap-xep-truong-them-moi.png](anh/2026-12-17_22_sap-xep-truong-them-moi.png) — Thêm giao dịch kênh Tiết kiệm

## 5. Ghi chú / việc còn lại

- Chỉ sửa `static/ledger.js` (tệp tĩnh no-cache): **Ctrl+F5** là nhận thay đổi, không cần
  khởi động lại app hay chạy SQL.
- `Trạng thái` không có số trong ảnh được đặt sau `Ngày tất toán` (trước `Ghi chú`) theo đúng
  thứ tự cũ; nếu muốn đổi vị trí khác chỉ cần báo lại.
