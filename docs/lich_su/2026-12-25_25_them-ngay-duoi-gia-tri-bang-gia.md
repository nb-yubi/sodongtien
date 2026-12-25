# Thêm ngày dưới từng giá trị trong bảng Bảng giá

- **Thời gian:** 2026-12-25 14:00
- **Loại:** Điều chỉnh UI
- **Tệp liên quan:** `bc_banggia.py`, `static/bc_banggia.js`, `static/bc_banggia.css`, `templates/bc_banggia.html`, `tests/test_bc_banggia.py`
- **Trạng thái:** Hoàn tất

## Yêu cầu (nguyên văn)

> Giá bạn lấy của ngày nào thì bên dưới giá trị giá bạn thêm ngày vô

## 1. Nội dung hiện tại (trước khi sửa)

`bc_banggia.py` (trước): chỉ trả giá cao nhất / giá TB / giá hiện tại, không trả ngày.

```python
    highs: dict[str, int | None] = {}
    for n in range(1, 7):
        tu = _lui_thang(hom_nay, n)
        gia = [
            r["high"]
            for r in lich_su
            if r["date"] >= tu and r["high"] is not None
        ]
        highs[str(n)] = round(max(gia)) if gia else None

    tu_6 = _lui_thang(hom_nay, 6)
    closes = [
        r["close"]
        for r in lich_su
        if r["date"] >= tu_6 and r["close"] is not None
    ]
    avg6 = round(sum(closes) / len(closes)) if closes else None
```

```python
    return {
        "ok": True,
        "ticker": ma,
        "highs": highs,
        "avg6": avg6,
        "current": current,
        "current_source": current_source,
        "last_date": lich_su[-1]["date"].isoformat(),
        "sessions": len(lich_su),
    }
```

`static/bc_banggia.js` (trước):

```javascript
  function oSo(val, laHienTai) {
    var cls = 'ta-r bc-num' + (laHienTai ? ' bc-current' : '');
    return '<td class="' + cls + '">' + soGon(val) + '</td>';
  }
```

```javascript
        var highs = (d && d.ok && d.highs) || {};
        ['6', '5', '4', '3', '2', '1'].forEach(function (k) {
          html += oSo(d && d.ok ? highs[k] : null, false);
        });
        html += oSo(d && d.ok ? d.avg6 : null, false);
        var titleNguon = d && d.ok && d.current_source
          ? ' title="Nguồn: ' + esc(d.current_source) + '"'
          : '';
        html += d && d.ok
          ? '<td class="ta-r bc-num bc-current"' + titleNguon + '>' + soGon(d.current) + '</td>'
          : '<td class="ta-r bc-num bc-current">—</td>';
```

## 2. Nội dung sau khi sửa

`bc_banggia.py` (sau): tìm phiên đạt `high` cao nhất (cùng giá thì lấy phiên mới hơn) → `high_dates`; lưu khoảng phiên dùng tính trung bình → `avg_from`, `avg_to`; `last_date` là phiên gần nhất dùng cho giá hiện tại.

```python
    highs: dict[str, int | None] = {}
    high_dates: dict[str, str | None] = {}
    for n in range(1, 7):
        tu = _lui_thang(hom_nay, n)
        ung_vien = [
            r
            for r in lich_su
            if r["date"] >= tu and r["high"] is not None
        ]
        if ung_vien:
            dinh = max(ung_vien, key=lambda r: (r["high"], r["date"]))
            highs[str(n)] = round(dinh["high"])
            high_dates[str(n)] = dinh["date"].isoformat()
        else:
            highs[str(n)] = None
            high_dates[str(n)] = None

    tu_6 = _lui_thang(hom_nay, 6)
    phien_6t = [
        r
        for r in lich_su
        if r["date"] >= tu_6 and r["close"] is not None
    ]
    closes = [r["close"] for r in phien_6t]
    avg6 = round(sum(closes) / len(closes)) if closes else None
    avg_from = min(r["date"] for r in phien_6t).isoformat() if phien_6t else None
    avg_to = max(r["date"] for r in phien_6t).isoformat() if phien_6t else None
```

```python
    return {
        "ok": True,
        "ticker": ma,
        "highs": highs,
        "high_dates": high_dates,
        "avg6": avg6,
        "avg_from": avg_from,
        "avg_to": avg_to,
        "current": current,
        "current_source": current_source,
        "last_date": lich_su[-1]["date"].isoformat(),
        "sessions": len(lich_su),
    }
```

