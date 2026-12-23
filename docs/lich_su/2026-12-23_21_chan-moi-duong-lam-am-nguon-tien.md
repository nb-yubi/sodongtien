# Chặn mọi đường làm Nguồn tiền bị âm

- **Thời gian:** 2026-12-23 11:43
- **Loại:** Sửa lỗi / Điều chỉnh UI
- **Tệp liên quan:** `chitieu.py`, `cash.py`, `sodautu.py`, `static/ledger.js`, `templates/sodautu.html`, `tests/test_expense_reference_data.py`, `tests/test_rut_tien_co_phieu.py`, `specs/spec-menu-nguon-tien.md`
- **Trạng thái:** Hoàn tất

## Yêu cầu (nguyên văn)

> nguồn tiền lại bị âm, bạn kiểm tra kỹ lại nhé

## 1. Nguyên nhân lần này

- 11:38:13 thêm khoản Rút tiền 100.000 ₫ (mục đích `Đầu Tư Cổ Phiếu`) từ Sổ đầu tư — lúc đó Nguồn tiền có 100.000 ₫ (từ chi tiêu "tét" 100.000 ₫) nên hợp lệ, số dư về 0.
- 11:38:28 sửa khoản chi tiêu "tét" (`Rút tiền về Nguồn tiền`) từ 100.000 ₫ xuống 50.000 ₫ → dòng Nạp tiền đồng bộ ở Nguồn tiền giảm còn 50.000 ₫ → Nguồn tiền âm −50.000 ₫.
- Chưa có kiểm tra khi giảm/xóa khoản `Rút tiền về Nguồn tiền` ở Chi tiêu; đồng thời còn các đường khác có thể làm âm: sửa giảm `Nạp tiền` ở Nguồn tiền hoặc Sổ đầu tư, sửa/xóa dòng đồng bộ từ Chi tiêu tại Sổ đầu tư/Nguồn tiền.

## 2. Nội dung sau khi sửa

### 2.1. `chitieu.py`

Thêm `_so_du_nguon_tien()` và `kiem_tra_nguon_tien_khi_sua()`; gọi trong `api_sua()` (trước khi cập nhật) và `api_xoa()` (trước khi xóa). Nếu giảm/xóa/đổi danh mục khoản `Rút tiền về Nguồn tiền` mà số dư Nguồn tiền sau thay đổi âm thì trả lỗi 400:

```python
def _so_du_nguon_tien(loai_tru_id: str | None = None) -> float:
    """Số dư Nguồn tiền = tổng Nạp tiền − tổng Rút tiền kênh Tiền mặt, bỏ dòng đồng bộ của chi tiêu đang xét."""
    res = (
        supabase.table(BANG_DAU_TU)
        .select("id,linked_expense_id,category,action,total_amount")
        .eq("category", "Tiền mặt")
        .execute()
    )
    nap = 0.0
    rut = 0.0
    for r in res.data or []:
        if loai_tru_id and (
            str(r.get("id") or "") == str(loai_tru_id)
            or str(r.get("linked_expense_id") or "") == str(loai_tru_id)
        ):
            continue
        act = (r.get("action") or "").strip()
        amount = _so(r.get("total_amount"))
        if act == "Nạp tiền":
            nap += amount
        elif act == "Rút tiền":
            rut += amount
    return nap - rut


def kiem_tra_nguon_tien_khi_sua(cu: dict | None, moi: dict | None) -> None:
    """Chặn giảm/xóa khoản Rút tiền về Nguồn tiền nếu làm số dư Nguồn tiền bị âm."""
    ma = str((cu or {}).get("id") or (moi or {}).get("id") or "")
    cu_rut = bool(cu) and (cu.get("category") or "").strip() == DANH_MUC_RUT_NGUON
    moi_rut = bool(moi) and (moi.get("category") or "").strip() == DANH_MUC_RUT_NGUON
    if not cu_rut and not moi_rut:
        return
    old_contrib = _so(cu.get("amount")) if cu_rut else 0.0
    new_contrib = _so(moi.get("amount")) if moi_rut else 0.0
    if new_contrib >= old_contrib:
        return
    try:
        so_du_khong_tinh_dong_nay = _so_du_nguon_tien(ma or None)
    except Exception as e:
        raise RuntimeError("Không kiểm tra được số dư Nguồn tiền.") from e
    hien_tai = so_du_khong_tinh_dong_nay + old_contrib
    sau = so_du_khong_tinh_dong_nay + new_contrib
    if sau < 0 and sau < hien_tai:
        raise ValueError(
            "Không thể giảm/xóa khoản Rút tiền về Nguồn tiền vì Nguồn tiền đã có khoản rút vượt quá số tiền nạp "
            f"(số dư sau thay đổi: {sau:,.0f} ₫). Hãy giảm hoặc xóa khoản rút ở Nguồn tiền trước.".replace(",", ".")
        )
```

### 2.2. `cash.py`

- `chuan_bi_ghi()`: khi sửa `Nạp tiền` cũng kiểm tra số dư sau thay đổi không âm; dùng `_so_du_nguon_tien_sau()` (không kẹp về 0):

