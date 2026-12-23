# Kiểm tra số dư Nguồn tiền bị âm

- **Thời gian:** 2026-12-23 11:27
- **Loại:** Kiểm tra lỗi / Chặn rút vượt số tiền đã nạp
- **Tệp liên quan:** `sodautu.py`, `tests/test_rut_tien_co_phieu.py`, `specs/spec-menu-nguon-tien.md`
- **Trạng thái:** Hoàn tất phần chặn lỗi; dữ liệu hiện có cần người dùng xử lý

## Yêu cầu (nguyên văn)

> bạn kiểm tra xem sao số tiền này bị âm

## 1. Nguyên nhân

KPI **Số tiền còn lại** ở Nguồn tiền = tổng Nạp tiền − tổng Rút tiền của các dòng đang hiển thị:

| Ngày | Hành động | Số tiền | Nguồn |
|---|---|---:|---|
| 2026-12-19 | Nạp tiền | 1.000.000 ₫ | Từ Tiền lương |
| 2026-12-21 | Rút tiền | 1.000.000 ₫ | Chi tiêu |
| 2026-12-23 | Nạp tiền | 100.000 ₫ | Từ Quản Lý Chi Tiêu (đồng bộ từ chi tiêu "tét") |
| 2026-12-23 11:17 | Rút tiền | 500.000 ₫ | Đầu Tư Cổ Phiếu |

- Tổng nạp: 1.100.000 ₫; tổng rút: 1.500.000 ₫ → còn lại **−400.000 ₫**.
- Khoản rút 500.000 ₫ được thêm từ Sổ đầu tư (kênh Tiền mặt) lúc 11:17, sau khoản nạp 100.000 ₫ nên số khả dụng lúc đó chỉ còn 100.000 ₫.
- Nguồn tiền đã có kiểm tra chặn rút vượt số đã nạp, nhưng luồng thêm/sửa dòng `Tiền mặt` / `Rút tiền` từ Sổ đầu tư (`sodautu.py`) chưa có kiểm tra này.

## 2. Thay đổi sau khi sửa

`sodautu.py` — thêm hàm tính số dư Nguồn tiền và chặn khi lưu `Tiền mặt` / `Rút tiền`:

```python
def doc_so_du_nguon_tien(loai_tru_ma: str | None = None) -> float:
    """Số tiền còn lại của Nguồn tiền = tổng Nạp tiền − tổng Rút tiền kênh Tiền mặt."""
    res = (
        supabase.table(BANG)
        .select("id,category,action,total_amount")
        .eq("category", "Tiền mặt")
        .execute()
    )
    nap = 0.0
    rut = 0.0
    for row in res.data or []:
        if loai_tru_ma and str(row.get("id") or "") == str(loai_tru_ma):
            continue
        act = (row.get("action") or "").strip()
        amount = _so(row.get("total_amount")) or 0.0
        if act == "Nạp tiền":
            nap += amount
        elif act == "Rút tiền":
            rut += amount
    return nap - rut
```

Trong `chuan_bi_ghi()` nhánh `Tiền mặt`:

```python
    # --- Nhóm Tiền mặt ---
    else:
        tong = _so(d.get("total_amount")) or 0
        if act == "Rút tiền":
            if tong <= 0:
                raise ValueError("Số tiền rút phải lớn hơn 0.")
            try:
                so_du_nguon_tien = doc_so_du_nguon_tien(ma_loai_tru)
            except Exception as e:
                raise RuntimeError(
                    "Không kiểm tra được số tiền còn lại của Nguồn tiền."
                ) from e
            if tong > so_du_nguon_tien:
                raise ValueError(
                    "Số tiền rút vượt số tiền đã nạp. Số tiền còn lại là "
                    f"{_tien(so_du_nguon_tien)} ₫."
                )
        row.update(
            cash_source=(d.get("cash_source") or "").strip() or None,
            cash_purpose=(d.get("cash_purpose") or "").strip() or None,
            total_amount=tong,
        )
```

- Thêm test `test_cash_withdraw_checks_source_money_balance` trong `tests/test_rut_tien_co_phieu.py`.
- Cập nhật `specs/spec-menu-nguon-tien.md` FR-004: kiểm tra rút vượt áp dụng cả khi thêm/sửa từ Sổ đầu tư.

## 3. Kiểm chứng

- `python -m unittest discover -s tests`: 31/31 test đạt.
- `node --check static/expense.js`, `node --check static/cashflow.js`: sạch.
- Đã khởi động lại server `app.py` (PID 10100, 11:27:10).

## 4. Ghi chú / việc còn lại

- Số âm hiện tại sẽ hết khi xử lý dòng `Rút tiền` 500.000 ₫ ngày 2026-12-23 (mục đích `Đầu Tư Cổ Phiếu`) đã lưu trước khi có kiểm tra — xóa hoặc sửa lại số tiền cho phù hợp; sau đó số còn lại sẽ là 100.000 ₫.
