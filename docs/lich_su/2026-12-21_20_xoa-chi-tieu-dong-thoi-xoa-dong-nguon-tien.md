# Chi tiêu → Nguồn tiền: xóa khoản ở Chi tiêu thì xóa luôn dòng dữ liệu tương ứng bên Nguồn tiền

- **Thời gian:** 2026-12-21 21:08
- **Loại:** Sửa lỗi / Điều chỉnh logic đồng bộ
- **Tệp liên quan:** `chitieu.py`, `static/expense.js`, `static/ledger.js`, `templates/quanlychitieu.html`, `templates/sodautu.html`, `tests/test_rut_tien_co_phieu.py`, `docs/3.quanlychitieu.md`
- **Trạng thái:** Hoàn tất

## Yêu cầu (nguyên văn)

> khi chi tiêu đã xóa thì đồng thời xóa luôn dòng dữ liệu bên nguồn tiền

(Ảnh: màn hình **Quản lý chi tiêu** sau khi xóa khoản `Nạp tiền – Rút tiền cho Chi tiêu`; bên **Nguồn tiền** vẫn còn dòng `Rút ra – Chi tiêu`.)

## 1. Nội dung hiện tại (trước khi sửa)

`chitieu.py` — `api_xoa` chỉ xóa bản ghi chi tiêu và ghi nhận `cross_ledger_sync_dismissals` để không đồng bộ lại, nhưng không xóa dòng Nguồn tiền:

```python
@bp.route("/api/records/<ma>", methods=["DELETE"])
def api_xoa(ma: str):
    try:
        cu = supabase.table(BANG).select("*").eq("id", ma).execute().data or []
        res = supabase.table(BANG).delete().eq("id", ma).execute()
        if not res.data:
            return jsonify({"ok": False, "error": "Không tìm thấy giao dịch."}), 404

        if cu:
            r = cu[0]
            if r.get("record_type") == "transfer_invest":
                supabase.table(BANG_DAU_TU).delete().eq("id", ma).execute()
            if r.get("linked_cash_flow_id"):
                supabase.table(BANG_BO_QUA).upsert(
                    [
                        {
                            "source_ledger": "cash_flow",
                            "source_record_id": r["linked_cash_flow_id"],
                        }
                    ],
                    on_conflict="source_ledger,source_record_id",
                ).execute()

        return jsonify({"ok": True})
    except Exception as e:
        return jsonify({"ok": False, "error": f"Không xóa được: {e}"}), 500
```

`static/expense.js` — sau khi lưu/xóa không báo cho trang cha (Sổ đầu tư) nạp lại iframe Nguồn tiền; `static/ledger.js` chỉ nghe `source-money-changed`.

Dữ liệu thực tế lúc kiểm tra: bản ghi chi tiêu `Rút tiền cho Chi tiêu` đã bị xóa (có dòng trong `cross_ledger_sync_dismissals` với `source_record_id = e358b9a5-fbda-4322-b2ed-6a46b94d2800`), nhưng `investment_transactions` vẫn còn dòng `Rút tiền` 900.000 ₫ (id `e358...`) và `cash_flow_transactions` vẫn còn metadata tương ứng.

## 2. Nội dung sau khi sửa

`chitieu.py`:

```python
def _xoa_dong_nguon_tien_lien_ket(linked_cash_flow_id) -> None:
    """Chi tiêu -> Nguồn tiền: xóa dòng Nguồn tiền (Rút tiền) và metadata đã đồng bộ."""
    ma = str(linked_cash_flow_id or "").strip()
    if not ma:
        return
    try:
        supabase.table("cash_flow_transactions").delete().eq("id", ma).execute()
    except Exception as e:
        print("Không xóa được metadata Nguồn tiền liên kết:", e)
    try:
        supabase.table(BANG_DAU_TU).delete().eq("id", ma).eq(
            "category", "Tiền mặt"
        ).eq("action", "Rút tiền").execute()
    except Exception as e:
        print("Không xóa được dòng Nguồn tiền liên kết:", e)


def _don_dong_nguon_tien_da_xoa_o_chi_tieu() -> None:
    """Dọn dòng Nguồn tiền còn sót của các khoản đã xóa bên Chi tiêu."""
    try:
        da_xoa = list(_ma_bo_qua("cash_flow"))
        if not da_xoa:
            return
        supabase.table(BANG_DAU_TU).delete().in_("id", da_xoa).eq(
            "category", "Tiền mặt"
        ).eq("action", "Rút tiền").execute()
        supabase.table("cash_flow_transactions").delete().in_("id", da_xoa).execute()
    except Exception as e:
        print("Lỗi dọn dòng Nguồn tiền đã xóa ở Chi tiêu:", e)


def dong_bo_hai_chieu() -> None:
    _don_dong_nguon_tien_da_xoa_o_chi_tieu()
    _dong_bo_rut_dau_tu()
    _dong_bo_chuyen_dau_tu()
```

