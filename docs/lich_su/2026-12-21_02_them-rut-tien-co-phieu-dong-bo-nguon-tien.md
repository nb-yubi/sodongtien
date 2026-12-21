# Thêm Rút tiền cho menu Cổ phiếu và đồng bộ sang Nguồn tiền

- **Thời gian:** 2026-12-21 08:10
- **Loại:** UI mới / Điều chỉnh UI / Dữ liệu
- **Tệp liên quan:** `sodautu.py`, `cash.py`, `static/ledger.js`, `templates/sodautu.html`, `tests/test_rut_tien_co_phieu.py`, `specs/spec-menu-co-phieu.md`, `specs/spec-menu-nguon-tien.md`
- **Trạng thái:** Hoàn tất

## Yêu cầu (nguyên văn)

> Thêm chức năng Rút tiền cho menu Kênh đầu tư > Cổ phiếu. Nguồn tiền rút phải tự động đồng bộ sang menu Nguồn tiền với loại Nguồn gốc tiền = "Từ Cổ Phiếu".

## 1. Nội dung hiện tại (trước khi sửa)

Menu Cổ phiếu chỉ có 3 hành động Mua, Bán, Cổ tức; số tiền mặt chưa đầu tư của kênh chỉ tăng khi Nguồn tiền rút với mục đích `Đầu Tư Cổ Phiếu` và giảm khi giao dịch mua dùng `use_cash`.

```python
HANH_DONG = {
    "Cổ phiếu": ["Mua", "Bán", "Cổ tức"],
    "Tiết kiệm": ["Gửi mới", "Rút gốc", "Nhận lãi"],
    "Chứng chỉ quỹ": ["Mua", "Bán", "Nhận lãi"],
    "Tự động sinh lời": ["Nạp tiền", "Rút tiền", "Nhận lãi", "Tái đầu tư"],
    "Tiền mặt": ["Nạp tiền", "Rút tiền", "Tái đầu tư"],
}
```

`static/ledger.js` — trường mã tài sản chưa có nhóm ẩn/hiện theo hành động, tổng tiền Cổ phiếu chỉ đọc cho Mua/Bán:

```javascript
html += truong(nhanTaiSan(cat), 'asset', {
  giaTri: r.asset || '', goiY: GOI_Y_TAI_SAN[cat] || 'FPT, Sổ TK ACB 12T…', mono: cat === 'Cổ phiếu'
});
```

```javascript
var cpMuaBan = (cat === 'Cổ phiếu' || cat === 'Chứng chỉ quỹ') && (act === 'Mua' || act === 'Bán');
var laCoTuc = cat === 'Cổ phiếu' && act === 'Cổ tức';
...
var bat = {
  'kenh-dau-tu': cat !== 'Tiết kiệm' && !(state.cat === 'Cổ phiếu' && cat === 'Cổ phiếu'),
  'lai-ky-vong': cat !== 'Tiết kiệm',
  'lai-du-tinh': cat === 'Tiết kiệm',
  'cp-sl': cpMuaBan || coTucCP,
  ...
  dungtien: (cat === 'Cổ phiếu' && !laCoTuc) || cat === 'Chứng chỉ quỹ' || cat === 'Tiết kiệm' || cat === 'Tự động sinh lời'
};
...
if (nhanTong) nhanTong.textContent = laCoTuc ? 'Tiền cổ tức nhận (VNĐ)' : 'Tổng tiền';
```

`cash.py` — không có dòng Nguồn tiền nào được đánh dấu sinh từ giao dịch Rút tiền Cổ phiếu; mọi giao dịch `Tiền mặt` `Nạp tiền` đều có origin `cash`; bước dọn dòng đồng bộ cũ xóa mọi dòng có `linked_cash_flow_id`.

`templates/sodautu.html` — phiên bản script cũ:

```html
<script src="{{ url_for('static', filename='ledger.js') }}?v=202612192204"></script>
...
data-src="{{ url_for('cash.trang_chu') }}?embed=1&v=202612191452"></iframe>
```

