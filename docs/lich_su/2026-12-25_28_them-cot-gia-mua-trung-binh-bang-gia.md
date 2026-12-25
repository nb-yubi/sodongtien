# Thêm cột Giá mua trung bình sau Mã CP trong Bảng giá

- **Thời gian:** 2026-12-25 14:15
- **Loại:** Điều chỉnh UI / logic
- **Tệp liên quan:** `bc_banggia.py`, `templates/bc_banggia.html`, `static/bc_banggia.js`, `static/bc_banggia.css`, `tests/test_bc_banggia.py`, `specs/spec-menu-bang-gia.md`
- **Trạng thái:** Hoàn tất

## Yêu cầu (nguyên văn)

> bạn thêm cột giá mua trung bình sau cột cột phiếu, cổ phiếu nào còn giao dịch thì bạn lấy giá trung bình, cổ phiếu nào không có giao dịch thì hiển thị -

## 1. Nội dung hiện tại (trước khi sửa)

`bc_banggia.py` (trước): API `/api/data` chỉ trả danh sách mã.

```python
@bp.route("/api/data")
def api_data():
    try:
        return jsonify({"ok": True, "mac": _doc_ma_mac_dinh()})
```

`templates/bc_banggia.html` (trước): bảng 10 cột, cột đầu là `Mã CP`, không có cột giá mua.

```html
            <colgroup>
              <col style="width:8%">
              <col style="width:10.7%">
              ...
              <col style="width:6.5%">
            </colgroup>
            <thead>
              <tr>
                <th>Mã CP</th>
                <th class="ta-r">Cao nhất<br>6 tháng</th>
```

`static/bc_banggia.js` (trước): mỗi dòng chỉ render `Mã CP` rồi tới các cột giá.

```javascript
      var html = '<tr data-ma="' + esc(ma) + '">' +
        '<td><b class="bc-ticker">' + esc(ma) + '</b>' + ghiChu + '</td>';

      if (dangTai) {
        for (var i = 0; i < 7; i++) {
          html += '<td class="ta-r bc-num muted">…</td>';
        }
```

## 2. Nội dung sau khi sửa

`bc_banggia.py` (thêm mới): tính giá mua trung bình phần cổ phiếu còn nắm giữ theo từng mã từ `investment_transactions` kênh Cổ phiếu.

```python
def _tinh_gia_mua_tb(rows: list[dict]) -> dict[str, int]:
    """Giá mua trung bình của phần cổ phiếu còn nắm giữ theo từng mã."""
    trang_thai: dict[str, tuple[float, float]] = {}
    sx = sorted(
        rows,
        key=lambda r: (
            str(r.get("tx_date") or ""),
            str(r.get("created_at") or ""),
        ),
    )
    for r in sx:
        ma = _chuan_ma(r.get("asset"))
        if not ma:
            continue
        act = str(r.get("action") or "").strip()
        qty = _so(r.get("quantity")) or 0.0
        gia = _so(r.get("unit_price")) or 0.0
        tong = _so(r.get("total_amount")) or 0.0
        giu, von = trang_thai.get(ma, (0.0, 0.0))

        if act == "Mua":
            giu += qty
            von += qty * gia
        elif act in ("Cổ tức", "Nhận lãi") and qty > 0 and tong == 0:
            giu += qty
        elif act == "Bán":
            ban = min(qty, giu)
            if giu > 0:
                von *= max(0.0, giu - ban) / giu
            giu -= ban
            if giu <= 0:
                giu = 0.0
                von = 0.0
        trang_thai[ma] = (giu, von)

    kq: dict[str, int] = {}
    for ma, (giu, von) in trang_thai.items():
        if giu > 0 and von > 0:
            kq[ma] = int(von / giu + 0.5)
    return kq
```

```python
@bp.route("/api/data")
def api_data():
    try:
        mac, gia_mua_tb = _doc_du_lieu_mac_dinh()
        return jsonify({"ok": True, "mac": mac, "gia_mua_tb": gia_mua_tb})
```

`templates/bc_banggia.html` (sau): bảng 11 cột, thêm cột `Giá mua trung bình` ngay sau `Mã CP`; cập nhật `colspan`, ghi chú cuối bảng, `min-width: 980px` và giảm padding ngang để vừa 1280px không phải cuộn ngang.

