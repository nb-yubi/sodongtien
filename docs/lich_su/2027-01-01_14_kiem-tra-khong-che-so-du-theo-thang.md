# Kiểm tra khống chế số dư Chi tiêu theo tháng giao dịch

- **Thời gian:** 2027-01-01 11:37
- **Loại:** Sửa lỗi / Kiểm soát dữ liệu
- **Tệp liên quan:** `chitieu.py`, `static/expense.js`, `templates/quanlychitieu.html`, `tests/test_expense_reference_data.py`, `specs/spec-menu-chi-tieu.md`, `docs/3.quanlychitieu.md`
- **Trạng thái:** Hoàn tất

## Yêu cầu (nguyên văn)

> kiểm tra giúp vấn đề này [Image 1]

## 0. Nguyên nhân

- Thẻ KPI `TKNH CÒN LẠI` / `TIỀN MẶT CÒN LẠI` tính theo **tháng đang chọn** (`Nạp tiền` trong tháng − chi tiêu trong tháng).
- Khống chế chi vượt số dư lại cộng dồn **toàn bộ lịch sử** các tháng. Với dữ liệu hiện tại (chỉ có 1 khoản nạp TKNH 6.000.000 ₫ ở tháng 2026/12 nhưng tổng chi TKNH các tháng trước 334.811.300 ₫), số dư toàn cục bị kẹp về 0 ₫ nên mọi khoản chi TKNH trong tháng 12 (dù KPI tháng còn 588.700 ₫) đều bị chặn với thông báo `Số tiền còn lại là 0 ₫`.
- Cách sửa: tính số dư khống chế theo **tháng của giao dịch** (cùng công thức với thẻ KPI tháng), ở cả máy chủ và giao diện; thông báo lỗi nêu rõ tháng.

## 1. Nội dung hiện tại (trước khi sửa)

