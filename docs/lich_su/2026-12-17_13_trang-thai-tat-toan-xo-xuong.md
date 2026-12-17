# Đổi cột Trạng thái tất toán thành danh sách xổ xuống và lưu DB (kênh Tiết kiệm)

- **Thời gian:** 2026-12-17 19:09
- **Loại:** Điều chỉnh UI
- **Tệp liên quan:** `static/ledger.js`, `sodautu.py`, `db/them_cot_settlement_status.sql`
- **Trạng thái:** Hoàn tất

## Yêu cầu (nguyên văn)

> còn cột trạng thái thì sao ?

Xác nhận qua hỏi đáp: **Cho chọn tay & lưu DB** — đổi Trạng thái thành danh sách xổ
xuống `Chưa tất toán` / `Đã tất toán` để chọn tay và lưu lại (thêm cột `settlement_status`
trong Supabase). Nếu chưa chọn tay thì mặc định vẫn tự tính theo quy tắc hiện tại (có
`Rút gốc` hoặc đã qua Ngày đáo hạn). Chỉ áp dụng cho kênh Tiết kiệm.

## 1. Nội dung hiện tại (trước khi sửa)

`static/ledger.js` — `trangThaiTatToan()` chỉ tự tính, chưa đọc giá trị đã lưu:

```javascript
  /* Trạng thái tất toán của sổ Tiết kiệm, cùng quy tắc với 5 thẻ KPI:
     có giao dịch Rút gốc, hoặc đã qua ngày đáo hạn của lần Gửi mới gần nhất. */
  function trangThaiTatToan(r) {
    if (!r || r.category !== 'Tiết kiệm') return '';
    var khoa = String(r.asset || r.institution_name || '(sổ chưa đặt tên)');
```

`static/ledger.js` — trường `Trạng thái` là ô nhập chỉ đọc:

```javascript
    html += truong('Trạng thái', 'settlement_status', {
      nhom: 'tk', giaTri: trangThaiTatToan(r), readonly: true
    });
```

`static/ledger.js` — `truong()` nhánh `select` chưa có đánh dấu chọn tay:

```javascript
    if (o.kieu === 'select') {
      input = '<select data-f="' + f + '">' + (o.luaChon || []).map(function (x) {
        return '<option value="' + esc(x.v) + '"' + (x.v === o.giaTri ? ' selected' : '') + '>' + esc(x.t) + '</option>';
      }).join('') + '</select>';
```

`static/ledger.js` — `docForm()` chưa gửi `settlement_status`; `sodautu.py` chưa có cột
`settlement_status` (DB chưa có cột).

## 2. Nội dung sau khi sửa

`db/them_cot_settlement_status.sql` (tệp mới):

```sql
-- Cột trạng thái tất toán sổ tiết kiệm (người dùng có thể chọn tay).
-- Chạy một lần trong Supabase -> SQL Editor, sau đó khởi động lại ứng dụng.

alter table public.investment_transactions
    add column if not exists settlement_status text
    check (settlement_status is null or settlement_status in ('Chưa tất toán', 'Đã tất toán'));

comment on column public.investment_transactions.settlement_status is
    'Trạng thái tất toán do người dùng chọn tay (NULL = tự tính theo giao dịch)';

notify pgrst, 'reload schema';
```

`static/ledger.js` — thêm danh sách lựa chọn và hàm chuẩn hóa:

```javascript
  /* Danh sách chọn cho cột "Trạng thái" tất toán (kênh Tiết kiệm). */
  var TRANG_THAI_TAT_TOAN = ['Chưa tất toán', 'Đã tất toán'];
  function chuanHoaTrangThai(v) {
    var s = String(v === null || v === undefined ? '' : v).trim();
    return TRANG_THAI_TAT_TOAN.indexOf(s) >= 0 ? s : '';
  }
```

`static/ledger.js` — `trangThaiTatToan()` ưu tiên giá trị đã chọn tay:

