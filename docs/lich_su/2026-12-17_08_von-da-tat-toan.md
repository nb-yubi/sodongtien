# Đổi thẻ "Tổng vốn đã gửi" thành "Tổng vốn đã tất toán" (vốn gốc của sổ đã tất toán)

- **Thời gian:** 2026-12-17 14:55
- **Loại:** Điều chỉnh UI / Dữ liệu
- **Tệp liên quan:** `templates/sodautu.html`, `static/ledger.js`
- **Trạng thái:** Hoàn tất

## Yêu cầu (nguyên văn)

> tổng vốn đã gửi, bạn phải tính toán là số tiền gửi tôi đã tất toán rồi

Xác nhận qua hỏi đáp: đổi nhãn theo phương án **`TỔNG VỐN ĐÃ TẤT TOÁN`** (khuyến nghị),
trùng cặp với `LÃI ĐÃ TẤT TOÁN` bên cạnh.

Nghĩa mới:
- `Tổng vốn đang gửi` = vốn gốc còn nằm ở các sổ **chưa tất toán** (giữ nguyên).
- `Tổng vốn đã tất toán` = vốn gốc của các sổ **đã tất toán** (có `Rút gốc` hoặc đã quá
  kỳ hạn không tái tục) — trước đó thẻ này là luỹ kế mọi lệnh `Gửi mới`.

## 1. Nội dung hiện tại (trước khi sửa)

`templates/sodautu.html` — thẻ số 2:

```html
        <article class="kpi">
          <div class="kpi__head">
            <div class="kpi__label">Tổng vốn đã gửi</div>
            <span class="kpi__icon" aria-hidden="true"><svg class="icon" viewBox="0 0 24 24"><use href="#i-wallet"></use></svg></span>
          </div>
          <div class="kpi__value" id="kpi-von-da-gui">0 ₫</div>
          <div class="kpi__meta">Luỹ kế mọi lệnh Gửi mới</div>
        </article>
```

`static/ledger.js` — tích luỹ `vonDaGui` từ mọi lệnh `Gửi mới`:

```javascript
  function thongKeTietKiem() {
    var vonDangGui = 0, vonDaGui = 0, laiChua = 0, laiDa = 0;
    var nhom = {}, thuTu = 0;

    state.records.forEach(function (r) {
      if (r.category !== 'Tiết kiệm') return;
      var khoa = String(r.asset || r.institution_name || '(sổ chưa đặt tên)');
      var o = nhom[khoa];
      if (!o) { o = nhom[khoa] = { von: 0, lai: 0, suKien: [] }; }

      if (r.action === 'Gửi mới') {
        o.von += so(r.total_amount);
        vonDaGui += so(r.total_amount);
        o.suKien.push({ ngay: ngayISO(r.tx_date), ky: so(r.term_months) || 12, thuTu: thuTu++, rutGoc: false });
      } else if (r.action === 'Rút gốc') {
        o.suKien.push({ ngay: ngayISO(r.tx_date), thuTu: thuTu++, rutGoc: true });
      }
      o.lai += so(r.actual_interest);
    });
    ...
      if (dangGui) { vonDangGui += o.von; laiChua += o.lai; }
      else { laiDa += o.lai; }

    return {
      vonDangGui: vonDangGui,
      vonDaGui: vonDaGui,
      laiChua: laiChua,
      laiDa: laiDa,
      tongLai: laiChua + laiDa
    };
  }
```

```javascript
  function renderKPI() {
    var tk = thongKeTietKiem();
    datThe('kpi-von-dang-gui', tien(tk.vonDangGui));
    datThe('kpi-von-da-gui', tien(tk.vonDaGui));
    ...
  }
```

## 2. Nội dung sau khi sửa

`templates/sodautu.html` — đổi nhãn, meta và `id`:

```html
        <article class="kpi">
          <div class="kpi__head">
            <div class="kpi__label">Tổng vốn đã tất toán</div>
            <span class="kpi__icon" aria-hidden="true"><svg class="icon" viewBox="0 0 24 24"><use href="#i-wallet"></use></svg></span>
          </div>
          <div class="kpi__value" id="kpi-von-da-tat-toan">0 ₫</div>
          <div class="kpi__meta">Vốn gốc của các sổ đã tất toán</div>
        </article>
```

`static/ledger.js` — mô phỏng luỹ kế vốn theo từng lệnh trong mỗi sổ
(`Gửi mới` cộng vào, `Rút gốc` chuyển hết sang "đã tất toán", hết kỳ hạn cũng chuyển):