```python
# chitieu.py
def _doc_dong_so_du() -> list[dict]:
    q = phanquyen.loc_chu(
        supabase.table(BANG).select("id,record_type,category,payment_source,amount"),
        BANG,
    )
    res = q.execute()
    return res.data or []


def _tinh_so_du_tu_dong(
    rows: list[dict], nguon: str, loai_tru_ma: str | None = None
) -> float:
    thu = 0.0
    chi = 0.0
    for r in rows:
        if loai_tru_ma and str(r.get("id") or "") == str(loai_tru_ma):
            continue
        loai = (r.get("record_type") or "").strip()
        nguon_dong = (r.get("payment_source") or "").strip()
        amount = _so(r.get("amount"))
        if loai == "income" and nguon_dong == nguon:
            thu += amount
        elif loai == "expense":
            if nguon == NGUON_VI_TIEN_MAT:
                if (
                    nguon_dong == NGUON_VI_TIEN_MAT
                    or (r.get("category") or "").strip() == DANH_MUC_RUT_NGUON
                ):
                    chi += amount
            elif nguon_dong == nguon:
                chi += amount
    return thu - chi


def tinh_tien_mat_con_lai(loai_tru_ma: str | None = None) -> float:
    rows = _doc_dong_so_du()
    return max(0.0, _tinh_so_du_tu_dong(rows, NGUON_VI_TIEN_MAT, loai_tru_ma))


def tinh_tknh_con_lai(loai_tru_ma: str | None = None) -> float:
    rows = _doc_dong_so_du()
    return max(0.0, _tinh_so_du_tu_dong(rows, NGUON_TAI_KHOAN_NGAN_HANG, loai_tru_ma))


def _kiem_tra_chi_nguon_tien(
    amount: float, nguon: str, loai_tru_ma: str | None, la_rut_nguon: bool = False
) -> None:
    if nguon == NGUON_TAI_KHOAN_NGAN_HANG:
        so_con_lai = tinh_tknh_con_lai(loai_tru_ma)
        ...
        raise ValueError(
            f"{loai_tien} vượt quá số dư tài khoản ngân hàng. Số tiền còn lại là ..."
        )
    if nguon == NGUON_VI_TIEN_MAT:
        so_con_lai = tinh_tien_mat_con_lai(loai_tru_ma)
        ...
        raise ValueError(
            f"{loai_tien} vượt quá số tiền mặt hiện có. Số tiền còn lại là ..."
        )


# chuan_bi_ghi(): kiểm tra trước khi đọc/chuẩn hóa ngày giao dịch, không truyền tháng
la_rut_nguon = cat == DANH_MUC_RUT_NGUON
ma_loai_tru = (d.get("id") or "").strip() or None
if la_rut_nguon:
    _kiem_tra_chi_nguon_tien(amount, NGUON_VI_TIEN_MAT, ma_loai_tru, la_rut_nguon=True)
if thong_tin_danh_muc["record_type"] == "expense":
    if source == NGUON_VI_TIEN_MAT and not la_rut_nguon:
        _kiem_tra_chi_nguon_tien(amount, NGUON_VI_TIEN_MAT, ma_loai_tru)
    elif source == NGUON_TAI_KHOAN_NGAN_HANG:
        _kiem_tra_chi_nguon_tien(
            amount, NGUON_TAI_KHOAN_NGAN_HANG, ma_loai_tru, la_rut_nguon=la_rut_nguon
        )


def kiem_tra_giam_so_du_khi_sua(cu: dict | None, moi: dict | None) -> None:
    ...
    rows_sau = [r for r in rows if str(r.get("id") or "") != ma]
    if moi is not None:
        rows_sau.append(moi)
    for nguon, ten in (
        (NGUON_VI_TIEN_MAT, "tiền mặt"),
        (NGUON_TAI_KHOAN_NGAN_HANG, "tài khoản ngân hàng"),
    ):
        truoc = _tinh_so_du_tu_dong(rows, nguon)
        sau = _tinh_so_du_tu_dong(rows_sau, nguon)
        if sau < 0 and sau < truoc:
            raise ValueError(
                f"Không thể giảm/xóa khoản nạp vì số dư {ten} sẽ bị âm "
                f"(số dư sau thay đổi: ...). Hãy điều chỉnh chi tiêu trước."
            )
```

```javascript
// static/expense.js - cộng dồn mọi bản ghi, không lọc tháng
function tienMatConLai(loaiTruId) {
  var thu = 0, chi = 0;
  state.records.forEach(function (r) {
    if (loaiTruId && r.id === loaiTruId) return;
    if (r.record_type === 'income' && r.payment_source === NGUON_VI_TIEN_MAT) {
      thu += so(r.amount);
    } else if (r.record_type === 'expense' &&
        (r.payment_source === NGUON_VI_TIEN_MAT || r.category === DANH_MUC_RUT_NGUON)) {
      chi += so(r.amount);
    }
  });
  return Math.max(0, thu - chi);
}

function tknhConLai(loaiTruId) {
  var thu = 0, chi = 0;
  state.records.forEach(function (r) {
    if (loaiTruId && r.id === loaiTruId) return;
    if (r.record_type === 'income' && r.payment_source === 'Tài khoản ngân hàng') {
      thu += so(r.amount);
    } else if (r.record_type === 'expense' && r.payment_source === 'Tài khoản ngân hàng') {
      chi += so(r.amount);
    }
  });
  return Math.max(0, thu - chi);
}

// luuForm()
if (du.category === DANH_MUC_RUT_NGUON) {
  var conLai = tienMatConLai(state.editingId);
  ...
}
if (du.payment_source === NGUON_VI_TIEN_MAT && du.category !== DANH_MUC_RUT_NGUON) {
  var conLaiMat = tienMatConLai(state.editingId);
  ...
}
if (du.payment_source === 'Tài khoản ngân hàng') {
  var conLaiTknh = tknhConLai(state.editingId);
  ...
}
```

## 2. Nội dung sau khi sửa