`static/bc_banggia.js` (sau):

```javascript
  function ngayViet(iso, ngan) {
    var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(iso || ''));
    if (!m) return '';
    return m[3] + '/' + m[2] + (ngan ? '/' + m[1].slice(2) : '/' + m[1]);
  }

  function oSo(val, laHienTai, ngayDuoi, title) {
    var cls = 'ta-r bc-num' + (laHienTai ? ' bc-current' : '');
    var attr = title ? ' title="' + esc(title) + '"' : '';
    var duoi = ngayDuoi ? '<span class="bc-price-date">' + esc(ngayDuoi) + '</span>' : '';
    return '<td class="' + cls + '"' + attr + '>' + soGon(val) + duoi + '</td>';
  }
```

```javascript
        var highs = (d && d.ok && d.highs) || {};
        var highDates = (d && d.ok && d.high_dates) || {};
        ['6', '5', '4', '3', '2', '1'].forEach(function (k) {
          html += oSo(d && d.ok ? highs[k] : null, false, d && d.ok ? ngayViet(highDates[k]) : '');
        });
        var from6 = d && d.ok ? ngayViet(d.avg_from, true) : '';
        var to6 = d && d.ok ? ngayViet(d.avg_to, true) : '';
        var ky6t = from6 && to6 ? from6 + '–' + to6 : '';
        html += oSo(d && d.ok ? d.avg6 : null, false, ky6t, from6 && to6 ? 'Bình quân phiên ' + ngayViet(d.avg_from) + ' đến ' + ngayViet(d.avg_to) : '');
        var ngayHienTai = d && d.ok ? ngayViet(d.last_date) : '';
        var titleNguon = d && d.ok && d.current_source
          ? 'Nguồn: ' + d.current_source + (ngayHienTai ? ' · ngày ' + ngayHienTai : '')
          : '';
        html += d && d.ok
          ? oSo(d.current, true, ngayHienTai, titleNguon)
          : '<td class="ta-r bc-num bc-current">—</td>';
```

`static/bc_banggia.css` (thêm mới):

```css
table.ledger.bc-price-table .bc-price-date {
  display: block;
  margin-top: 2px;
  font-family: var(--font-mono);
  font-size: 9.5px;
  line-height: 13px;
  font-weight: 400;
  letter-spacing: 0;
  color: var(--on-surface-variant);
  white-space: nowrap;
}
```

## 3. Thay đổi chi tiết

| Hạng mục | Trước | Sau |
|---|---|---|
| Cao nhất 6→1 tháng | Chỉ có số tiền | Thêm ngày đạt giá cao nhất dưới số tiền (cùng mức giá thì lấy phiên mới hơn) |
| Giá TB 6 tháng | Chỉ có số tiền | Thêm khoảng phiên `dd/mm/yy–dd/mm/yy` (tooltip đầy đủ ngày) |
| Giá hiện tại | Chỉ có số tiền | Thêm ngày phiên gần nhất `dd/mm/yyyy`; tooltip ghi nguồn + ngày |
| API | Không có trường ngày | Bổ sung `high_dates`, `avg_from`, `avg_to` |
| Cache bust | `v=202612251300` | `v=202612251410` |

## 4. Kiểm chứng

- `node --check static\bc_banggia.js`, `py_compile bc_banggia.py`: đạt.
- `tests/test_bc_banggia.py`: 4/4 đạt (bổ sung kiểm tra `high_dates`, `avg_from`, `avg_to`, `last_date`).
- Gọi thật TCB ngày 2026-12-25:
  - `high_dates`: 1 tháng `2026-12-02`, 2 tháng `2026-10-26`, 3 tháng `2026-10-22`, 4–6 tháng `2026-08-27`.
  - `avg_from` `2026-06-25`, `avg_to` `2026-12-25`, `last_date` `2026-12-25`.
- Trình duyệt headless: 0 lỗi console/request; ảnh chụp xác nhận mọi cột giá đều có dòng ngày nhỏ bên dưới, không tràn cột.

## 5. Ghi chú / việc còn lại

- Đã sửa cả mã Python (`bc_banggia.py`) nên cần khởi động lại server (Ctrl+C rồi chạy lại `app.py`) và nhấn Ctrl+F5 để thấy ngày.