```html
              <col style="width:7%">
              <col style="width:10%">
              <col style="width:9.5%">
              <col style="width:9.5%">
              <col style="width:9.5%">
              <col style="width:9.5%">
              <col style="width:9.5%">
              <col style="width:9.5%">
              <col style="width:10.2%">
              <col style="width:10.2%">
              <col style="width:5.6%">
...
                <th>Mã CP</th>
                <th class="ta-r">Giá mua<br>trung bình</th>
                <th class="ta-r">Cao nhất<br>6 tháng</th>
```

`static/bc_banggia.js` (sau):

```javascript
      var giaMua = state.giaMua[ma];
      var coGiaMua = giaMua !== null && giaMua !== undefined && !isNaN(Number(giaMua)) && Number(giaMua) > 0;
      var oGiaMua = coGiaMua
        ? '<td class="ta-r bc-num bc-avg-buy" title="Giá mua trung bình phần cổ phiếu còn nắm giữ">' + soGon(giaMua) + '</td>'
        : '<td class="ta-r bc-num bc-avg-buy muted" title="Không có giao dịch mua đang nắm giữ">-</td>';

      if (dangTai) {
        html += oGiaMua;
        for (var i = 0; i < 7; i++) {
          html += '<td class="ta-r bc-num muted">…</td>';
        }
        html += '<td class="ta-r bc-num bc-current muted">…</td>';
      } else {
        html += oGiaMua;
        var highs = (d && d.ok && d.highs) || {};
```

```javascript
      state.giaMua = kq.gia_mua_tb || {};
```

## 3. Thay đổi chi tiết

| Hạng mục | Trước | Sau |
|---|---|---|
| Bảng giá | 10 cột, `Mã CP` → `Cao nhất 6 tháng` | 11 cột, thêm `Giá mua trung bình` ngay sau `Mã CP` |
| Nguồn giá mua TB | Chưa có | Tính từ `investment_transactions` kênh Cổ phiếu trên phần cổ phiếu còn nắm giữ |
| Quy tắc tính | — | Mua cộng KL + giá trị (`quantity × unit_price`, chưa phí); cổ tức cổ phiếu tăng KL không tăng giá trị; Bán giảm tỷ lệ; bán hết reset đợt mới (giống tách đợt Báo cáo lời lỗ) |
| Mã không còn nắm giữ / không có lệnh Mua | — | Hiển thị `-` |
| API `/api/data` | `{ ok, mac }` | `{ ok, mac, gia_mua_tb }` (`gia_mua_tb` chỉ gồm mã có KL nắm giữ > 0 và giá mua > 0) |
| Kích thước bảng | `min-width: 980px`, padding 8px | Vẫn `min-width: 980px` nhưng 11 cột, padding ngang 5px, cỡ ngày 9px để vừa màn 1280px |
| Cache bust | `v=202612251410` | `v=202612251430` |
| Đặc tả | Chưa có cột giá mua TB | Cập nhật `specs/spec-menu-bang-gia.md` (mục tiêu, quy tắc tính, cột bảng, API, kiểm thử) |

## 4. Kiểm chứng

- `node --check static\bc_banggia.js`, `py_compile bc_banggia.py`: đạt.
- `tests/test_bc_banggia.py`: 5/5 đạt (bổ sung test gộp nhiều lệnh mua, bán một phần, bán hết rồi mua lại, cổ tức cổ phiếu, mã không có lệnh mua).
- Dữ liệu DB hiện tại trả:
  - `gia_mua_tb`: BSR `25.330`, CTG `35.170`, DPG `36.700`, HCM `19.440`, TCB `18.000` (đợt mua mới sau khi bán hết đợt cũ).
  - `VAB` đã bán hết → không có trong map → hiển thị `-`.
- Trình duyệt headless: 0 lỗi console/request; ảnh chụp xác nhận cột `GIÁ MUA TRUNG BÌNH` nằm sau `MÃ CP`, đủ 6 mã, VAB hiển thị `-`, bảng vừa 1280px không bị cắt cột.

## 5. Ghi chú / việc còn lại

- Có sửa `bc_banggia.py` nên cần dừng server (Ctrl+C), chạy lại `WPy64-3.13.12.0\python\python.exe app.py` rồi nhấn Ctrl+F5 trên trình duyệt.