```python
# chitieu.py
def _thang_cua_dong(r: dict) -> str:
    return str(r.get("tx_date") or "").strip()[:7].replace("/", "-")


def _chuan_hoa_thang(thang: str | None) -> str | None:
    if not thang:
        return None
    gia_tri = str(thang).strip()[:7].replace("/", "-")
    return gia_tri or None


def _doc_dong_so_du() -> list[dict]:
    q = phanquyen.loc_chu(
        supabase.table(BANG).select(
            "id,tx_date,record_type,category,payment_source,amount"
        ),
        BANG,
    )
    res = q.execute()
    return res.data or []


def _tinh_so_du_tu_dong(
    rows: list[dict],
    nguon: str,
    loai_tru_ma: str | None = None,
    thang: str | None = None,
) -> float:
    """Số dư (có thể âm) của một nguồn tiền xét trên các bản ghi Chi tiêu.

    - Có `thang` (YYYY-MM/YYYY/MM): chỉ tính các bản ghi trong tháng đó, khớp KPI tháng.
    """
    thang_loc = _chuan_hoa_thang(thang)
    thu = 0.0
    chi = 0.0
    for r in rows:
        if loai_tru_ma and str(r.get("id") or "") == str(loai_tru_ma):
            continue
        if thang_loc and _thang_cua_dong(r) != thang_loc:
            continue
        loai = (r.get("record_type") or "").strip()
        nguon_dong = (r.get("payment_source") or "").strip()
        amount = _so(r.get("amount"))
        if loai == "income" and nguon_dong == nguon:
            thu += amount
        elif loai == "expense":
            if nguon == NGUON_VI_TIEN_MAT:
                if (
                    nguon_dong == NGUON_VI_TIEN_MAT
                    or (r.get("category") or "").strip() == DANH_MUC_RUT_NGUON
                ):
                    chi += amount
            elif nguon_dong == nguon:
                chi += amount
    return thu - chi


def tinh_tien_mat_con_lai(
    loai_tru_ma: str | None = None, thang: str | None = None
) -> float:
    rows = _doc_dong_so_du()
    return max(
        0.0, _tinh_so_du_tu_dong(rows, NGUON_VI_TIEN_MAT, loai_tru_ma, thang)
    )


def tinh_tknh_con_lai(
    loai_tru_ma: str | None = None, thang: str | None = None
) -> float:
    rows = _doc_dong_so_du()
    return max(
        0.0,
        _tinh_so_du_tu_dong(rows, NGUON_TAI_KHOAN_NGAN_HANG, loai_tru_ma, thang),
    )


def _kiem_tra_chi_nguon_tien(
    amount: float,
    nguon: str,
    loai_tru_ma: str | None,
    la_rut_nguon: bool = False,
    thang: str | None = None,
) -> None:
    thang_loc = _chuan_hoa_thang(thang)
    chi_tiet_thang = (
        f" trong tháng {thang_loc.replace('-', '/')}" if thang_loc else ""
    )
    if nguon == NGUON_TAI_KHOAN_NGAN_HANG:
        so_con_lai = tinh_tknh_con_lai(loai_tru_ma, thang_loc)
        ...
        raise ValueError(
            f"{loai_tien} vượt quá số dư tài khoản ngân hàng{chi_tiet_thang}. Số tiền còn lại là ..."
        )
    if nguon == NGUON_VI_TIEN_MAT:
        so_con_lai = tinh_tien_mat_con_lai(loai_tru_ma, thang_loc)
        ...
        raise ValueError(
            f"{loai_tien} vượt quá số tiền mặt hiện có{chi_tiet_thang}. Số tiền còn lại là ..."
        )


# chuan_bi_ghi(): đọc ngày giao dịch trước, truyền tháng của giao dịch vào mọi kiểm tra
ngay = (d.get("tx_date") or "").strip() or dt.date.today().isoformat()
try:
    ngay_chuan = dt.date.fromisoformat(ngay).isoformat()
except ValueError as e:
    raise ValueError("Ngày giao dịch không đúng định dạng YYYY-MM-DD.") from e
thang_kiem_tra = ngay_chuan[:7]

la_rut_nguon = cat == DANH_MUC_RUT_NGUON
ma_loai_tru = (d.get("id") or "").strip() or None
if la_rut_nguon:
    _kiem_tra_chi_nguon_tien(
        amount, NGUON_VI_TIEN_MAT, ma_loai_tru,
        la_rut_nguon=True, thang=thang_kiem_tra,
    )
...
if thong_tin_danh_muc["record_type"] == "expense":
    if source == NGUON_VI_TIEN_MAT and not la_rut_nguon:
        _kiem_tra_chi_nguon_tien(
            amount, NGUON_VI_TIEN_MAT, ma_loai_tru, thang=thang_kiem_tra,
        )
    elif source == NGUON_TAI_KHOAN_NGAN_HANG:
        _kiem_tra_chi_nguon_tien(
            amount, NGUON_TAI_KHOAN_NGAN_HANG, ma_loai_tru,
            la_rut_nguon=la_rut_nguon, thang=thang_kiem_tra,
        )


def kiem_tra_giam_so_du_khi_sua(cu: dict | None, moi: dict | None) -> None:
    ...
    rows_sau = [r for r in rows if str(r.get("id") or "") != ma]
    if moi is not None:
        dong_moi = dict(moi)
        # Bản ghi mới thiếu tx_date thì kế thừa tháng của bản ghi cũ để vẫn xét đúng tháng.
        if not str(dong_moi.get("tx_date") or "").strip() and cu.get("tx_date"):
            dong_moi["tx_date"] = cu.get("tx_date")
        rows_sau.append(dong_moi)
    cac_thang = set()
    for dong in (cu, moi):
        if not dong:
            continue
        thang = _thang_cua_dong(dong)
        if thang:
            cac_thang.add(thang)
    ds_thang = sorted(cac_thang) or [None]
    for thang in ds_thang:
        chi_tiet_thang = (
            f" trong tháng {thang.replace('-', '/')}" if thang else ""
        )
        for nguon, ten in (
            (NGUON_VI_TIEN_MAT, "tiền mặt"),
            (NGUON_TAI_KHOAN_NGAN_HANG, "tài khoản ngân hàng"),
        ):
            truoc = _tinh_so_du_tu_dong(rows, nguon, thang=thang)
            sau = _tinh_so_du_tu_dong(rows_sau, nguon, thang=thang)
            if sau < 0 and sau < truoc:
                raise ValueError(
                    f"Không thể giảm/xóa khoản nạp vì số dư {ten} sẽ bị âm"
                    f"{chi_tiet_thang} (số dư sau thay đổi: ...). "
                    "Hãy điều chỉnh chi tiêu trước."
                )
```