```javascript
  /* Trạng thái tất toán của sổ Tiết kiệm: ưu tiên giá trị người dùng chọn tay
     (cột settlement_status); nếu trống thì tự tính cùng quy tắc với 5 thẻ KPI:
     có giao dịch Rút gốc, hoặc đã qua ngày đáo hạn của lần Gửi mới gần nhất. */
  function trangThaiTatToan(r) {
    if (!r || r.category !== 'Tiết kiệm') return '';
    var daLuu = chuanHoaTrangThai(r.settlement_status);
    if (daLuu) return daLuu;
    var khoa = String(r.asset || r.institution_name || '(sổ chưa đặt tên)');
```

`static/ledger.js` — `truong()` nhánh `select` thêm cờ chọn tay:

```javascript
    if (o.kieu === 'select') {
      input = '<select data-f="' + f + '"' + (o.tuSua ? ' data-tu-sua="1"' : '') + '>' + (o.luaChon || []).map(function (x) {
        return '<option value="' + esc(x.v) + '"' + (x.v === o.giaTri ? ' selected' : '') + '>' + esc(x.t) + '</option>';
      }).join('') + '</select>';
```

`static/ledger.js` — trường `Trạng thái` thành `<select>`:

```javascript
    html += truong('Trạng thái', 'settlement_status', {
      nhom: 'tk', kieu: 'select',
      luaChon: TRANG_THAI_TAT_TOAN.map(function (x) { return { v: x, t: x }; }),
      giaTri: trangThaiTatToan(r),
      tuSua: !!chuanHoaTrangThai(r.settlement_status),
      goiYDuoi: (state.meta && state.meta.co_settlement_status === false)
        ? 'Cần chạy db/them_cot_settlement_status.sql để lưu trạng thái tất toán' : ''
    });
```

`static/ledger.js` — `ganSuKienForm()` đánh dấu khi người dùng tự đổi trạng thái:

```javascript
      } else if (el.dataset.f === 'settlement_status') {
        el.dataset.tuSua = '1';
      } else if (el.dataset.f === 'use_cash') {
```

`static/ledger.js` — `docForm()` chỉ gửi giá trị trạng thái khi đã chọn tay, chưa chọn thì
gửi `null` để giữ chế độ tự tính:

```javascript
    if ('settlement_status' in d) {
      var oTrangThai = scope.querySelector('[data-f="settlement_status"]');
      d.settlement_status = (oTrangThai && oTrangThai.dataset.tuSua === '1') ? d.settlement_status : null;
    }
```

`sodautu.py` — dò cột `settlement_status`, trả trong `meta` và lưu khi giao dịch Tiết kiệm:

```python
_co_settlement_status: bool | None = None

def co_settlement_status() -> bool:
    """Cột settlement_status có tồn tại không (xem db/them_cot_settlement_status.sql)."""
    global _co_settlement_status
    if _co_settlement_status is None:
        try:
            supabase.table(BANG).select("settlement_status").limit(1).execute()
            _co_settlement_status = True
        except Exception:
            _co_settlement_status = False
    return _co_settlement_status
```

```python
    if co_settlement_status():
        row["settlement_status"] = None
```

```python
        raw_tt = d.get("settlement_status")
        if raw_tt not in (None, ""):
            if not co_settlement_status():
                raise ValueError("Cần chạy db/them_cot_settlement_status.sql để lưu trạng thái tất toán.")
            tt = str(raw_tt).strip()
            if tt not in ("Chưa tất toán", "Đã tất toán"):
                raise ValueError("Trạng thái tất toán chỉ nhận 'Chưa tất toán' hoặc 'Đã tất toán'.")
            row["settlement_status"] = tt
        elif co_settlement_status():
            row["settlement_status"] = None
```

```python
                    "co_due_date": co_due_date(),
                    "co_settlement_status": co_settlement_status(),
```

## 3. Thay đổi chi tiết

