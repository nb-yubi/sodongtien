# Gắn lịch vạn niên cho cột Ngày đáo hạn (kênh Tiết kiệm)

- **Thời gian:** 2026-12-17 19:03
- **Loại:** Điều chỉnh UI
- **Tệp liên quan:** `static/ledger.js`, `sodautu.py`, `db/them_cot_due_date.sql`
- **Trạng thái:** Hoàn tất

## Yêu cầu (nguyên văn)

> cột ngày đáo hạn cho tôi cái lịch vạn niên

Xác nhận qua hỏi đáp: **Chọn tay & lưu vào DB** — vẫn tự điền sẵn theo Ngày gửi + Kỳ hạn
nếu chưa chọn tay, nhưng nếu bạn chọn ngày khác thì lưu lại đúng ngày đó (thêm cột
`due_date` trong Supabase).

## 1. Nội dung hiện tại (trước khi sửa)

`static/ledger.js` — `ngayDaoHan()` chỉ tự tính từ Ngày gửi + Kỳ hạn:

```javascript
  /* Ngày đáo hạn của sổ Tiết kiệm: Ngày gửi + Kỳ hạn (tháng), chỉ ở lệnh Gửi mới. */
  function ngayDaoHan(r) {
    if (!r || r.action !== 'Gửi mới') return '';
    var ngay = ngayISO(r.tx_date);
    var ky = so(r.term_months);
    if (!ngay || ky <= 0) return '';
    return ngayHien(ngayCongThang(ngay, ky));
  }
```

`static/ledger.js` — trường `Ngày đáo hạn` chỉ đọc, không có lịch:

```javascript
    html += truong('Ngày đáo hạn', 'due_date', {
      nhom: 'tk', giaTri: ngayDaoHan(r), readonly: true, goiY: 'Tự tính', mono: true
    });
```

`static/ledger.js` — `khoiTaoLich()` chỉ gắn flatpickr cho `tx_date`:

```javascript
  function khoiTaoLich(scope) {
    if (typeof flatpickr !== 'function') return;
    $$('input[data-f="tx_date"]', scope).forEach(function (inp) {
      flatpickr(inp, { dateFormat: 'Y/m/d', allowInput: true, disableMobile: true });
    });
  }
```

`static/ledger.js` — `docForm()` chưa có `due_date`:

```javascript
    d.tx_date = ngayISO(d.tx_date) || homNayISO();
```

`sodautu.py` — chưa có cột `due_date` (không dò, không lưu, không trả trong `meta`);
DB chưa có cột `due_date`.

## 2. Nội dung sau khi sửa

`db/them_cot_due_date.sql` (tệp mới):

```sql
-- Cột ngày đáo hạn sổ tiết kiệm (người dùng có thể chọn tay bằng lịch).
-- Chạy một lần trong Supabase -> SQL Editor, sau đó khởi động lại ứng dụng.

alter table public.investment_transactions
    add column if not exists due_date date;

comment on column public.investment_transactions.due_date is
    'Ngày đáo hạn sổ tiết kiệm (chọn tay; để trống thì UI tự tính từ tx_date + term_months)';

notify pgrst, 'reload schema';
```

`static/ledger.js` — `ngayDaoHan()` ưu tiên ngày đã lưu, trống thì tự tính:

```javascript
  /* Ngày đáo hạn của sổ Tiết kiệm: ưu tiên ngày đã chọn tay (cột due_date),
     nếu chưa có thì tự tính Ngày gửi + Kỳ hạn (tháng) ở lệnh Gửi mới. */
  function ngayDaoHan(r) {
    if (!r) return '';
    var daLuu = ngayISO(r.due_date);
    if (daLuu) return ngayHien(daLuu);
    if (r.action !== 'Gửi mới') return '';
    var ngay = ngayISO(r.tx_date);
    var ky = so(r.term_months);
    if (!ngay || ky <= 0) return '';
    return ngayHien(ngayCongThang(ngay, ky));
  }
```

`static/ledger.js` — `truong()` thêm thuộc tính đánh dấu ngày đã chọn tay:

```javascript
      input = '<input data-f="' + f + '" type="' + (o.kieu || 'text') + '"' +
        (o.buoc ? ' step="' + o.buoc + '"' : '') +
        (o.readonly ? ' readonly' : '') +
        (o.tuSua ? ' data-tu-sua="1"' : '') +
```

`static/ledger.js` — trường `Ngày đáo hạn` bỏ chỉ đọc, có gợi ý chọn ngày:

```javascript
    html += truong('Ngày đáo hạn', 'due_date', {
      nhom: 'tk', giaTri: ngayDaoHan(r), goiY: 'Chọn ngày', mono: true,
      tuSua: !!ngayISO(r.due_date),
      goiYDuoi: (state.meta && state.meta.co_due_date === false)
        ? 'Cần chạy db/them_cot_due_date.sql để lưu ngày đáo hạn' : ''
    });
```