```javascript
// static/expense.js
// Tiền mặt hiện có trong tháng (YYYY/MM) = tổng Nạp tiền − chi tiêu tiền mặt − các khoản Rút tiền về Nguồn tiền.
function tienMatConLai(loaiTruId, thang) {
  var thu = 0, chi = 0;
  state.records.forEach(function (r) {
    if (loaiTruId && r.id === loaiTruId) return;
    if (thang && thangCua(r) !== thang) return;
    if (r.record_type === 'income' && r.payment_source === NGUON_VI_TIEN_MAT) {
      thu += so(r.amount);
    } else if (r.record_type === 'expense' &&
        (r.payment_source === NGUON_VI_TIEN_MAT || r.category === DANH_MUC_RUT_NGUON)) {
      chi += so(r.amount);
    }
  });
  return Math.max(0, thu - chi);
}

// TKNH hiện có trong tháng (YYYY/MM) = tổng Nạp tiền TKNH − chi tiêu từ TKNH.
function tknhConLai(loaiTruId, thang) {
  var thu = 0, chi = 0;
  state.records.forEach(function (r) {
    if (loaiTruId && r.id === loaiTruId) return;
    if (thang && thangCua(r) !== thang) return;
    if (r.record_type === 'income' && r.payment_source === 'Tài khoản ngân hàng') {
      thu += so(r.amount);
    } else if (r.record_type === 'expense' && r.payment_source === 'Tài khoản ngân hàng') {
      chi += so(r.amount);
    }
  });
  return Math.max(0, thu - chi);
}

// luuForm()
// Số dư nguồn tiền kiểm tra theo tháng giao dịch, khớp thẻ KPI của tháng đang xem.
var thangGiaoDich = String(du.tx_date || '').slice(0, 7).replace('-', '/');
var nhanThang = ' trong tháng ' + thangGiaoDich;
if (du.category === DANH_MUC_RUT_NGUON) {
  var conLai = tienMatConLai(state.editingId, thangGiaoDich);
  if (du.amount > conLai) {
    return hienLoi('Số tiền rút vượt quá số tiền mặt hiện có' + nhanThang + '. Số tiền còn lại là ' + tien(conLai) + '.');
  }
}
// Không cho chi vượt số dư nguồn tiền trong tháng: tiền mặt và tài khoản ngân hàng.
if (du.payment_source === NGUON_VI_TIEN_MAT && du.category !== DANH_MUC_RUT_NGUON) {
  var conLaiMat = tienMatConLai(state.editingId, thangGiaoDich);
  if (du.amount > conLaiMat) {
    return hienLoi('Số tiền chi vượt quá tiền mặt hiện có' + nhanThang + '. Số tiền còn lại là ' + tien(conLaiMat) + '.');
  }
}
if (du.payment_source === 'Tài khoản ngân hàng') {
  var conLaiTknh = tknhConLai(state.editingId, thangGiaoDich);
  if (du.amount > conLaiTknh) {
    var loaiTien = du.category === DANH_MUC_RUT_NGUON ? 'rút' : 'chi';
    return hienLoi('Số tiền ' + loaiTien + ' vượt quá số dư tài khoản ngân hàng' + nhanThang + '. Số tiền còn lại là ' + tien(conLaiTknh) + '.');
  }
}
```