| Hạng mục | Trước | Sau |
|---|---|---|
| Ô `Trạng thái` | Ô nhập chỉ đọc | Danh sách xổ xuống 2 lựa chọn: `Chưa tất toán`, `Đã tất toán` |
| Mặc định | Luôn tự tính | Chưa chọn tay: vẫn tự tính theo quy tắc cũ (có `Rút gốc` hoặc đã qua Ngày đáo hạn) |
| Chọn tay | Không được | Chọn giá trị khác → đánh dấu chọn tay, lưu vào cột `settlement_status` |
| Lưu DB | Không lưu | `NULL` nếu chưa chọn tay (tiếp tục tự tính); lưu đúng giá trị đã chọn nếu chọn tay |
| Mở lại form Sửa / Chi tiết | Luôn tính lại theo dữ liệu | Hiển thị giá trị đã lưu (nếu có), ngược lại tính như cũ |
| Chi tiết | Bị `disabled` | `<select disabled>`, đúng giá trị |
| Các kênh khác | Không đổi | Không đổi |
| Trước khi chạy SQL | — | Lưu giao dịch có chọn tay trạng thái sẽ báo lỗi rõ cần chạy `db/them_cot_settlement_status.sql` |

## 4. Kiểm chứng

- `node --check static/ledger.js` → syntax OK; `py_compile sodautu.py` → OK.
- Kiểm tra logic `chuan_bi_ghi` (Python, giả lập `co_settlement_status()`):
  `Đã tất toán` / `Chưa tất toán` lưu đúng; rỗng/`None` → `None`; kênh khác → `None`;
  giá trị lạ `Xong` → báo lỗi; thiếu cột → báo lỗi câu SQL.
- Kiểm tra Flask test client (chưa chạy SQL cột `settlement_status`):
  `GET /sodautu/api/data` → `co_settlement_status = False`;
  `POST /sodautu/api/records` có `settlement_status = 'Đã tất toán'` → HTTP 400 với thông báo câu SQL.
- Kiểm thử trình duyệt thật (headless, cookie phiên QA tạm, chặn ghi DB thật bằng mock
  request để chỉ xem payload), trang `/sodautu/` → **Tiết kiệm**:

  | Kiểm tra | Kết quả |
  |---|---|
  | Form Sửa sổ `LD2620363737` | `SELECT`, 2 lựa chọn `Chưa tất toán` / `Đã tất toán`, đang hiển thị `Chưa tất toán` (tự tính), chưa đánh dấu chọn tay |
  | Đổi sang `Đã tất toán` | Giá trị đổi đúng, có đánh dấu chọn tay (`data-tu-sua="1"`) |
  | Chi tiết | `<select disabled>`, giá trị `Chưa tất toán`, đủ 2 lựa chọn |
  | Form Thêm mới không đổi trạng thái (mặc định `Chưa tất toán`) | Payload gửi `settlement_status: null` (tiếp tục tự tính) |
  | Form Thêm mới chọn tay `Đã tất toán` | Payload gửi `settlement_status: "Đã tất toán"` |
  | Console lỗi / Request lỗi | 0 / 0 |
  | Dữ liệu thật | Không ghi thêm dòng nào (vẫn 9 dòng, 2 sổ Tiết kiệm, chưa có `settlement_status`) |

- Ảnh: [anh/2026-12-17_13_trang-thai-tat-toan-xo-xuong.png](anh/2026-12-17_13_trang-thai-tat-toan-xo-xuong.png)

## 5. Ghi chú / việc còn lại

- **Cần chạy `db/them_cot_settlement_status.sql` trong Supabase → SQL Editor**, sau đó
  khởi động lại ứng dụng (`run_web.bat`) để `sodautu.py` nhận cột mới, rồi **Ctrl+F5**.
- Kiểm tra lúc làm: cột `due_date` của yêu cầu trước đã có trong DB (`co_due_date = True`),
  còn `settlement_status` chưa có (`False`).
- Trạng thái chọn tay chỉ đổi giá trị ở cột `Trạng thái` trên biểu mẫu; 5 thẻ KPI phía trên
  bảng vẫn tính theo quy tắc riêng từ dữ liệu giao dịch (chưa đổi theo giá trị chọn tay).
- Chưa có lựa chọn bỏ chọn tay để quay lại tự động; nếu cần, có thể thêm sau.
