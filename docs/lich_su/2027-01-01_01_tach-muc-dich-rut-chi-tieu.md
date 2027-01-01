# Tách mục đích rút `Chi tiêu` thành `Chi tiêu - Tiền Mặt` và `Chi Tiêu - Tài Khoản NH`

- **Thời gian:** 2027-01-01 09:26
- **Loại:** Điều chỉnh UI / Dữ liệu / Logic đồng bộ
- **Tệp liên quan:** `db/expense_reference_data.sql`, `cash.py`, `chitieu.py`, `static/expense.js`, `static/cashflow.js`, `templates/quanlydongtien.html`, `templates/quanlychitieu.html`, `tests/test_expense_reference_data.py`, `tests/test_rut_tien_co_phieu.py`, `specs/spec-menu-nguon-tien.md`, `specs/spec-menu-chi-tieu.md`, `docs/3.quanlychitieu.md`, `docs/quanhe__menu_table_file.md`
- **Trạng thái:** Hoàn tất

## Yêu cầu (nguyên văn)

> Trong menu Nguồn tiền, tách mục đích rút "Chi tiêu" thành 2 lựa chọn `Chi tiêu - Tiền Mặt` và `Chi Tiêu - Tài Khoản NH`, và đồng bộ cả hai loại chi tiêu này sang menu Chi tiêu.

## 1. Nội dung hiện tại (trước khi sửa)

Danh mục mục đích rút trong CSDL chỉ có một lựa chọn `Chi tiêu`:

```sql
-- db/expense_reference_data.sql
('withdraw_purpose', 'Chi tiêu', null, null, 5)
```

Backend Nguồn tiền luôn đồng bộ với nguồn `Ví tiền mặt`:

```python
# cash.py
def dong_bo_chi_tieu(du: dict) -> None:
    if du["action"] != "Rút tiền" or du["withdraw_purpose"] != "Chi tiêu":
        return
    now = dt.datetime.now().isoformat(timespec="seconds")
    supabase.table(BANG_CHI_TIEU).insert(
        phanquyen.gan_chu(
            {
                "id": str(uuid.uuid4()),
                "tx_date": du["tx_date"],
                "record_type": "income",
                "category": "Nạp tiền",
                "tx_group": "Nạp tiền",
                "title": "Rút tiền cho Chi tiêu",
                "payment_source": "Ví tiền mặt",
                "amount": du["amount"],
                "note": du["note"],
                "linked_cash_flow_id": du["id"],
                "updated_at": now,
            },
            BANG_CHI_TIEU,
        )
    ).execute()
```

```python
# chitieu.py
for r in res.data or []:
    purpose = r.get("cash_purpose") or ""
    if purpose != "Chi tiêu":
        continue
...
"title": "Rút tiền từ đầu tư · " + str(w.get("source") or ""),
"payment_source": "Ví tiền mặt",
```

```javascript
/* static/expense.js */
if (r.record_type === 'income') {
  thu += so(r.amount);
}
...
else if (r.record_type === 'income') topup += a;
```

```javascript
/* static/cashflow.js - danh sách mục đích lấy động từ expense_reference_data */
mucDich.innerHTML = '<option value="">Chọn mục đích</option>' + (state.meta.muc_dich_rut || []).map(function (n) {
  return '<option value="' + esc(n) + '">' + esc(n) + '</option>';
}).join('');
```

## 2. Nội dung sau khi sửa

```sql
-- db/expense_reference_data.sql
('withdraw_purpose', 'Chi tiêu - Tiền Mặt', null, null, 5),
('withdraw_purpose', 'Chi Tiêu - Tài Khoản NH', null, null, 6)

delete from public.expense_reference_data
where option_type = 'withdraw_purpose'
  and option_value not in (
      'Đầu Tư Cổ Phiếu',
      'Gửi Tiết Kiệm',
      'Chứng Chỉ Quỹ',
      'Tự Động Sinh Lời',
      'Chi tiêu - Tiền Mặt',
      'Chi Tiêu - Tài Khoản NH'
  );

update public.investment_transactions
   set cash_purpose = 'Chi tiêu - Tiền Mặt',
       cash_source = case
           when (cash_source or '') = 'Chi tiêu' then 'Chi tiêu - Tiền Mặt'
           else cash_source
       end
 where category = 'Tiền mặt'
   and action = 'Rút tiền'
   and cash_purpose = 'Chi tiêu';
update public.cash_flow_transactions
   set source_account = 'Chi tiêu - Tiền Mặt'
 where flow_type = 'withdraw'
   and source_account = 'Chi tiêu';
```

```python
# cash.py
MUC_DICH_CHI_TIEU_TIEN_MAT = "Chi tiêu - Tiền Mặt"
MUC_DICH_CHI_TIEU_TAI_KHOAN_NH = "Chi Tiêu - Tài Khoản NH"
MUC_DICH_CHI_TIEU_CU = "Chi tiêu"
MUC_DICH_CHI_TIEU = (
    MUC_DICH_CHI_TIEU_TIEN_MAT,
    MUC_DICH_CHI_TIEU_TAI_KHOAN_NH,
    MUC_DICH_CHI_TIEU_CU,
)
NGUON_VI_TIEN_MAT = "Ví tiền mặt"
NGUON_TAI_KHOAN_NGAN_HANG = "Tài khoản ngân hàng"

def la_muc_dich_chi_tieu(withdraw_purpose: str | None) -> bool:
    return (withdraw_purpose or "").strip() in MUC_DICH_CHI_TIEU

def nguon_chi_tieu(withdraw_purpose: str | None) -> str:
    if (withdraw_purpose or "").strip() == MUC_DICH_CHI_TIEU_TAI_KHOAN_NH:
        return NGUON_TAI_KHOAN_NGAN_HANG
    return NGUON_VI_TIEN_MAT

# dong_bo_chi_tieu()
"payment_source": nguon_chi_tieu(du["withdraw_purpose"]),
# chuan_bi_ghi()
sync = action == "Rút tiền" and la_muc_dich_chi_tieu(withdraw_purpose)
```

