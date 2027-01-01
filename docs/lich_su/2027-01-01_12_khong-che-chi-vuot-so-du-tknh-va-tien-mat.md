# Khống chế không cho chi vượt số dư cả tiền mặt và TKNH

- **Thời gian:** 2027-01-01 10:48
- **Loại:** Chức năng / Kiểm soát dữ liệu
- **Tệp liên quan:** `chitieu.py`, `static/expense.js`, `templates/quanlychitieu.html`, `tests/test_expense_reference_data.py`, `specs/spec-menu-chi-tieu.md`, `docs/3.quanlychitieu.md`
- **Trạng thái:** Hoàn tất

## Yêu cầu (nguyên văn)

> bạn thêm khống chế không cho chi vượt cả tknh và tiền mặt nhe

## 1. Nội dung hiện tại (trước khi sửa)

```python
# chitieu.py
def tinh_tien_mat_con_lai(loai_tru_ma: str | None = None) -> float:
    """Tiền mặt hiện có ở Chi tiêu = tổng Nạp tiền − chi tiêu tiền mặt − các khoản Rút tiền về Nguồn tiền."""
    q = phanquyen.loc_chu(
        supabase.table(BANG).select("id,record_type,category,payment_source,amount"),
        BANG,
    )
    res = q.execute()
    thu = 0.0
    chi = 0.0
    for r in res.data or []:
        ...
    return max(0.0, thu - chi)

# chuan_bi_ghi(): chỉ kiểm tra danh mục Rút tiền về Nguồn tiền
if cat == DANH_MUC_RUT_NGUON:
    so_con_lai = tinh_tien_mat_con_lai((d.get("id") or "").strip() or None)
    if amount > so_con_lai:
        raise ValueError("Số tiền rút vượt quá số tiền mặt hiện có. Số tiền còn lại là ...")
```

```javascript
// static/expense.js - luuForm()
if (du.category === DANH_MUC_RUT_NGUON) {
  var conLai = tienMatConLai(state.editingId);
  if (du.amount > conLai) {
    return hienLoi('Số tiền rút vượt quá số tiền mặt hiện có. Số tiền còn lại là ' + tien(conLai) + '.');
  }
}
```

## 2. Nội dung sau khi sửa

```python
# chitieu.py - hằng số và hàm số dư dùng chung
NGUON_VI_TIEN_MAT = "Ví tiền mặt"
NGUON_TAI_KHOAN_NGAN_HANG = "Tài khoản ngân hàng"
DANH_MUC_RUT_NGUON = "Rút tiền về Nguồn tiền"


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
    """Số dư (có thể âm) của một nguồn tiền xét trên các bản ghi Chi tiêu.

    - Ví tiền mặt: Nạp tiền nguồn Ví tiền mặt − chi nguồn Ví tiền mặt − các khoản
      Rút tiền về Nguồn tiền (mỗi bản ghi tính một lần).
    - Tài khoản ngân hàng: Nạp tiền nguồn TKNH − chi nguồn TKNH.
    """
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
    """Tiền mặt hiện có ở Chi tiêu = tổng Nạp tiền − chi tiêu tiền mặt − các khoản Rút tiền về Nguồn tiền."""
    rows = _doc_dong_so_du()
    return max(0.0, _tinh_so_du_tu_dong(rows, NGUON_VI_TIEN_MAT, loai_tru_ma))


def tinh_tknh_con_lai(loai_tru_ma: str | None = None) -> float:
    """Số dư tài khoản ngân hàng ở Chi tiêu = tổng Nạp tiền TKNH − tổng chi từ TKNH."""
    rows = _doc_dong_so_du()
    return max(0.0, _tinh_so_du_tu_dong(rows, NGUON_TAI_KHOAN_NGAN_HANG, loai_tru_ma))


def _kiem_tra_chi_nguon_tien(
    amount: float, nguon: str, loai_tru_ma: str | None, la_rut_nguon: bool = False
) -> None:
    """Chặn khoản chi vượt số dư nguồn tiền (tiền mặt / tài khoản ngân hàng)."""
    if nguon == NGUON_TAI_KHOAN_NGAN_HANG:
        try:
            so_con_lai = tinh_tknh_con_lai(loai_tru_ma)
        except Exception as e:
            raise RuntimeError("Không kiểm tra được số dư tài khoản ngân hàng.") from e
        if amount > so_con_lai:
            loai_tien = "Số tiền rút" if la_rut_nguon else "Số tiền chi"
            raise ValueError(
                f"{loai_tien} vượt quá số dư tài khoản ngân hàng. Số tiền còn lại là "
                + f"{so_con_lai:,.0f} ₫.".replace(",", ".")
            )
        return
    if nguon == NGUON_VI_TIEN_MAT:
        try:
            so_con_lai = tinh_tien_mat_con_lai(loai_tru_ma)
        except Exception as e:
            raise RuntimeError("Không kiểm tra được số tiền mặt còn lại.") from e
        if amount > so_con_lai:
            loai_tien = "Số tiền rút" if la_rut_nguon else "Số tiền chi"
            raise ValueError(
                f"{loai_tien} vượt quá số tiền mặt hiện có. Số tiền còn lại là "
                + f"{so_con_lai:,.0f} ₫.".replace(",", ".")
            )


# chuan_bi_ghi()
la_rut_nguon = cat == DANH_MUC_RUT_NGUON
ma_loai_tru = (d.get("id") or "").strip() or None
if la_rut_nguon:
    _kiem_tra_chi_nguon_tien(
        amount, NGUON_VI_TIEN_MAT, ma_loai_tru, la_rut_nguon=True
    )

source = (d.get("payment_source") or "").strip()
if source not in cau_hinh["nguon_tien"]:
    raise ValueError("Nguồn tiền không hợp lệ.")

# Không cho chi vượt số dư nguồn tiền: tiền mặt và tài khoản ngân hàng.
if thong_tin_danh_muc["record_type"] == "expense":
    if source == NGUON_VI_TIEN_MAT and not la_rut_nguon:
        _kiem_tra_chi_nguon_tien(amount, NGUON_VI_TIEN_MAT, ma_loai_tru)
    elif source == NGUON_TAI_KHOAN_NGAN_HANG:
        _kiem_tra_chi_nguon_tien(
            amount, NGUON_TAI_KHOAN_NGAN_HANG, ma_loai_tru, la_rut_nguon=la_rut_nguon
        )


def kiem_tra_giam_so_du_khi_sua(cu: dict | None, moi: dict | None) -> None:
    """Chặn giảm/xóa khoản nạp nếu làm số dư tiền mặt / TKNH âm thêm."""
    if not cu or (cu.get("record_type") or "").strip() != "income":
        return
    try:
        rows = _doc_dong_so_du()
    except Exception as e:
        raise RuntimeError(
            "Không kiểm tra được số dư tiền mặt / tài khoản ngân hàng."
        ) from e
    ma = str(cu.get("id") or "")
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
            so_sau = f"{sau:,.0f}".replace(",", ".")
            raise ValueError(
                f"Không thể giảm/xóa khoản nạp vì số dư {ten} sẽ bị âm "
                f"(số dư sau thay đổi: {so_sau} ₫). Hãy điều chỉnh chi tiêu trước."
            )


# api_sua(): gọi thêm trước khi cập nhật
kiem_tra_giam_so_du_khi_sua(cu[0] if cu else None, row)

# api_xoa(): chặn xóa khoản Nạp tiền nếu làm số dư âm thêm
if cu and (cu[0].get("record_type") or "").strip() == "income":
    kiem_tra_giam_so_du_khi_sua(cu[0], None)
```

