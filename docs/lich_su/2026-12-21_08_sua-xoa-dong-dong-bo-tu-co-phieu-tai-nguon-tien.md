# Thêm sửa/xóa dòng đồng bộ Từ Cổ Phiếu tại Nguồn tiền, đồng bộ ngược và kiểm tra tiền mặt

- **Thời gian:** 2026-12-21 09:57
- **Loại:** Điều chỉnh UI / Bổ sung chức năng / Đồng bộ dữ liệu
- **Tệp liên quan:** `cash.py`, `static/cashflow.js`, `templates/quanlydongtien.html`, `templates/sodautu.html`, `tests/test_rut_tien_co_phieu.py`, `specs/spec-menu-nguon-tien.md`
- **Trạng thái:** Hoàn tất

## Yêu cầu (nguyên văn)

> thêm chức năng sửa , xóa, nếu user thao tác 2 chức năng ngày thì đồng thời cập nhậ dữ liệu qua cổ phiếu, phải kiểm tra số tiền mặt còn đủ để sửa xóa hay không nhé

## 1. Nội dung trước khi sửa

Dòng Nạp tiền `Từ Cổ Phiếu` (sinh từ Rút tiền Cổ phiếu) ở menu Nguồn tiền chỉ xem, cột Thao tác để trống; backend chặn sửa/xóa.

`static/cashflow.js`:

```javascript
    if (r.origin === 'investment') {
      // Dòng đồng bộ từ Sổ đầu tư chỉ xem tại Nguồn tiền, không có thao tác.
      html += '<td class="ta-c"></td>';
    } else {
      html += '<td class="ta-c"><div class="actions">...nút xem/sửa/xóa...</div></td>';
    }
```

`cash.py`:

```python
def xoa_giao_dich(ma: str) -> None:
    ...
    if _la_dong_tu_so_dau_tu(ma):
        raise PermissionError("Giao dịch này sinh từ Sổ đầu tư, chỉ xóa được tại Sổ giao dịch.")
```

```python
def sua_giao_dich(ma: str, du: dict) -> dict:
    ...
    if _la_dong_tu_so_dau_tu(ma):
        raise PermissionError("Giao dịch này sinh từ Sổ đầu tư, chỉ sửa được tại Sổ giao dịch.")
```

## 2. Nội dung sau khi sửa

### 2.1. Giao diện Nguồn tiền (`static/cashflow.js`)

- Hiển thị đủ 3 nút **xem chi tiết / sửa / xóa** cho mọi dòng, kể cả dòng đồng bộ; thêm nhãn phụ `Từ Cổ phiếu` dưới cột Hành động.
- Khi sửa dòng đồng bộ: khóa Hành động = `Nạp tiền`, khóa Nguồn gốc tiền = `Từ Cổ Phiếu`, chỉ cho sửa Ngày giao dịch / Số tiền / Ghi chú; hiển thị dòng ghi chú giải thích sẽ đồng bộ sang Cổ phiếu.
- Hộp xác nhận xóa dòng đồng bộ ghi rõ giao dịch Rút tiền Cổ phiếu liên kết cũng bị xóa và tiền được hoàn lại số dư kênh Cổ phiếu.

```javascript
    html += '<td><span class="action-tag">' + esc(r.flow_label) + '</span>' +
      (r.origin === 'expense'
        ? '<div class="action-sub">Từ Quản lý chi tiêu</div>'
        : (r.origin === 'investment'
          ? '<div class="action-sub">Từ Cổ phiếu</div>'
          : (r.sync_to_expense ? '<div class="action-sub">Đã đồng bộ chi tiêu</div>' : ''))) +
      '</td>';
    ...
    html += '<td class="ta-c"><div class="actions">' +
      '<button class="icon-btn icon-btn--sm cash-expand-btn" type="button" data-xem="' + esc(r.id) + '" ...>...</button>' +
      '<button class="icon-btn icon-btn--sm" type="button" data-sua="' + esc(r.id) + '" title="Sửa giao dịch">...</button>' +
      '<button class="icon-btn icon-btn--sm icon-btn--danger" type="button" data-xoa="' + esc(r.id) + '" title="Xóa giao dịch">...</button>' +
      '</div></td>';
```

```javascript
    if (r.origin === 'investment' && r.category === 'Tiền mặt' && r.action === 'Nạp tiền') {
      action.value = 'Nạp tiền';
      action.disabled = true;
      source.value = r.source || '';
      source.disabled = true;
      purpose.disabled = true;
      var ghiChuDongBo = document.createElement('div');
      ghiChuDongBo.className = 'field';
      ghiChuDongBo.style.gridColumn = '1 / -1';
      ghiChuDongBo.innerHTML = '<div class="detail-readonly">Khoản nạp đồng bộ từ Rút tiền Cổ phiếu — sửa ngày, số tiền hoặc ghi chú sẽ cập nhật luôn giao dịch Rút tiền bên Cổ phiếu.</div>';
      form.appendChild(ghiChuDongBo);
    }
```

```javascript
    } else if (r.origin === 'investment' && r.category === 'Tiền mặt' && r.action === 'Nạp tiền') {
      phu = '<br><span class="muted">Giao dịch Rút tiền Cổ phiếu liên kết cũng sẽ bị xóa và số tiền được hoàn lại số dư kênh Cổ phiếu.</span>';
    } else if (r.sync_to_expense) {
```