```python
# chitieu.py
MUC_DICH_CHI_TIEU_TIEN_MAT = "Chi tiêu - Tiền Mặt"
MUC_DICH_CHI_TIEU_TAI_KHOAN_NH = "Chi Tiêu - Tài Khoản NH"
MUC_DICH_CHI_TIEU_CU = "Chi tiêu"
# doc_rut_dau_tu(): nhận cả 2 mục đích mới và dữ liệu cũ
# _dong_bo_rut_dau_tu(): payment_source = _nguon_chi_tieu(w.get("purpose"))
# tinh_tien_mat_con_lai(): chỉ cộng income có nguồn "Ví tiền mặt"
if loai == "income" and nguon == NGUON_VI_TIEN_MAT:
    thu += _so(r.get("amount"))
```

```javascript
/* static/expense.js */
if (r.record_type === 'income' && r.payment_source === NGUON_VI_TIEN_MAT) {
  thu += so(r.amount);
}
...
if (r.record_type === 'income') {
  topupAll += a;
  if (r.payment_source === NGUON_VI_TIEN_MAT) topup += a;
}
...
var fund = topupAll - spent - transfer;
```

```javascript
/* static/cashflow.js - hiển thị dữ liệu cũ "Chi tiêu" như "Chi tiêu - Tiền Mặt" */
function mucDichRutHienThi(r) {
  var muc = (r && r.source) || '';
  if (r && r.action === 'Rút tiền' && muc === 'Chi tiêu') {
    return 'Chi tiêu - Tiền Mặt';
  }
  return muc;
}
```

Danh mục mục đích rút trên Supabase đã được cập nhật thành 6 lựa chọn: `Đầu Tư Cổ Phiếu`, `Gửi Tiết Kiệm`, `Chứng Chỉ Quỹ`, `Tự Động Sinh Lời`, `Chi tiêu - Tiền Mặt`, `Chi Tiêu - Tài Khoản NH`; 2 dòng rút cũ `Chi tiêu` được chuyển sang `Chi tiêu - Tiền Mặt` (giữ nguyên bản ghi Chi tiêu đồng bộ với nguồn `Ví tiền mặt`).

## 3. Thay đổi chi tiết

| Hạng mục | Trước | Sau |
|---|---|---|
| Mục đích rút cho Chi tiêu | `Chi tiêu` | `Chi tiêu - Tiền Mặt` và `Chi Tiêu - Tài Khoản NH` |
| Nguồn tiền đồng bộ sang Chi tiêu | Luôn `Ví tiền mặt` | `Ví tiền mặt` cho mục đích tiền mặt; `Tài khoản ngân hàng` cho mục đích tài khoản NH |
| Ngân sách Chi tiêu | Chỉ cộng khoản rút `Chi tiêu` | Cộng cả 2 mục đích mới (và tương thích `Chi tiêu` cũ) |
| `TIỀN MẶT ĐÃ NẠP` / `Tiền mặt còn lại` | Cộng mọi bản ghi income | Chỉ cộng income nguồn `Ví tiền mặt`; dòng `Số thu chi theo tháng` vẫn tính tổng mọi income |
| Sửa dòng cũ ở Nguồn tiền | — | Giá trị `Chi tiêu` cũ tự chọn `Chi tiêu - Tiền Mặt` khi mở sửa |
| Tương thích dữ liệu cũ | — | Backend vẫn đọc/sửa được `cash_purpose = "Chi tiêu"` và đồng bộ như tiền mặt |

## 4. Kiểm chứng

- Chạy `.\WPy64-3.13.12.0\python\python.exe -m unittest tests.test_expense_reference_data tests.test_rut_tien_co_phieu -v`: **36/36 test đạt**.
- Kiểm tra trực tiếp Supabase: `doc_cau_hinh_nguon_tien()["muc_dich_rut"]` trả đúng 6 mục đích mới; `doc_rut_dau_tu()` trả 2 khoản rút cũ đã đổi sang `Chi tiêu - Tiền Mặt`; tổng ngân sách chi tiêu = 2.000.000 ₫.

## 5. Ghi chú / việc còn lại

- Các bản ghi Chi tiêu đồng bộ cũ vẫn giữ nguồn `Ví tiền mặt`, đúng với việc `Chi tiêu` cũ được quy về `Chi tiêu - Tiền Mặt`.
- Khi người dùng tạo khoản rút `Chi Tiêu - Tài Khoản NH`, Chi tiêu nhận bản ghi `Nạp tiền` với nguồn `Tài khoản ngân hàng`; khoản chi tiêu TK ngân hàng sau đó được thống kê ở thẻ `CHI TIÊU TK NGÂN HÀNG`.