`static/ledger.js` — `capNhatNgayDaoHan()` không ghi đè ngày người dùng đã chọn tay:

```javascript
  /* Cập nhật Ngày đáo hạn theo Ngày giao dịch + Kỳ hạn đang nhập trong biểu mẫu.
     Bỏ qua nếu người dùng đã tự chọn ngày (data-tu-sua). */
  function capNhatNgayDaoHan(scope) {
    var o = scope.querySelector('[data-f="due_date"]');
    if (!o || o.dataset.tuSua === '1') return;
    var action = scope.querySelector('[data-f="action"]');
    var ngay = scope.querySelector('[data-f="tx_date"]');
    var ky = scope.querySelector('[data-f="term_months"]');
    var iso = ngayISO(ngay ? ngay.value : '');
    var soKy = so(ky ? ky.value : 0);
    var laGuiMoi = !action || action.value === 'Gửi mới';
    var moi = laGuiMoi && iso && soKy > 0 ? ngayCongThang(iso, soKy) : '';
    if (o._flatpickr) o._flatpickr.setDate(moi ? ngayHien(moi) : null, false);
    else o.value = moi ? ngayHien(moi) : '';
  }
```

`static/ledger.js` — `khoiTaoLich()` gắn lịch vạn niên (flatpickr) cho `due_date`:

```javascript
  function khoiTaoLich(scope) {
    if (typeof flatpickr !== 'function') return;
    $$('input[data-f="tx_date"]', scope).forEach(function (inp) {
      flatpickr(inp, { dateFormat: 'Y/m/d', allowInput: true, disableMobile: true });
    });
    $$('input[data-f="due_date"]', scope).forEach(function (inp) {
      flatpickr(inp, {
        dateFormat: 'Y/m/d', allowInput: true, disableMobile: true,
        onChange: function () {
          if (inp.value.trim()) inp.dataset.tuSua = '1';
        }
      });
    });
  }
```

`static/ledger.js` — `ganSuKienForm()` xử lý chọn/xóa tay ở `due_date`:

```javascript
      } else if (el.dataset.f === 'tx_date' || el.dataset.f === 'term_months') {
        capNhatNgayDaoHan(scope);
      } else if (el.dataset.f === 'due_date') {
        if (!el.value.trim()) {
          delete el.dataset.tuSua;
          capNhatNgayDaoHan(scope);
        } else if (ngayISO(el.value)) {
          el.dataset.tuSua = '1';
        }
      } else if (el.dataset.f === 'use_cash') {
        // không cần tính lại
      }
    });
```

`static/ledger.js` — `docForm()` gửi `due_date` dạng `YYYY-MM-DD` (hoặc `null`):

```javascript
    d.tx_date = ngayISO(d.tx_date) || homNayISO();
    if ('due_date' in d) d.due_date = ngayISO(d.due_date) || null;
```

`sodautu.py` — dò cột tuỳ chọn `due_date` và trả trong `meta`:

```python
_co_due_date: bool | None = None

def co_due_date() -> bool:
    """Cột due_date có tồn tại không (xem db/them_cot_due_date.sql)."""
    global _co_due_date
    if _co_due_date is None:
        try:
            supabase.table(BANG).select("due_date").limit(1).execute()
            _co_due_date = True
        except Exception:
            _co_due_date = False
    return _co_due_date
```

```python
                    "co_use_cash": co_use_cash(),
                    "co_actual_interest": co_actual_interest(),
                    "co_due_date": co_due_date(),
```

`sodautu.py` — `chuan_bi_ghi()` lưu `due_date` cho giao dịch Tiết kiệm, kiểm tra định dạng
và báo nếu chưa chạy SQL:

```python
    if co_due_date():
        row["due_date"] = None
```

```python
        raw_due = d.get("due_date")
        if raw_due not in (None, ""):
            if not co_due_date():
                raise ValueError("Cần chạy db/them_cot_due_date.sql để lưu ngày đáo hạn.")
            try:
                row["due_date"] = dt.date.fromisoformat(
                    str(raw_due).strip().replace("/", "-")
                ).isoformat()
            except ValueError as e:
                raise ValueError("Ngày đáo hạn không đúng định dạng YYYY-MM-DD.") from e
        elif co_due_date():
            row["due_date"] = None
```

## 3. Thay đổi chi tiết