Bump cache: `templates/quanlychitieu.html` → `expense.js?v=202701011137`.

## 3. Thay đổi chi tiết

| Hạng mục | Trước | Sau |
|---|---|---|
| Phạm vi tính số dư khi khống chế | Cộng dồn mọi tháng trong lịch sử | Chỉ tính trong tháng của giao dịch (`tx_date`), khớp thẻ KPI tháng đang chọn |
| Thông báo lỗi | Không nêu tháng | Nêu `trong tháng YYYY/MM` kèm số tiền còn lại của tháng |
| Giảm/xóa khoản `Nạp tiền` | Xét số dư toàn bộ lịch sử | Xét từng tháng liên quan (tháng cũ và tháng mới nếu đổi ngày) |
| Lệch KPI vs khống chế | KPI tháng 2026/12 còn 588.700 ₫ nhưng vẫn báo còn 0 ₫ và chặn chi TKNH | Số dư khống chế bằng đúng thẻ KPI tháng |
| Kiểm thử | 41 test | 43 test (thêm 2 test số dư theo tháng khi thêm/sửa/xóa; gắn `tx_date` cho dữ liệu mẫu cũ) |
| Tài liệu | Chưa nêu phạm vi tháng | Cập nhật `specs/spec-menu-chi-tieu.md`, `docs/3.quanlychitieu.md` |

## 4. Kiểm chứng

- Dữ liệu thật tháng 2026/12: `TIỀN TKNH ĐÃ NẠP` 6.000.000 ₫, `CHI TIÊU TKNH` 5.411.300 ₫ → `TKNH CÒN LẠI` 588.700 ₫; `tinh_tknh_con_lai(thang="2026-12")` = 588.700 ₫ (trước đây toàn bộ lịch sử cho 0 ₫).
- `.\WPy64-3.13.12.0\python\python.exe -m unittest tests.test_expense_reference_data tests.test_rut_tien_co_phieu`: 43/43 test đạt.
- `node --check static/expense.js`: hợp lệ.