## 2. Nội dung sau khi sửa

- Thêm hành động `Rút tiền` vào danh mục hành động kênh Cổ phiếu (dùng cho cả form thêm/sửa và bộ lọc hành động).
- Khi chọn hành động `Rút tiền` ở Cổ phiếu, form chỉ hiện Ngày giao dịch, Hành động, `Số tiền rút (VNĐ)` và Ghi chú; ẩn mã tài sản, số lượng, giá, phí, giá vốn, cổ tức, lãi/kỳ vọng và ô trừ tiền mặt kênh.
- Backend kiểm tra số tiền rút > 0 và không vượt số tiền mặt còn lại của kênh Cổ phiếu; lưu dòng `investment_transactions` `category = Cổ phiếu`, `action = Rút tiền`, `use_cash = false`, đồng thời giảm số dư tiền mặt kênh Cổ phiếu.
- Tự động tạo dòng Nguồn tiền `category = Tiền mặt`, `action = Nạp tiền`, `cash_source = Từ Cổ Phiếu` kèm metadata `cash_flow_transactions` `flow_type = inflow`, `source_account = Từ Cổ Phiếu`; dòng này hiển thị ở menu Nguồn tiền với Nguồn gốc tiền `Từ Cổ Phiếu` và được đánh dấu `origin = investment` (chỉ xem, sửa/xóa tại Sổ đầu tư).
- Sửa/xóa giao dịch Rút tiền Cổ phiếu sẽ cập nhật/xóa dòng Nguồn tiền tương ứng; sửa/xóa giao dịch Nguồn tiền loại này bị chặn với thông báo thao tác tại Sổ giao dịch.
- Bước dọn dòng đồng bộ cũ giữ nguyên dòng Rút tiền Cổ phiếu hợp lệ; dòng Rút tiền Cổ phiếu không xuất hiện trực tiếp trong danh sách Nguồn tiền.

```python
HANH_DONG = {
    "Cổ phiếu": ["Mua", "Bán", "Cổ tức", "Rút tiền"],
    ...
}

BANG_DONG_TIEN = "cash_flow_transactions"
NGUON_GOC_TU_CO_PHIEU = "Từ Cổ Phiếu"
```

```python
la_rut_co_phieu = cat == "Cổ phiếu" and act == "Rút tiền"
asset = (d.get("asset") or "").strip() or ("Tiền mặt" if la_rut_co_phieu else "")
...
elif la_rut_co_phieu:
    tong = _so(d.get("total_amount")) or 0
    if tong <= 0:
        raise ValueError("Số tiền rút phải lớn hơn 0.")
    so_du_kenh = doc_so_du_tien_mat_theo_kenh(ma_loai_tru).get("Cổ phiếu", 0.0)
    if tong > so_du_kenh:
        raise ValueError(
            f"Số tiền rút vượt số tiền mặt còn lại của kênh Cổ phiếu "
            f"{_tien(so_du_kenh)} ₫."
        )
    row.update(
        total_amount=round(tong, 2),
        cash_source=NGUON_GOC_TU_CO_PHIEU,
        cash_purpose="Nạp vào Nguồn tiền",
    )
    if co_use_cash():
        row["use_cash"] = False
```

`static/ledger.js` — sau khi sửa:

```javascript
html += truong(nhanTaiSan(cat), 'asset', {
  nhom: 'tai-san',
  giaTri: r.asset || '', goiY: GOI_Y_TAI_SAN[cat] || 'FPT, Sổ TK ACB 12T…', mono: cat === 'Cổ phiếu'
});
```

