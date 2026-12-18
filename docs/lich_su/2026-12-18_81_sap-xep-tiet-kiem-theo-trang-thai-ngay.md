# Sap xep giao dien Tiet kiem theo trang thai va ngay

- **Thoi gian:** 2026-12-18 07:50
- **Loai:** Dieu chinh UI
- **Tep lien quan:** `templates/sodautu.html`, `static/ledger.js`
- **Trang thai:** Hoan tat

## Yeu cau (nguyen van)

> giao dien tiet kiem sap xep theo trang thai chua tat toan truoc, ngay dao han gan nhat truoc va ngay hieu luc lon nhat

## 1. Noi dung hien tai (truoc khi sua)

### templates/sodautu.html

```html
            <select id="sort-select" aria-label="Sắp xếp">
              <option value="date-desc">Mới nhất trước</option>
              <option value="date-asc">Cũ nhất trước</option>
              <option value="amount-desc">Số tiền cao nhất</option>
              <option value="amount-asc">Số tiền thấp nhất</option>
            </select>
```

### static/ledger.js

```javascript
    ds.sort(function (a, b) {
      if (state.sort === 'amount-desc') return so(b.total_amount) - so(a.total_amount);
      if (state.sort === 'amount-asc') return so(a.total_amount) - so(b.total_amount);
      if (state.sort === 'date-asc') return String(a.tx_date).localeCompare(String(b.tx_date));
      return String(b.tx_date).localeCompare(String(a.tx_date));
    });
```

## 2. Noi dung sau khi sua

### templates/sodautu.html

```html
            <select id="sort-select" aria-label="Sắp xếp">
              <option value="savings-priority">Chưa tất toán, đáo hạn gần nhất</option>
              <option value="date-desc">Mới nhất trước</option>
              <option value="date-asc">Cũ nhất trước</option>
              <option value="amount-desc">Số tiền cao nhất</option>
              <option value="amount-asc">Số tiền thấp nhất</option>
            </select>
```

### static/ledger.js

```javascript
    ds.sort(function (a, b) {
      if (state.sort === 'savings-priority' && state.cat === 'Tiết kiệm') {
        var trangThaiA = trangThaiTatToan(a);
        var trangThaiB = trangThaiTatToan(b);
        var rankA = trangThaiA === 'Chưa tất toán' ? 0 : 1;
        var rankB = trangThaiB === 'Chưa tất toán' ? 0 : 1;
        if (rankA !== rankB) return rankA - rankB;

        var daoHanA = ngayISO(ngayDaoHan(a));
        var daoHanB = ngayISO(ngayDaoHan(b));
        if (!daoHanA && daoHanB) return 1;
        if (daoHanA && !daoHanB) return -1;
        if (daoHanA && daoHanB && daoHanA !== daoHanB) {
          return daoHanA.localeCompare(daoHanB);
        }

        return String(b.tx_date || '').localeCompare(String(a.tx_date || ''));
      }
      if (state.sort === 'amount-desc') return so(b.total_amount) - so(a.total_amount);
      if (state.sort === 'amount-asc') return so(a.total_amount) - so(b.total_amount);
      if (state.sort === 'date-asc') return String(a.tx_date).localeCompare(String(b.tx_date));
      return String(b.tx_date).localeCompare(String(a.tx_date));
    });
```

## 3. Thay doi chi tiet

| Hang muc | Truoc | Sau |
|---|---|---|
| Lua chon sap xep | Chi co ngay, so tien | Them Che do Tiết kiệm ưu tiên |
| Mac dinh khi mo kênh Tiết kiệm | Ngay moi nhat truoc | Chua tat toan truoc, ngay dao han gan nhat truoc |
| Ngay hieu luc cung muc | Dung sap xep hien tai | Ngay hieu luc lon hon duoc xep truoc |

## 4. Kiem chung

- Da kiem tra cu phap JavaScript bang `node --check static/ledger.js`.
- Da ghi lai the "Nội dung hiện tại" và "Nội dung sau khi sửa" trong lich su.

## 5. Ghi chu / viec con lai

- Khi chuyen sang kenh khac, che do se tu dong quay ve sap xep ngay moi nhat truoc.
