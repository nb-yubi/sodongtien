# Sắp xếp báo cáo theo đợt và thời gian cập nhật mới nhất lên trên

- **Thời gian:** 2026-12-25 12:10
- **Loại:** Điều chỉnh UI / logic sắp xếp
- **Tệp liên quan:** `static/pnl-report.js`, `templates/baocaoloilocophieu.html`, `docs/2.baocaoloilocophieu.md`
- **Trạng thái:** Hoàn tất

## Yêu cầu (nguyên văn)

> bạn sắp xếp theo đợt và thời gian dữ liệu được cập nhật mới nhất nằm trên cùng

## 1. Nội dung hiện tại (trước khi sửa)

Mặc định bảng sắp theo `pnl-desc` (lời cao nhất trước); cùng mã thì đợt nhỏ hơn (`dot` tăng dần) nằm trên.

`static/pnl-report.js` (trước):

```javascript
    sort: 'pnl-desc',
```

```javascript
    ds.sort(function (a, b) {
      if (s === 'ticker-asc') return a.ticker.localeCompare(b.ticker) || a.dot - b.dot;
      if (s === 'cost-desc') return (b.buyCost - a.buyCost) || a.ticker.localeCompare(b.ticker) || a.dot - b.dot;
      if (s === 'pnl-asc') return (a.netPnl - b.netPnl) || a.ticker.localeCompare(b.ticker) || a.dot - b.dot;
      return (b.netPnl - a.netPnl) || a.ticker.localeCompare(b.ticker) || a.dot - b.dot;
    });
```

`templates/baocaoloilocophieu.html` (trước):

```html
            <select id="report-sort" aria-label="Sắp xếp báo cáo">
              <option value="pnl-desc">Lời cao nhất trước</option>
```

## 2. Nội dung sau khi sửa

`static/pnl-report.js` (sau): mặc định `recent-desc`; mỗi đợt lưu `capNhat` (thời điểm `updated_at` / `created_at` mới nhất trong các lệnh, fallback `tx_date`) và `ngayMoiNhat`; sắp `capNhat` giảm dần, rồi `ngayMoiNhat` giảm dần, rồi theo mã và `dot` giảm dần (đợt mới hơn lên trên). Các kiểu sắp khác cũng đổi tie-break `dot` giảm dần.

```javascript
    sort: 'recent-desc',
```

```javascript
    var capNhat = '';
    var ngayMoiNhat = '';

    list.forEach(function (r) {
      ...
      var ngay = String(r.tx_date || '').slice(0, 10);
      if (ngay > ngayMoiNhat) ngayMoiNhat = ngay;
      var thoiDiem = String(r.updated_at || r.created_at || ngay);
      if (thoiDiem > capNhat) capNhat = thoiDiem;
```

```javascript
      dot: dotIndex + 1,
      dotCount: dotTotal,
      capNhat: capNhat || ngayMoiNhat,
      ngayMoiNhat: ngayMoiNhat,
```

```javascript
    ds.sort(function (a, b) {
      if (s === 'ticker-asc') return a.ticker.localeCompare(b.ticker) || b.dot - a.dot;
      if (s === 'cost-desc') return (b.buyCost - a.buyCost) || a.ticker.localeCompare(b.ticker) || b.dot - a.dot;
      if (s === 'pnl-asc') return (a.netPnl - b.netPnl) || a.ticker.localeCompare(b.ticker) || b.dot - a.dot;
      if (s === 'pnl-desc') return (b.netPnl - a.netPnl) || a.ticker.localeCompare(b.ticker) || b.dot - a.dot;
      return String(b.capNhat || '').localeCompare(String(a.capNhat || '')) ||
        String(b.ngayMoiNhat || '').localeCompare(String(a.ngayMoiNhat || '')) ||
        a.ticker.localeCompare(b.ticker) || b.dot - a.dot;
    });
```

`templates/baocaoloilocophieu.html` (sau):

```html
            <select id="report-sort" aria-label="Sắp xếp báo cáo">
              <option value="recent-desc">Mới cập nhật nhất</option>
              <option value="pnl-desc">Lời cao nhất trước</option>
```

`templates/baocaoloilocophieu.html` (sau): cache-bust `pnl-report.js?v=202612251230`.

`docs/2.baocaoloilocophieu.md` (sau): mục 4.1 bổ sung `recent-desc` là mặc định, tie-break đợt mới hơn lên trên.

## 3. Thay đổi chi tiết

| Hạng mục | Trước | Sau |
|---|---|---|
| Sắp xếp mặc định | `pnl-desc` (lời cao nhất) | `recent-desc` (mới cập nhật nhất lên trên) |
| Cùng mã nhiều đợt | Đợt 1 trên đợt 2 | Đợt mới hơn (số đợt lớn hơn) trên |
| Mốc thời gian | Chưa dùng | `updated_at` / `created_at` mới nhất của các lệnh trong đợt, fallback `tx_date` |
| Tùy chọn select | 4 lựa chọn | Thêm `Mới cập nhật nhất` (mặc định) |

## 4. Kiểm chứng

- `node --check static/pnl-report.js` không báo lỗi cú pháp.

## 5. Ghi chú / việc còn lại

- Cần tải lại trang trên trình duyệt (Ctrl+F5) để kiểm tra trực quan.