```javascript
  function thongKeTietKiem() {
    var vonDangGui = 0, vonDaTatToan = 0, laiChua = 0, laiDa = 0;
    var nhom = {}, thuTu = 0;

    state.records.forEach(function (r) {
      if (r.category !== 'Tiết kiệm') return;
      var khoa = String(r.asset || r.institution_name || '(sổ chưa đặt tên)');
      var o = nhom[khoa];
      if (!o) { o = nhom[khoa] = { lai: 0, suKien: [] }; }

      if (r.action === 'Gửi mới') {
        o.suKien.push({ ngay: ngayISO(r.tx_date), ky: so(r.term_months) || 12, thuTu: thuTu++, rutGoc: false, tien: so(r.total_amount) });
      } else if (r.action === 'Rút gốc') {
        o.suKien.push({ ngay: ngayISO(r.tx_date), thuTu: thuTu++, rutGoc: true, tien: so(r.total_amount) });
      }
      o.lai += so(r.actual_interest);
    });

    var homNay = homNayISO();
    Object.keys(nhom).forEach(function (khoa) {
      var o = nhom[khoa];
      var suKien = o.suKien.slice().sort(function (a, b) {
        return String(a.ngay || '').localeCompare(String(b.ngay || '')) || a.thuTu - b.thuTu;
      });

      // Luỹ kế vốn theo từng lệnh: Gửi mới cộng vào, Rút gốc chuyển hết sang "đã tất toán".
      var vonHienTai = 0;
      suKien.forEach(function (sk) {
        if (sk.rutGoc) { vonDaTatToan += vonHienTai; vonHienTai = 0; }
        else vonHienTai += sk.tien;
      });

      var cuoi = suKien[suKien.length - 1];
      var dangGui;
      if (!cuoi) dangGui = true;                       // chưa có lệnh gửi/rút -> chưa tất toán
      else if (cuoi.rutGoc) dangGui = false;           // đã rút gốc -> tất toán
      else {
        var dao = ngayCongThang(cuoi.ngay, cuoi.ky);
        dangGui = !dao || dao > homNay;                // chưa đáo hạn (hoặc không rõ ngày) -> đang gửi
      }

      if (dangGui) vonDangGui += vonHienTai;
      else { vonDaTatToan += vonHienTai; vonHienTai = 0; }

      if (dangGui) laiChua += o.lai;
      else laiDa += o.lai;
    });

    return {
      vonDangGui: vonDangGui,
      vonDaTatToan: vonDaTatToan,
      laiChua: laiChua,
      laiDa: laiDa,
      tongLai: laiChua + laiDa
    };
  }
```

```javascript
  function renderKPI() {
    var tk = thongKeTietKiem();
    datThe('kpi-von-dang-gui', tien(tk.vonDangGui));
    datThe('kpi-von-da-tat-toan', tien(tk.vonDaTatToan));
    datThe('kpi-lai-chua-tat-toan', tien(tk.laiChua));
    datThe('kpi-lai-da-tat-toan', tien(tk.laiDa));
    datThe('kpi-tong-lai-thuc-lanh', tien(tk.tongLai));
  }
```

Khác với trước: vốn của một sổ **đã tất toán rồi mà gửi tiếp** (có `Gửi mới` mới sau
`Rút gốc`) chỉ tính chu kỳ đang mở; chu kỳ đã rút được ghi vào "đã tất toán" đúng lúc rút.

## 3. Thay đổi chi tiết

| Hạng mục | Trước | Sau |
|---|---|---|
| Nhãn thẻ số 2 | `Tổng vốn đã gửi` | `Tổng vốn đã tất toán` |
| Meta thẻ số 2 | `Luỹ kế mọi lệnh Gửi mới` | `Vốn gốc của các sổ đã tất toán` |
| `id` thẻ số 2 | `kpi-von-da-gui` | `kpi-von-da-tat-toan` |
| Cách tính | Σ mọi lệnh `Gửi mới` (kể cả sổ đang gửi) | Vốn gốc của sổ đã tất toán (`Rút gốc` hoặc quá kỳ hạn) |
| Mô phỏng vốn | Cộng dồn `o.von` tĩnh theo nhóm | Chạy theo thứ tự lệnh: `Gửi mới` +, `Rút gốc` chuyển sang đã tất toán |
| 3 thẻ còn lại | — | Không đổi |

## 4. Kiểm chứng

- `node --check static/ledger.js` → syntax OK.
- **Restart server** (template đổi nhãn) → cổng 5000 OK.
- Kiểm thử trình duyệt thật, **tạm thêm dữ liệu QA (tên `QA-TEST`) rồi xóa sạch**
  (đã hỏi và được đồng ý):

  | Giai đoạn | Dòng dữ liệu | Đang gửi | Đã tất toán | Lãi chưa TT | Lãi đã TT | Tổng lãi |
  |---|---|---|---|---|---|---|
  | Trước | 8 dòng thật (NCB001 50M, hạn 2027/01/23) | 50.000.000 | **0** | 123 | 0 | 123 |
  | Thêm QATK-A 10M hạn 6T (chưa đáo) + QATK-B 20M hạn 1T (đã quá hạn 2026/02/01) | 11 dòng | **65.000.000** | **20.000.000** | 123 | 0 | 123 |
  | Xóa 3 dòng QA | 8 dòng | 50.000.000 | 0 | 123 | 0 | 123 |
  | Thêm QATK-C 5M (2026/12/01, 12T) + `Rút gốc` 5M (2026/12/10) | 10 dòng | **50.000.000** (không cộng 5M đã rút) | **5.000.000** | 123 | 0 | 123 |
  | Xóa 2 dòng QA | 8 dòng | 50.000.000 | 0 | 123 | 0 | 123 |

- Sau khi dọn: dữ liệu trở lại **đúng 8 dòng, không còn dòng QA nào**; console lỗi 0,
  request lỗi 0 (lỗi 400 trong lần chạy đầu là do `category` gõ sai `Ti tiết kiệm`,
  đã gõ lại đúng và chạy lại sạch).
- Ảnh: [anh/2026-12-17_08_von-da-tat-toan.png](anh/2026-12-17_08_von-da-tat-toan.png)
  (đang chạy thử: 65.000.000 / 20.000.000).

## 5. Ghi chú / việc còn lại

- **Ctrl+F5** để nạp `ledger.js` mới (server `debug=False` bị cache); template đã
  nạp lại nhờ restart.
- Số liệu 5 thẻ tính trên **toàn bộ** giao dịch kênh Tiết kiệm, không theo bộ lọc ngày
  hay ô tìm kiếm phía dưới (khác 3 tổng ở chân bảng).
- `Rút gốc` đang hiểu là rút **hết gốc** của sổ (chuyển toàn bộ vốn còn lại sang đã tất
  toán); nếu sau này có rút gốc một phần thì cần làm rõ cách tính.
