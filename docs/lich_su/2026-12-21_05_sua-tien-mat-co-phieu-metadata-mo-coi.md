# Sửa thẻ Tiền mặt Cổ phiếu tính sai do metadata dồn tiền mồ côi

- **Thời gian:** 2026-12-21 09:25
- **Loại:** Sửa dữ liệu / Điều chỉnh UI
- **Tệp liên quan:** `sodautu.py`, `tests/test_expense_reference_data.py`, `tests/test_rut_tien_co_phieu.py`, `specs/spec-menu-co-phieu.md`
- **Trạng thái:** Hoàn tất

## Yêu cầu (nguyên văn)

> nguồn tiền tôi rút ra 4 triệu nhưng sao menu cổ phiếu chỉ còn lại 3980000

## 1. Nội dung trước khi sửa

`doc_so_du_tien_mat_theo_kenh()` cộng số tiền rút cho từng kênh từ metadata `cash_flow_transactions` (`flow_type = withdraw`) rồi mới trừ các dòng Cổ phiếu `Rút tiền` trong `investment_transactions`.

Trong dữ liệu thực tế còn một bản ghi metadata mồ côi `withdraw 10.000 ₫` (không còn dòng `investment_transactions` tương ứng) nên số dư bị cộng nhầm:

- Nguồn tiền rút cho `Đầu Tư Cổ Phiếu`: `4.000.000 + 10.000` (metadata mồ côi) = `4.010.000 ₫`
- Trừ dòng Cổ phiếu `Rút tiền` `30.000 ₫` → thẻ Tiền mặt hiển thị `3.980.000 ₫`.

Thêm vào đó, xóa/sửa dòng Tiền mặt `Nạp tiền` sinh từ Rút tiền Cổ phiếu ngay trong Sổ đầu tư không bị chặn, có thể làm mất dòng đồng bộ và để lại dữ liệu lệch.

```python
def doc_so_du_tien_mat_theo_kenh(loai_tru_ma: str | None = None) -> dict[str, float]:
    """Tính số tiền mặt riêng của từng kênh đầu tư."""
    so_du = {kenh: 0.0 for kenh in MUC_DICH_KENH.values()}

    try:
        res = supabase.table("cash_flow_transactions").select(
            "flow_type,source_account,amount"
        ).execute()
        for row in res.data or []:
            if (row.get("flow_type") or "").strip() != "withdraw":
                continue
            kenh = MUC_DICH_KENH.get((row.get("source_account") or "").strip())
            if kenh:
                so_du[kenh] += float(row.get("amount") or 0)
    except Exception:
        pass
    ...
```

## 2. Nội dung sau khi sửa

- Tính số tiền mặt từng kênh trực tiếp từ `investment_transactions` (nguồn dữ liệu hiển thị ở menu Nguồn tiền):
  - Cộng các dòng `category = Tiền mặt`, `action = Rút tiền` theo `cash_purpose` ánh xạ sang kênh đích.
  - Trừ các dòng `Cổ phiếu` `Rút tiền`.
  - Trừ các giao dịch dùng tiền mặt (`use_cash`) khi cột tồn tại.
- Không còn đọc `cash_flow_transactions` để tính số dư kênh nên bản ghi metadata mồ côi không ảnh hưởng.
- Chặn sửa/xóa tại Sổ đầu tư đối với dòng Tiền mặt `Nạp tiền` sinh từ Rút tiền Cổ phiếu, yêu cầu thao tác ở menu Cổ phiếu.

```python
def doc_so_du_tien_mat_theo_kenh(loai_tru_ma: str | None = None) -> dict[str, float]:
    """Tính số tiền mặt riêng của từng kênh đầu tư từ chính Sổ đầu tư."""
    so_du = {kenh: 0.0 for kenh in MUC_DICH_KENH.values()}

    try:
        co_cash = co_use_cash()
        cot = "id,category,action,total_amount,cash_source,cash_purpose"
        if co_cash:
            cot += ",use_cash"
        res = supabase.table(BANG).select(cot).execute()
        for row in res.data or []:
            if loai_tru_ma and str(row.get("id") or "") == str(loai_tru_ma):
                continue
            kenh = (row.get("category") or "").strip()
            act = (row.get("action") or "").strip()
            if kenh == "Tiền mặt" and act == "Rút tiền":
                muc_dich = (
                    row.get("cash_purpose") or row.get("cash_source") or ""
                ).strip()
                kenh_dich = MUC_DICH_KENH.get(muc_dich)
                if kenh_dich:
                    so_du[kenh_dich] += float(row.get("total_amount") or 0)
                continue
            if kenh not in so_du:
                continue
            if kenh == "Cổ phiếu" and act == "Rút tiền":
                so_du[kenh] = max(
                    0.0,
                    so_du[kenh] - float(row.get("total_amount") or 0),
                )
                continue
            if not co_cash or not bool(row.get("use_cash")):
                continue
            if act in ("Mua", "Gửi mới", "Nạp tiền", "Tái đầu tư"):
                so_du[kenh] = max(
                    0.0,
                    so_du[kenh] - float(row.get("total_amount") or 0),
                )
    except Exception:
        pass

    return so_du
```

```python
def _la_dong_tien_mat_sinh_tu_rut_co_phieu(ma: str) -> bool:
    """Dòng Tiền mặt có phải bản đồng bộ của Rút tiền Cổ phiếu không."""
    try:
        res = (
            supabase.table(BANG)
            .select("id")
            .eq("linked_cash_flow_id", ma)
            .eq("category", "Cổ phiếu")
            .eq("action", "Rút tiền")
            .limit(1)
            .execute()
        )
        return bool(res.data)
    except Exception:
        return False
```

## 3. Kết quả với dữ liệu hiện tại

- Nguồn tiền rút cho `Đầu Tư Cổ Phiếu`: `4.000.000 ₫` (bỏ qua metadata mồ côi `10.000 ₫`).
- Trừ dòng Cổ phiếu `Rút tiền` ngày 2026/12/21: `30.000 ₫`.
- Thẻ **Tiền mặt** Cổ phiếu hiển thị: **3.970.000 ₫** (`4.000.000 − 30.000`).

## 4. Kiểm chứng

- Cập nhật test `test_channel_cash_balances_use_purpose_allocations`, thêm `test_channel_balance_ignores_orphan_cash_flow_metadata`.
- `.\\WPy64-3.13.12.0\\python\\python.exe -m unittest discover -s tests` — 22/22 test đạt.
- `.\\WPy64-3.13.12.0\\python\\python.exe -m py_compile sodautu.py tests\\test_rut_tien_co_phieu.py tests\\test_expense_reference_data.py` — không lỗi.