```python
def xoa_chi_tieu(ma: str) -> None:
    cu = supabase.table(BANG).select("*").eq("id", ma).execute().data or []
    res = supabase.table(BANG).delete().eq("id", ma).execute()
    if not res.data:
        raise LookupError("Không tìm thấy giao dịch.")

    if cu:
        r = cu[0]
        if r.get("record_type") == "transfer_invest":
            supabase.table(BANG_DAU_TU).delete().eq("id", ma).execute()
        if r.get("linked_cash_flow_id"):
            linked_id = str(r["linked_cash_flow_id"])
            _xoa_dong_nguon_tien_lien_ket(linked_id)
            supabase.table(BANG_BO_QUA).upsert(
                [
                    {
                        "source_ledger": "cash_flow",
                        "source_record_id": linked_id,
                    }
                ],
                on_conflict="source_ledger,source_record_id",
            ).execute()


@bp.route("/api/records/<ma>", methods=["DELETE"])
def api_xoa(ma: str):
    try:
        xoa_chi_tieu(ma)
        return jsonify({"ok": True})
    except LookupError as e:
        return jsonify({"ok": False, "error": str(e)}), 404
    except Exception as e:
        return jsonify({"ok": False, "error": f"Không xóa được: {e}"}), 500
```

`static/expense.js` — báo trang cha nạp lại Nguồn tiền sau khi lưu/xóa:

```js
  function baoThayDoiDuLieu() {
    try {
      if (window.parent && window.parent !== window) {
        window.parent.postMessage({ type: 'expense-changed' }, '*');
      }
    } catch (e) { /* bỏ qua */ }
  }
```

```js
      toast(laSua ? 'Đã cập nhật giao dịch.' : 'Đã thêm giao dịch <b>' + esc(du.title) + '</b>.', 'ok');
      dongDrawer();
      nap();
      baoThayDoiDuLieu();
```

```js
      toast('Đã xóa giao dịch.', 'ok');
      nap();
      baoThayDoiDuLieu();
```

`static/ledger.js`:

```js
    window.addEventListener('message', function (event) {
      if (!event.data) return;
      if (event.data.type === 'source-money-changed' || event.data.type === 'expense-changed') nap();
    });
```

`templates/quanlychitieu.html` / `templates/sodautu.html`:

```html
?v=202612212108
...
?embed=1&v=202612212108
...
<script src="{{ url_for('static', filename='ledger.js') }}?v=202612212108"></script>
```

`docs/3.quanlychitieu.md` — bổ sung mục 3.3 mô tả xóa giao dịch đồng bộ Supabase.

## 3. Thay đổi chi tiết

| Hạng mục | Trước | Sau |
|---|---|---|
| Xóa khoản chi tiêu có `linked_cash_flow_id` | Chỉ xóa `expense_transactions` + ghi `cross_ledger_sync_dismissals` | Xóa thêm `investment_transactions` (Tiền mặt/Rút tiền) và `cash_flow_transactions` cùng id |
| Dòng Nguồn tiền còn sót đã bị xóa từ trước | Vẫn hiển thị ở Nguồn tiền (vd. `e358...` 900.000 ₫) | Tự dọn khi nạp dữ liệu Chi tiêu (`_don_dong_nguon_tien_da_xoa_o_chi_tieu`) |
| Đồng bộ UI hai chiều | Chi tiêu nghe `refresh-expense`; Nguồn tiền → Sổ đầu tư nghe `source-money-changed` | Chi tiêu gửi thêm `expense-changed` → Sổ đầu tư `nap()` → tự refresh lại iframe Nguồn tiền |
| Dữ liệu hiện có | `e358...` 900.000 ₫ còn trong `investment_transactions` + `cash_flow_transactions`; metadata mồ côi `ae1feb...` | Đã dọn bằng `_don_dong_nguon_tien_da_xoa_o_chi_tieu()`; ngân sách Chi tiêu hiện tính từ Nguồn tiền = 0 ₫ |
| Test | 26 test | Bổ sung 2 test xóa đồng bộ và dọn dòng sót → 28/28 đạt |

## 4. Kiểm chứng

- `node --check static/expense.js` — không lỗi.
- `node --check static/ledger.js` — không lỗi.
- `.\WPy64-3.13.12.0\python\python.exe -m unittest discover -s tests` — 28/28 test đạt.
- Chạy `chitieu._don_dong_nguon_tien_da_xoa_o_chi_tieu()` trên DB thật: dòng `e358...` (Rút tiền/Chi tiêu) và metadata đã bị xóa; `investment_transactions` kênh Tiền mặt chỉ còn khoản `Nạp tiền` 1.000.000 ₫ ngày 2026-12-19; `tong_ngan_sach_chi_tieu = 0`.

## 5. Ghi chú / việc còn lại

- Khởi động lại `app.py` và tải lại trang (Ctrl+F5) để nhận `expense.js?v=202612212108` và `ledger.js?v=202612212108`.