```javascript
// static/expense.js - thêm hàm tính số dư TKNH
// TKNH hiện có = tổng Nạp tiền TKNH − chi tiêu từ TKNH.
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

// static/expense.js - luuForm()
if (du.category === DANH_MUC_RUT_NGUON) {
  var conLai = tienMatConLai(state.editingId);
  if (du.amount > conLai) {
    return hienLoi('Số tiền rút vượt quá số tiền mặt hiện có. Số tiền còn lại là ' + tien(conLai) + '.');
  }
}
// Không cho chi vượt số dư nguồn tiền: tiền mặt và tài khoản ngân hàng.
if (du.payment_source === NGUON_VI_TIEN_MAT && du.category !== DANH_MUC_RUT_NGUON) {
  var conLaiMat = tienMatConLai(state.editingId);
  if (du.amount > conLaiMat) {
    return hienLoi('Số tiền chi vượt quá tiền mặt hiện có. Số tiền còn lại là ' + tien(conLaiMat) + '.');
  }
}
if (du.payment_source === 'Tài khoản ngân hàng') {
  var conLaiTknh = tknhConLai(state.editingId);
  if (du.amount > conLaiTknh) {
    var loaiTien = du.category === DANH_MUC_RUT_NGUON ? 'rút' : 'chi';
    return hienLoi('Số tiền ' + loaiTien + ' vượt quá số dư tài khoản ngân hàng. Số tiền còn lại là ' + tien(conLaiTknh) + '.');
  }
}
```

Bump cache: `expense.js?v=202701011047`.

## 3. Thay đổi chi tiết

| Hạng mục | Trước | Sau |
|---|---|---|
| Chi tiền mặt (giao diện + máy chủ) | Không khống chế theo số dư tiền mặt (trừ danh mục `Rút tiền về Nguồn tiền`) | Chặn lưu nếu số tiền > tiền mặt hiện có; khi sửa loại trừ chính bản ghi đang sửa |
| Chi TKNH (giao diện + máy chủ) | Không khống chế | Chặn lưu nếu số tiền > số dư TKNH = tổng `Nạp tiền` TKNH − tổng chi TKNH; khi sửa loại trừ chính bản ghi |
| Chi thẻ tín dụng | Không khống chế | Giữ nguyên (không khống chế theo số dư) |
| Sửa/xóa khoản `Nạp tiền` | Không kiểm tra | Chặn giảm/xóa (kể cả đổi nguồn tiền) nếu làm số dư tiền mặt hoặc TKNH âm thêm |
| Thông báo lỗi | Chỉ có lỗi cho `Rút tiền về Nguồn tiền` | Thêm `Số tiền chi vượt quá tiền mặt hiện có...` và `Số tiền chi vượt quá số dư tài khoản ngân hàng...` kèm số tiền còn lại |
| Kiểm thử | 36 test | 41 test (thêm 5 test cho khống chế chi vượt số dư tiền mặt/TKNH, sửa loại trừ bản ghi, thẻ tín dụng, giảm/xóa khoản nạp) |
| Tài liệu | Chỉ ghi kiểm tra cho `Rút tiền về Nguồn tiền` | Cập nhật `specs/spec-menu-chi-tieu.md` và `docs/3.quanlychitieu.md` |

## 4. Lưu ý dữ liệu hiện tại

Tháng 2026/12 đang có `CHI TIÊU TKNH` = 6.011.300 ₫ lớn hơn `TIỀN TKNH ĐÃ NẠP` = 6.000.000 ₫ (chênh −11.300 ₫, phát sinh từ bản ghi 2026-12-31 `abc` 600.000 ₫). Quy tắc mới không tự sửa dữ liệu cũ: mọi khoản chi TKNH mới sẽ bị chặn cho tới khi điều chỉnh bản ghi `abc`, thêm khoản nạp TKNH hoặc giảm chi TKNH về trong số dư.
