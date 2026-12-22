# Chi tiêu: đổi công thức `TIỀN MẶT CÒN LẠI`, bỏ meta thẻ này và sửa ghi chú thẻ TỔNG

- **Thời gian:** 2026-12-22 11:39
- **Loại:** Điều chỉnh UI / công thức
- **Tệp liên quan:** `templates/quanlychitieu.html`, `static/expense.js`, `docs/3.quanlychitieu.md`
- **Trạng thái:** Hoàn tất

## Yêu cầu (nguyên văn)

> thẻ TIỀN MẶT CÒN LẠI công thức tính toán là: TIỀN MẶT ĐÃ NẠP - CHI TIÊU TIỀN MẶT và bỏ dòng này : Trong ngân sách Nguồn tiền · Chi tiêu: 1.00
>
> thẻ TỔNG CHI TIÊU (TM + TKNH + TD): tại sao ghi chú là : 1 khoản chi · 3 nguồn

## 1. Nội dung hiện tại (trước khi sửa)

`static/expense.js` — `TIỀN MẶT CÒN LẠI` tính theo ngân sách Nguồn tiền trừ tổng mọi khoản chi; thẻ TỔNG ghi `· 3 nguồn`:

```javascript
    var budget = so(state.nganSachChiTieu);
    var remaining = budget - tongChiTieu();
...
    $('#kpi-total-all-meta').textContent = soBaNguon ? soBaNguon + ' khoản chi · 3 nguồn' : 'Chưa có khoản chi';
...
    var badge = $('#kpi-budget-badge');
    badge.textContent = remaining < 0 ? 'Vượt ngân sách' : 'Trong ngân sách';
    badge.className = 'pill ' + (remaining < 0 ? 'pill--danger' : 'pill--ok');
    var nguonNganSach = $('#kpi-budget-source');
    if (nguonNganSach) nguonNganSach.textContent = 'Nguồn tiền · Chi tiêu: ' + tien(budget);
```

`templates/quanlychitieu.html`:

```html
          <div class="kpi__value" id="kpi-budget-remaining">0 ₫</div>
          <div class="kpi__meta"><span class="pill" id="kpi-budget-badge">Trong ngân sách</span> <span id="kpi-budget-source">Nguồn tiền · Chi tiêu: 0 ₫</span></div>
```

Version JS: `?v=202612221120`.

## 2. Nội dung sau khi sửa

`static/expense.js` — trong vòng lặp 3 nguồn, lưu riêng tiền chi mặt:

```javascript
    var tongBaNguon = 0, soBaNguon = 0, chiTienMat = 0;
    nguonChi.forEach(function (n) {
      ...
      if (n.ten === 'Ví tiền mặt') chiTienMat = tienNguon;
      ...
    });
    $('#kpi-total-all').textContent = tien(tongBaNguon);
    $('#kpi-total-all-meta').textContent = soBaNguon ? soBaNguon + ' khoản chi' : 'Chưa có khoản chi';

    // Tiền mặt còn lại = tiền mặt đã nạp − chi tiêu tiền mặt.
    var remaining = topup - chiTienMat;
    var remEl = $('#kpi-budget-remaining');
    remEl.textContent = tien(remaining);
    remEl.className = 'kpi__value ' + (remaining < 0 ? 'neg' : 'kpi__value--pos');
```

Đã xóa hoàn toàn khối cập nhật `#kpi-budget-badge` và `#kpi-budget-source`, đồng thời bỏ `var budget`/`var remaining = budget - tongChiTieu()` cũ. Version JS: `?v=202612221140`.

`templates/quanlychitieu.html` — bỏ hẳn dòng meta của thẻ `TIỀN MẶT CÒN LẠI`:

```html
          <div class="kpi__value" id="kpi-budget-remaining">0 ₫</div>
```

## 3. Thay đổi chi tiết

| Thẻ | Trước | Sau |
|---|---|---|
| TIỀN MẶT CÒN LẠI | `ngan_sach_chi_tieu - tong_chi_tieu` = 783.700 ₫; meta `Trong ngân sách · Nguồn tiền · Chi tiêu: 1.000.000 ₫` | `TIỀN MẶT ĐÃ NẠP − CHI TIÊU TIỀN MẶT` = 1.000.000 ₫; **không có dòng meta** |
| TỔNG CHI TIÊU | meta `1 khoản chi · 3 nguồn` | meta `1 khoản chi` (chỉ số khoản chi, như 3 thẻ chi tiêu khác) |

Các chỉ báo khác không đổi: thanh `Đã dùng ngân sách` ở thanh trái vẫn theo ngân sách Nguồn tiền; `Số dư quỹ` vẫn `totalTopup - totalSpent - totalInvestTransfer`.

## 4. Kiểm chứng

- `node --check static/expense.js`: không lỗi cú pháp.
- Trình duyệt headless (1280px, đã đăng nhập), 0 lỗi console, 0 request thất bại. Kết quả render:

| Thẻ | Giá trị | Meta |
|---|---|---|
| TIỀN MẶT ĐÃ NẠP | 1.000.000 ₫ | Số dư quỹ: 783.700 ₫ |
| CHI TIÊU TIỀN MẶT | 0 ₫ | Chưa có khoản chi |
| TIỀN MẶT CÒN LẠI | **1.000.000 ₫** | *(trống)* |
| CHI TIÊU TK NGÂN HÀNG | 216.300 ₫ | 1 khoản chi |
| CHI TIÊU THẺ TÍN DỤNG | 0 ₫ | Chưa có khoản chi |
| TỔNG CHI TIÊU (TM + TKNH + TD) | 216.300 ₫ | **1 khoản chi** |

- 6 thẻ vẫn xếp một hàng (`top = 98`), thứ tự và màu nền giữ nguyên.
- Ảnh chụp: `docs/lich_su/anh/2026-12-22_07_cong-thuc-tien-mat-con-lai.png`.

## 5. Ghi chú / việc còn lại

- Về câu hỏi `1 khoản chi · 3 nguồn`: cụm `3 nguồn` trước đây chỉ 3 danh mục nguồn được cộng (TM + TKNH + TD), **không phải số nguồn thực tế có phát sinh chi** — dễ gây hiểu nhầm (tháng này chỉ có 1 khoản từ TKNH). Đã bỏ cụm này; ghi chú giờ chỉ là số khoản chi.
- `docs/3.quanlychitieu.md` đã cập nhật công thức và ghi chú mới.