### 2.2. Backend Nguồn tiền (`cash.py`)

- Thêm `NGUON_GOC_TU_CO_PHIEU = "Từ Cổ Phiếu"`, `MUC_DICH_KENH`, `_dong_co_phieu_lien_ket()`, `_so_du_tien_mat_co_phieu()`, `_so_du_nguon_tien_sau()`.
- `api_sua`: dòng đồng bộ luôn bị ép `action = Nạp tiền`, `source_origin = Từ Cổ Phiếu`, `withdraw_purpose = ""`.
- `sua_giao_dich`: dòng đồng bộ được sửa; trước khi ghi kiểm tra:
  - Số tiền mới **không vượt số tiền mặt còn lại của kênh Cổ phiếu** (tính từ Sổ đầu tư, loại trừ chính dòng Rút tiền Cổ phiếu đang sửa).
  - Số dư Nguồn tiền sau khi thay dòng nạp này không được âm (không nhỏ hơn tổng đã rút).
  - Ghi đồng bộ sang dòng `Cổ phiếu / Rút tiền`: `tx_date`, `total_amount`, `note`, `detail_summary` (`Rút tiền {amount} ₫ · Từ Cổ Phiếu`), `updated_at`; cập nhật cả metadata `cash_flow_transactions`.
- `xoa_giao_dich`: dòng đồng bộ được xóa; trước khi xóa kiểm tra số dư Nguồn tiền sau khi bỏ khoản nạp không được âm; xóa metadata `cash_flow_transactions`, dòng `Cổ phiếu / Rút tiền` liên kết và dòng `Tiền mặt / Nạp tiền`.
- `api_xoa` bắt thêm `ValueError` trả mã 400 kèm thông báo lỗi.

```python
        if _la_dong_tu_so_dau_tu(ma):
            payload["action"] = "Nạp tiền"
            payload["source_origin"] = NGUON_GOC_TU_CO_PHIEU
            payload["withdraw_purpose"] = ""
```

```python
    if dong_sync:
        so_du_cp = _so_du_tien_mat_co_phieu(
            str(cp_row.get("id")) if cp_row else None
        )
        if du["amount"] > so_du_cp:
            raise ValueError(
                "Số tiền rút vượt số tiền mặt còn lại của kênh Cổ phiếu "
                f"{_tien(so_du_cp)} ₫."
            )
        ...
        so_du_sau = _so_du_nguon_tien_sau(rows_cash, ma, du["amount"])
        if so_du_sau < 0:
            raise ValueError(
                "Không thể sửa: số tiền còn lại của Nguồn tiền không đủ "
                f"(thiếu {_tien(abs(so_du_sau))} ₫ sau khi đổi khoản nạp này)."
            )
```

```python
    if dong_sync:
        if cp_row:
            supabase.table(BANG_DAU_TU).update(
                {
                    "tx_date": du["tx_date"],
                    "total_amount": du["amount"],
                    "note": du["note"],
                    "detail_summary": "Rút tiền " + _tien(du["amount"]) + " ₫ · " + NGUON_GOC_TU_CO_PHIEU,
                    "updated_at": now,
                }
            ).eq("id", cp_row.get("id")).execute()
        return {...}
```

```python
    if dong_sync:
        ...
        so_du_sau = _so_du_nguon_tien_sau(rows_cash, ma)
        if so_du_sau < 0:
            raise ValueError(
                "Không thể xóa: số tiền còn lại của Nguồn tiền không đủ "
                f"(thiếu {_tien(abs(so_du_sau))} ₫ sau khi bỏ khoản nạp này)."
            )
        supabase.table(BANG_DONG_TIEN).delete().eq("id", ma).execute()
        supabase.table(BANG_DAU_TU).delete().eq(
            "linked_cash_flow_id", ma
        ).eq("category", "Cổ phiếu").eq("action", "Rút tiền").execute()
        res = supabase.table(BANG_DAU_TU).delete().eq("id", ma).execute()
        if not res.data:
            raise LookupError("Không xóa được giao dịch.")
        return
```

### 2.3. Template

`templates/quanlydongtien.html`:

```html
<script src="{{ url_for('static', filename='cashflow.js') }}?v=202612210957"></script>
```

`templates/sodautu.html`:

```html
data-src="{{ url_for('cash.trang_chu') }}?embed=1&v=202612210957"></iframe>
```

## 3. Kiểm chứng

- Thêm 4 test vào `tests/test_rut_tien_co_phieu.py`: sửa đồng bộ sang Cổ phiếu + chặn vượt số tiền mặt; sửa chặn khi số dư Nguồn tiền không đủ; xóa gỡ metadata + dòng Cổ phiếu liên kết; xóa chặn khi số dư Nguồn tiền không đủ.
- `py_compile cash.py` và `node --check static/cashflow.js` không lỗi.
- `.\\WPy64-3.13.12.0\\python\\python.exe -m unittest discover -s tests` — 26/26 test đạt.
- Cập nhật `specs/spec-menu-nguon-tien.md` FR-014.
