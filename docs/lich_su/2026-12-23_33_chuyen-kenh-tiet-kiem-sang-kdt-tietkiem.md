# Chuyển nốt phần riêng kênh Tiết kiệm sang kdt_tietkiem.py

- **Thời gian:** 2026-12-23 22:25
- **Loại:** Refactor mã nguồn (không thay đổi URL/giao diện)
- **Tệp liên quan:** `kdt_tietkiem.py`, `sodautu.py`, `docs/quanhe__menu_table_file.md`
- **Trạng thái:** Hoàn tất

## Yêu cầu (nguyên văn)

> kdt_tietkiem bạn cũng làm như vậy giúp tôi

## Nội dung trước khi sửa

Sau lần tách trước, phần lớn nghiệp vụ Tiết kiệm đã nằm ở `kdt_tietkiem.py`, nhưng `sodautu.py` vẫn còn giữ:

- Route cập nhật lãi thực lãnh `PATCH /api/records/<ma>/actual-interest`.
- Logic dò các cột tuỳ chọn (`actual_interest`, `due_date`, `settlement_status`, `settlement_date`) và cache `_co_*`.
- Gọi trực tiếp `kdt_tietkiem.cap_nhat_lai_thuc_lanh(supabase, ma, payload)` và `_chuan_hoa_doc(record)` trong handler route.

Đoạn mã cũ trong `sodautu.py`:

```python
# --- Dò cột tuỳ chọn (chỉ dò 1 lần) ---
_co_actual_interest: bool | None = None
_co_due_date: bool | None = None
_co_settlement_status: bool | None = None
_co_settlement_date: bool | None = None


def co_actual_interest() -> bool:
    """Cột actual_interest có tồn tại không (xem db/them_cot_actual_interest.sql)."""
    global _co_actual_interest
    if _co_actual_interest is None:
        try:
            supabase.table(BANG).select("actual_interest").limit(1).execute()
            _co_actual_interest = True
        except Exception:
            _co_actual_interest = False
    return _co_actual_interest


def co_due_date() -> bool:
    global _co_due_date
    if _co_due_date is None:
        try:
            supabase.table(BANG).select("due_date").limit(1).execute()
            _co_due_date = True
        except Exception:
            _co_due_date = False
    return _co_due_date

# ... tương tự cho co_settlement_status, co_settlement_date
```

```python
@bp.route("/api/records/<ma>/actual-interest", methods=["PATCH"])
def api_sua_lai_thuc_lanh(ma: str):
    if not co_actual_interest():
        return jsonify({
            "ok": False,
            "error": "Cần chạy db/them_cot_actual_interest.sql rồi khởi động lại ứng dụng.",
        }), 503
    try:
        payload = request.get_json(silent=True) or {}
        record = kdt_tietkiem.cap_nhat_lai_thuc_lanh(supabase, ma, payload)
        if not record:
            return jsonify({"ok": False, "error": "Không tìm thấy giao dịch Tiết kiệm."}), 404
        return jsonify({"ok": True, "record": _chuan_hoa_doc(record)})
    except ValueError as e:
        return jsonify({"ok": False, "error": str(e)}), 400
    except Exception as e:
        return jsonify({"ok": False, "error": f"Không cập nhật được lãi thực lãnh: {e}"}), 500
```

## Nội dung sau khi sửa

`kdt_tietkiem.py` nhận thêm toàn bộ phần xử lý và route riêng còn lại của Tiết kiệm:

- Các hàm dò cột `co_actual_interest(supabase)`, `co_due_date(supabase)`, `co_settlement_status(supabase)`, `co_settlement_date(supabase)` cùng cache `_co_*` được chuyển sang `kdt_tietkiem.py` (nhận `supabase` từ nơi gọi).
- `dang_ky_route(bp, ...)` khai báo route `/api/records/<ma>/actual-interest` vào blueprint `sodautu` để giữ nguyên URL và endpoint `sodautu.api_sua_lai_thuc_lanh`.

Đoạn mã mới trong `kdt_tietkiem.py`:

```python
def co_actual_interest(supabase) -> bool:
    """Cột actual_interest có tồn tại không (xem db/them_cot_actual_interest.sql)."""
    global _co_actual_interest
    if _co_actual_interest is None:
        try:
            supabase.table(BANG).select("actual_interest").limit(1).execute()
            _co_actual_interest = True
        except Exception:
            _co_actual_interest = False
    return _co_actual_interest

# ... tương tự cho co_due_date, co_settlement_status, co_settlement_date
```

```python
def dang_ky_route(
    bp,
    *,
    lay_supabase,
    kiem_tra_co_actual_interest,
    chuan_hoa_doc,
) -> None:
    """Khai báo route cập nhật lãi thực lãnh, giữ nguyên URL /sodautu/..."""

    def api_sua_lai_thuc_lanh(ma: str):
        if not kiem_tra_co_actual_interest():
            return jsonify({
                "ok": False,
                "error": "Cần chạy db/them_cot_actual_interest.sql rồi khởi động lại ứng dụng.",
            }), 503
        try:
            payload = request.get_json(silent=True) or {}
            record = cap_nhat_lai_thuc_lanh(lay_supabase(), ma, payload)
            if not record:
                return jsonify({"ok": False, "error": "Không tìm thấy giao dịch Tiết kiệm."}), 404
            return jsonify({"ok": True, "record": chuan_hoa_doc(record)})
        except ValueError as e:
            return jsonify({"ok": False, "error": str(e)}), 400
        except Exception as e:
            return jsonify({"ok": False, "error": f"Không cập nhật được lãi thực lãnh: {e}"}), 500

    bp.add_url_rule(
        "/api/records/<ma>/actual-interest",
        endpoint="api_sua_lai_thuc_lanh",
        view_func=api_sua_lai_thuc_lanh,
        methods=["PATCH"],
    )
```

Trong `sodautu.py`, các hàm bọc tương thích vẫn giữ nguyên tên và uỷ quyền sang `kdt_tietkiem.py` với `supabase` hiện tại:

```python
def co_actual_interest() -> bool:
    """Cột actual_interest có tồn tại không (xem db/them_cot_actual_interest.sql)."""
    return kdt_tietkiem.co_actual_interest(supabase)

# ... tương tự cho co_due_date, co_settlement_status, co_settlement_date
```

```python
# Route riêng kênh Tiết kiệm (/api/records/<ma>/actual-interest) do
# kdt_tietkiem.py khai báo vào blueprint này để giữ nguyên URL/endpoint.
kdt_tietkiem.dang_ky_route(
    bp,
    lay_supabase=lambda: supabase,
    kiem_tra_co_actual_interest=lambda: co_actual_interest(),
    chuan_hoa_doc=lambda row: _chuan_hoa_doc(row),
)
```

## Thay đổi theo hạng mục

| Hạng mục | Trước | Sau |
|---|---|---|
| Route cập nhật lãi thực lãnh | Khai báo trong `sodautu.py` | Khai báo trong `kdt_tietkiem.py`, đăng ký vào blueprint `sodautu` |
| Dò cột mở rộng `actual_interest`, `due_date`, `settlement_status`, `settlement_date` | Hàm và cache trong `sodautu.py` | Hàm và cache trong `kdt_tietkiem.py`; `sodautu.py` giữ hàm bọc tương thích |
| Xử lý lãi thực lãnh | `sodautu.py` gọi trực tiếp `kdt_tietkiem` | `kdt_tietkiem.dang_ky_route()` xử lý toàn bộ handler |
| URL và endpoint `/sodautu/...` | `sodautu.*` | Giữ nguyên; `/api/records/<ma>/actual-interest` vẫn là `sodautu.api_sua_lai_thuc_lanh` |
| Giao diện, template, JS/CSS | Dùng chung | Không thay đổi |

## Kiểm chứng

- `python -m unittest discover -s tests`: 36/36 kiểm thử đạt.
- `python -m py_compile kdt_tietkiem.py kdt_cophieu.py sodautu.py app.py`: không lỗi cú pháp.
- Kiểm tra URL map của Flask (`app.py`): giữ nguyên 10 route `/sodautu/...` và endpoint `sodautu.*`, gồm `PATCH /sodautu/api/records/<ma>/actual-interest -> sodautu.api_sua_lai_thuc_lanh`.
- `git diff --check`: không phát hiện lỗi khoảng trắng.