| Hạng mục | Trước | Sau |
|---|---|---|
| Ô `Ngày đáo hạn` | Chỉ đọc, không mở lịch | Mở lịch vạn niên (flatpickr) khi bấm vào, chọn ngày được |
| Lịch vạn niên | Chỉ `Ngày giao dịch` có | Cả `Ngày giao dịch` và `Ngày đáo hạn` |
| Giá trị mặc định | Tự tính Ngày gửi + Kỳ hạn | Vẫn tự tính nếu chưa có trong DB; tự điền sẵn theo Ngày giao dịch + Kỳ hạn khi đổi các ô đó (nếu chưa chọn tay) |
| Chọn tay | Không được | Chọn qua lịch (hoặc gõ tay) sẽ giữ ngày đó, không bị ghi đè khi đổi Ngày giao dịch/Kỳ hạn |
| Xóa trống ô | — | Bấm xóa trống rồi rời ô → quay lại tự tính theo Ngày giao dịch + Kỳ hạn |
| Lưu DB | Không lưu (chỉ tính trên form) | Lưu vào cột `due_date` (`date`) của bảng `investment_transactions` |
| Mở lại form Sửa | Luôn tính lại từ công thức | Hiển thị đúng ngày đã lưu |
| Chi tiết | Bị `disabled` | Vẫn bị `disabled`, không gắn lịch |
| Các kênh khác | Không đổi | Không đổi (trường chỉ hiện ở nhóm `tk`) |
| Trước khi chạy SQL | — | Các thao tác lưu Tiết kiệm có `due_date` báo lỗi rõ: `Cần chạy db/them_cot_due_date.sql để lưu ngày đáo hạn.` |

## 4. Kiểm chứng

- `node --check static/ledger.js` → syntax OK; `py_compile sodautu.py` → OK.
- Kiểm tra logic `chuan_bi_ghi` (Python, giả lập `co_due_date()`):
  `2027-02-01` → lưu `2027-02-01`; `2027/03/15` → `2027-03-15`; rỗng → `None`;
  kênh khác → `None`; `2027-13-40` → báo lỗi định dạng; thiếu cột → báo lỗi câu SQL.
- Kiểm tra Flask test client (server chưa chạy SQL, `co_due_date = False`):
  `GET /sodautu/api/data` → `ok = True`, `meta.co_due_date = False`;
  `POST /sodautu/api/records` có `due_date` → HTTP 400 với thông báo câu SQL.
- Kiểm thử trình duyệt thật (headless, cookie phiên QA tạm), trang `/sodautu/` → **Tiết kiệm**, sổ `LD2620363737`:

  | Kiểm tra | Kết quả |
  |---|---|
  | Form Sửa: ô `Ngày đáo hạn` | Không còn `readonly`, có flatpickr, giá trị tự tính `2027/01/23` |
  | Bấm vào ô `Ngày đáo hạn` | Lịch vạn niên mở tại tháng 01/2027 (đúng tháng của ngày hiện tại trong ô) |
  | Bấm chọn ngày 25 | Giá trị đổi thành `2027/01/25`, đánh dấu đã chọn tay |
  | Sau đó đổi Kỳ hạn 6 → 12 | Ngày giữ nguyên `2027/01/25` (không bị ghi đè) |
  | Xóa trống ô `Ngày đáo hạn` | Quay lại tự tính `2027/01/23` (Ngày gửi + Kỳ hạn) |
  | Chi tiết | Ô bị `disabled`, không gắn lịch, giá trị đúng |
  | Form Thêm mới: nhập Kỳ hạn 6 | Tự tính `2027/06/17` (hôm nay + 6 tháng) |
  | Form Thêm mới: mở lịch chọn ngày 20 | Giá trị `2027/06/20` |
  | Console lỗi / Request lỗi | 0 / 0 |

- Ảnh: [anh/2026-12-17_12_lich-van-nien-ngay-dao-han.png](anh/2026-12-17_12_lich-van-nien-ngay-dao-han.png)

## 5. Ghi chú / việc còn lại

- **Cần làm trước khi dùng tính năng lưu ngày đáo hạn:**
  1. Chạy tệp `db/them_cot_due_date.sql` trong **Supabase → SQL Editor** (thêm cột `due_date date`).
  2. Khởi động lại ứng dụng để `sodautu.py` nhận cột mới (`run_web.bat`), sau đó **Ctrl+F5** để nạp
     `ledger.js` mới.
- Nếu chưa chạy SQL, giao diện vẫn mở lịch bình thường nhưng khi lưu giao dịch Tiết kiệm sẽ
  hiện thông báo cần chạy `db/them_cot_due_date.sql` (kèm gợi ý dưới ô `Ngày đáo hạn`).
- Bản ghi Tiết kiệm cũ đang để trống `due_date`: mở Sửa sẽ thấy ngày tự tính; bấm Lưu sẽ lưu
  ngày đó vào DB. Nếu muốn đổi ngày, chọn lại bằng lịch.
- Lịch vạn niên dùng cùng thư viện flatpickr và định dạng `YYYY/MM/DD`, giao diện tháng tiếng
  Anh giống ô `Ngày giao dịch` hiện có (không thêm tệp ngôn ngữ mới).