```python
    if action == "Rút tiền" or (d.get("id") or "").strip():
        try:
            res = (
                supabase.table(BANG_DAU_TU)
                .select("id,category,action,total_amount")
                .eq("category", TIEN_MAT)
                .execute()
            )
            so_con_lai = _so_du_nguon_tien_sau(
                res.data or [], (d.get("id") or "").strip() or None
            )
        except Exception as e:
            raise RuntimeError("Không kiểm tra được số tiền còn lại.") from e
        if action == "Rút tiền" and amount > so_con_lai:
            raise ValueError(
                f"Số tiền rút vượt số tiền đã nạp. Số tiền còn lại là {_so(so_con_lai):,.0f} ₫.".replace(",", ".")
            )
        if action == "Nạp tiền" and so_con_lai + amount < 0:
            so_sau = f"{so_con_lai + amount:,.0f}".replace(",", ".")
            raise ValueError(
                "Không thể giảm số tiền nạp vì Nguồn tiền sẽ bị âm "
                f"(số dư sau thay đổi: {so_sau} ₫). Hãy giảm hoặc xóa khoản rút trước."
            )
```

- `xoa_giao_dich()` và `sua_giao_dich()`: chặn sửa/xóa dòng có `linked_expense_id` (đồng bộ từ Chi tiêu).

### 2.3. `sodautu.py`

- `chuan_bi_ghi()` nhánh `Tiền mặt`: khi sửa `Nạp tiền` kiểm tra số dư sau thay đổi không âm (bổ sung cạnh kiểm tra `Rút tiền`).
- `api_sua()` / `api_xoa()`: chặn sửa/xóa dòng có `linked_expense_id`, báo chỉ thao tác tại menu Chi tiêu.

### 2.4. `static/ledger.js` (ẩn Sửa/Xóa dòng đồng bộ từ Chi tiêu)

Trước:

```javascript
        (r.tu_rut_co_phieu ? '' : '<button class="icon-btn icon-btn--sm" type="button" data-sua="' + esc(r.id) + '" title="Sửa giao dịch">' +
          '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><use href="#i-edit"></use></svg></button>') +
        '<button class="icon-btn icon-btn--sm icon-btn--danger" type="button" data-xoa="' + esc(r.id) + '" title="Xóa giao dịch">' +
          '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><use href="#i-trash"></use></svg></button>' +
        '</div></td>';
```

Sau:

```javascript
        (r.tu_rut_co_phieu || r.linked_expense_id ? '' : '<button class="icon-btn icon-btn--sm" type="button" data-sua="' + esc(r.id) + '" title="Sửa giao dịch">' +
          '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><use href="#i-edit"></use></svg></button>') +
        (r.linked_expense_id ? '' : '<button class="icon-btn icon-btn--sm icon-btn--danger" type="button" data-xoa="' + esc(r.id) + '" title="Xóa giao dịch">' +
          '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><use href="#i-trash"></use></svg></button>') +
        '</div></td>';
```

Version: `ledger.js?v=202612231144` trong `templates/sodautu.html`.

## 3. Sửa dữ liệu hiện có

Đưa khoản chi tiêu "tét" (`Rút tiền về Nguồn tiền`) về mức 100.000 ₫ (trạng thái hợp lệ trước khi bị sửa xuống 50.000 ₫) và đồng bộ lại dòng Nạp tiền tương ứng trong `investment_transactions`. Kết quả:

| Ngày | Hành động | Số tiền | Nguồn |
|---|---|---:|---|
| 2026-12-19 | Nạp tiền | 1.000.000 ₫ | Từ Tiền lương |
| 2026-12-21 | Rút tiền | 1.000.000 ₫ | Chi tiêu |
| 2026-12-23 | Nạp tiền | 100.000 ₫ | Tài khoản ngân hàng (đồng bộ từ chi tiêu "tét") |
| 2026-12-23 | Rút tiền | 100.000 ₫ | Đầu Tư Cổ Phiếu |

- Số dư Nguồn tiền: **0 ₫**. Tiền mặt kênh Cổ phiếu: 100.000 ₫.

## 4. Kiểm chứng

- Thêm test: `test_expense_reduction_blocked_when_source_money_would_go_negative`, `test_source_money_balance_excludes_synced_expense_row`, `test_edit_deposit_cannot_make_source_money_negative`; bổ sung test sửa `Nạp tiền` ở `sodautu`.
- `python -m unittest discover -s tests`: 34/34 test đạt.
- `node --check static/ledger.js`, `static/expense.js`, `static/cashflow.js`: sạch.
- Khởi động lại server `app.py` (PID 15072, 11:42:57).

## 5. Ghi chú / việc còn lại

- Tải lại trang (Ctrl+F5) để nhận JS mới.
- Các trường hợp đã bị chặn: giảm/xóa/đổi danh mục khoản `Rút tiền về Nguồn tiền` ở Chi tiêu nếu làm Nguồn tiền âm; thêm/sửa khoản rút vượt số đã nạp ở Nguồn tiền và Sổ đầu tư; giảm `Nạp tiền` ở Nguồn tiền/Sổ đầu tư nếu làm âm; sửa/xóa dòng đồng bộ từ Chi tiêu tại Nguồn tiền/Sổ đầu tư.
