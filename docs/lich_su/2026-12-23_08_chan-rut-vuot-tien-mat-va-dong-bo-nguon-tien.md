# Chặn lưu "Rút tiền về Nguồn tiền" vượt tiền mặt hiện có và đồng bộ sang Nguồn tiền

- **Thời gian:** 2026-12-23 09:56
- **Loại:** Sửa lỗi / Đồng bộ dữ liệu
- **Tệp liên quan:** `static/expense.js`, `chitieu.py`, `static/ledger.js`, `templates/quanlychitieu.html`, `templates/sodautu.html`, `tests/test_expense_reference_data.py`, `docs/3.quanlychitieu.md`
- **Trạng thái:** Hoàn tất

## Yêu cầu (nguyên văn)

> bổ sung vô giúp tôi và đồng bộ sang Nguồn tiền luôn

## 1. Nội dung hiện tại (trước khi sửa)

`static/expense.js` — `luuForm` chỉ kiểm tra nội dung và số tiền tối thiểu, chưa kiểm tra tiền mặt còn lại:

```javascript
    if (!du.tx_date) du.tx_date = homNayISO();
    if (!du.title) return hienLoi('Chưa nhập nội dung khoản thu / chi.');
    if (du.amount < 1000) return hienLoi('Số tiền tối thiểu là 1.000 ₫.');
```

`chitieu.py` — `chuan_bi_ghi` chưa kiểm tra số tiền mặt còn lại; `_dong_bo_chuyen_dau_tu` chỉ đồng bộ `record_type = 'transfer_invest'`, không đồng bộ danh mục `Rút tiền về Nguồn tiền`:

```python
    amount = _so(d.get("amount"))
    if amount <= 0:
        raise ValueError("Số tiền phải lớn hơn 0.")
```

```python
def _dong_bo_chuyen_dau_tu() -> None:
    """Chi tiêu -> Sổ đầu tư: khoản Chuyển đầu tư thành Tiền mặt/Nạp tiền."""
    try:
        res = supabase.table(BANG).select("*").eq("record_type", "transfer_invest").execute()
```

`static/ledger.js` — khi iframe Chi tiêu báo thay đổi chỉ nạp lại Sổ đầu tư, chưa làm mới iframe Nguồn tiền:

```javascript
    window.addEventListener('message', function (event) {
      if (!event.data || event.data.type !== 'source-money-changed') return;
      nap();
    });
```

## 2. Nội dung sau khi sửa

`static/expense.js` — thêm hằng, hàm tính tiền mặt còn lại và chặn lưu khi danh mục `Rút tiền về Nguồn tiền` có số tiền vượt tiền mặt hiện có:

```javascript
  var DANH_MUC_RUT_NGUON = 'Rút tiền về Nguồn tiền';
  var NGUON_VI_TIEN_MAT = 'Ví tiền mặt';
```

```javascript
  // Tiền mặt hiện có = tổng Nạp tiền − chi tiêu tiền mặt − các khoản Rút tiền về Nguồn tiền.
  function tienMatConLai(loaiTruId) {
    var thu = 0, chi = 0;
    state.records.forEach(function (r) {
      if (loaiTruId && r.id === loaiTruId) return;
      if (r.record_type === 'income') {
        thu += so(r.amount);
      } else if (r.record_type === 'expense' &&
          (r.payment_source === NGUON_VI_TIEN_MAT || r.category === DANH_MUC_RUT_NGUON)) {
        chi += so(r.amount);
      }
    });
    return Math.max(0, thu - chi);
  }
```

```javascript
    if (!du.title) return hienLoi('Chưa nhập nội dung khoản thu / chi.');
    if (du.amount < 1000) return hienLoi('Số tiền tối thiểu là 1.000 ₫.');
    if (du.category === DANH_MUC_RUT_NGUON) {
      var conLai = tienMatConLai(state.editingId);
      if (du.amount > conLai) {
        return hienLoi('Số tiền rút vượt quá số tiền mặt hiện có. Số tiền còn lại là ' + tien(conLai) + '.');
      }
    }
```

KPI `Tiền mặt còn lại` cũng trừ các khoản `Rút tiền về Nguồn tiền` dù chọn nguồn khác `Ví tiền mặt`:

```javascript
    // Các khoản Rút tiền về Nguồn tiền từ nguồn khác cũng trừ vào tiền mặt còn lại.
    dsThang.forEach(function (r) {
      if (r.record_type === 'expense' && r.category === DANH_MUC_RUT_NGUON &&
          r.payment_source !== 'Ví tiền mặt') {
        chiTienMat += so(r.amount);
      }
    });
```

Sau khi lưu/xóa giao dịch, màn hình Chi tiêu báo cho trang cha làm mới Nguồn tiền:

```javascript
      toast(laSua ? 'Đã cập nhật giao dịch.' : 'Đã thêm giao dịch <b>' + esc(du.title) + '</b>.', 'ok');
      dongDrawer();
      baoNguonTienNapLai();
      nap();
```

```javascript
  function baoNguonTienNapLai() {
    try {
      if (window.parent && window.parent !== window) {
        window.parent.postMessage({ type: 'source-money-changed' }, '*');
      }
    } catch (e) { /* bỏ qua */ }
  }
```

`static/ledger.js` — khi nhận `source-money-changed` thì nạp lại cả Nguồn tiền:

```javascript
    window.addEventListener('message', function (event) {
      if (!event.data || event.data.type !== 'source-money-changed') return;
      nap();
      baoNguonTienNapLai();
    });
```

`chitieu.py` — thêm hằng, hàm tính tiền mặt còn lại, kiểm tra phía máy chủ và đồng bộ sang `investment_transactions` (hiển thị trong Nguồn tiền dưới dạng Tiền mặt / Nạp tiền / Từ Quản lý chi tiêu):

```python
DANH_MUC_RUT_NGUON = "Rút tiền về Nguồn tiền"
NGUON_VI_TIEN_MAT = "Ví tiền mặt"
```

```python
def tinh_tien_mat_con_lai(loai_tru_ma: str | None = None) -> float:
    """Tiền mặt hiện có ở Chi tiêu = tổng Nạp tiền − chi tiêu tiền mặt − các khoản Rút tiền về Nguồn tiền."""
    res = (
        supabase.table(BANG)
        .select("id,record_type,category,payment_source,amount")
        .execute()
    )
    thu = 0.0
    chi = 0.0
    for r in res.data or []:
        if loai_tru_ma and str(r.get("id") or "") == str(loai_tru_ma):
            continue
        loai = (r.get("record_type") or "").strip()
        if loai == "income":
            thu += _so(r.get("amount"))
        elif loai == "expense" and (
            (r.get("payment_source") or "").strip() == NGUON_VI_TIEN_MAT
            or (r.get("category") or "").strip() == DANH_MUC_RUT_NGUON
        ):
            chi += _so(r.get("amount"))
    return max(0.0, thu - chi)
```

```python
    if cat == DANH_MUC_RUT_NGUON:
        try:
            so_con_lai = tinh_tien_mat_con_lai((d.get("id") or "").strip() or None)
        except Exception as e:
            raise RuntimeError("Không kiểm tra được số tiền mặt còn lại.") from e
        if amount > so_con_lai:
            raise ValueError(
                "Số tiền rút vượt quá số tiền mặt hiện có. Số tiền còn lại là "
                + f"{so_con_lai:,.0f} ₫.".replace(",", ".")
            )
```

`_dong_bo_chuyen_dau_tu()` đồng bộ cả `transfer_invest` và `Rút tiền về Nguồn tiền`, cập nhật (upsert) khi sửa, gỡ dòng đã đồng bộ khi bản ghi Chi tiêu bị xóa/đổi danh mục:

```python
        ds = [
            tr
            for tr in tat_ca
            if tr.get("record_type") == "transfer_invest"
            or (tr.get("category") or "").strip() == DANH_MUC_RUT_NGUON
        ]
```

```python
                    "detail_summary": (
                        "Rút tiền từ Quản lý chi tiêu"
                        if la_rut_nguon
                        else "Chuyển từ Quản lý chi tiêu"
                    ),
                    "total_amount": _so(tr.get("amount")),
                    ...
                    "linked_expense_id": tr["id"],
```

`api_xoa` xóa luôn dòng Nguồn tiền liên kết khi xóa khoản `Rút tiền về Nguồn tiền`. `/api/data` trả thêm `tien_mat_con_lai`.

## 3. Thay đổi chi tiết

| Hạng mục | Trước | Sau |
|---|---|---|
| Chặn lưu rút vượt tiền mặt | Không kiểm tra | Chặn ở cả giao diện và máy chủ, báo số tiền còn lại |
| Ngày sửa giao dịch rút | Không có | Trừ lại chính bản ghi đang sửa khi tính tiền mặt còn lại |
| Đồng bộ sang Nguồn tiền | Chỉ `Chuyển đầu tư` | Thêm `Rút tiền về Nguồn tiền` (Tiền mặt/Nạp tiền, liên kết `linked_expense_id`) |
| Sửa/xóa đồng bộ | Chỉ tạo mới | Upsert khi sửa; xóa dòng Nguồn tiền khi xóa/đổi danh mục bên Chi tiêu |
| KPI Tiền mặt còn lại | Chỉ trừ chi tiêu nguồn `Ví tiền mặt` | Trừ thêm khoản `Rút tiền về Nguồn tiền` |
| Làm mới giao diện Nguồn tiền | Chỉ khi bấm menu | Báo trang cha làm mới iframe Nguồn tiền sau khi lưu/xóa |
| Version tài nguyên | `202612230930` | `202612231010` |

## 4. Kiểm chứng

- `python -m unittest discover -s tests -v`: 30/30 test đạt, gồm 4 test mới cho kiểm tra tiền mặt còn lại, chặn rút vượt, sửa trừ chính bản ghi và đồng bộ sang Nguồn tiền.
- `node --check static/expense.js` và `node --check static/ledger.js`: sạch.
- Công thức tiền mặt còn lại: tổng `income` − chi tiêu `payment_source = 'Ví tiền mặt'` − các khoản danh mục `Rút tiền về Nguồn tiền`.

## 5. Ghi chú / việc còn lại

- Các khoản `Rút tiền về Nguồn tiền` đã lưu trước đó sẽ được đồng bộ sang Nguồn tiền ở lần tải dữ liệu Chi tiêu kế tiếp.
- Khi xóa một khoản đã đồng bộ bên Nguồn tiền, hệ thống ghi nhận bỏ qua đồng bộ để không tự tạo lại.