```javascript
var cpMuaBan = (cat === 'Cổ phiếu' || cat === 'Chứng chỉ quỹ') && (act === 'Mua' || act === 'Bán');
var laCoTuc = cat === 'Cổ phiếu' && act === 'Cổ tức';
var laRutTienCoPhieu = cat === 'Cổ phiếu' && act === 'Rút tiền';
...
var bat = {
  'tai-san': !laRutTienCoPhieu,
  'kenh-dau-tu': cat !== 'Tiết kiệm' && !(state.cat === 'Cổ phiếu' && cat === 'Cổ phiếu'),
  'lai-ky-vong': cat !== 'Tiết kiệm' && !laRutTienCoPhieu,
  'lai-du-tinh': cat === 'Tiết kiệm',
  'cp-sl': cpMuaBan || coTucCP,
  ...
  dungtien: (cat === 'Cổ phiếu' && !laCoTuc && !laRutTienCoPhieu) || cat === 'Chứng chỉ quỹ' || cat === 'Tiết kiệm' || cat === 'Tự động sinh lời'
};
...
if (nhanTong) {
  nhanTong.textContent = laRutTienCoPhieu
    ? 'Số tiền rút (VNĐ)'
    : (laCoTuc ? 'Tiền cổ tức nhận (VNĐ)' : 'Tổng tiền');
}
```

`templates/sodautu.html` — phiên bản script mới:

```html
<script src="{{ url_for('static', filename='ledger.js') }}?v=202612210810"></script>
...
data-src="{{ url_for('cash.trang_chu') }}?embed=1&v=202612210810"></iframe>
```

## 3. Thay đổi chi tiết

| Hạng mục | Trước | Sau |
|---|---|---|
| Hành động kênh Cổ phiếu | Mua, Bán, Cổ tức | Mua, Bán, Cổ tức, Rút tiền |
| Form Cổ phiếu khi Rút tiền | Không có | Chỉ hiện Ngày, Hành động, Số tiền rút (VNĐ), Ghi chú |
| Số dư tiền mặt kênh Cổ phiếu | Chỉ trừ khi mua dùng `use_cash` | Trừ thêm mỗi dòng Cổ phiếu `Rút tiền` |
| Kiểm tra khi lưu Rút tiền | Không có | Số tiền > 0 và không vượt số dư tiền mặt kênh Cổ phiếu |
| Đồng bộ Nguồn tiền | Không có | Tạo dòng Tiền mặt `Nạp tiền` nguồn gốc `Từ Cổ Phiếu` + metadata `inflow` |
| Sửa/xóa Rút tiền Cổ phiếu | Không có | Cập nhật/xóa dòng Nguồn tiền liên kết |
| Sửa/xóa tại Nguồn tiền với dòng liên kết | Cho phép nếu là Tiền mặt | Chặn, yêu cầu thao tác tại Sổ giao dịch |
| Dọn dòng đồng bộ cũ | Xóa mọi dòng có `linked_cash_flow_id` | Giữ dòng Cổ phiếu `Rút tiền` hợp lệ |
| Hiển thị trong bảng Nguồn tiền | Dòng Tiền mặt Nạp tiền origin `cash` | Dòng liên kết origin `investment`, có liên kết `Từ Sổ GD` |

## 4. Kiểm chứng

- `.\WPy64-3.13.12.0\python\python.exe -m unittest discover -s tests -v` — 20/20 test đạt, gồm 6 test mới trong `tests/test_rut_tien_co_phieu.py`.
- `.\WPy64-3.13.12.0\python\python.exe -m py_compile sodautu.py cash.py tests\test_rut_tien_co_phieu.py` — không lỗi.
- `node --check static\ledger.js` — không lỗi cú pháp.

## 5. Ghi chú / việc còn lại

- Cần khởi động lại `app.py` (nếu chưa bật tự nạp lại) để nạp template/JS mới; trình duyệt có thể cần tải lại trang.
- Không cần đổi cấu trúc bảng: `Từ Cổ Phiếu` đã có trong `expense_reference_data` (`option_type = fund_source`) và cột `investment_transactions.linked_cash_flow_id` đã có theo `db/expense_reference_data.sql`.
- Không đưa ra khuyến nghị mua/bán/giữ cổ phiếu.
