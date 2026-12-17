# Bộ lọc "Hành động" ở Sổ đầu tư lấy danh sách giống biểu mẫu Thêm mới

- **Thời gian:** 2026-12-17 09:57
- **Loại:** Điều chỉnh UI
- **Tệp liên quan:** `static/ledger.js`
- **Trạng thái:** Hoàn tất

## Yêu cầu (nguyên văn)

> phàn tra tìm theo hành động, bạn sửa lại phần chọn lựa giống như chức năng thêm mới là [Image 1]

Ảnh đính kèm: dropdown `Hành động` trong biểu mẫu Thêm mới (kênh Tiết kiệm) gồm
`Gửi mới` / `Rút gốc` / `Nhận lãi`.

## 1. Nội dung hiện tại (trước khi sửa)

Bộ lọc `#action-filter` (thanh công cụ bảng Sổ giao dịch) được dựng **một lần** khi nạp
dữ liệu, lấy danh sách từ **các hành động thực phát sinh trong dữ liệu** (`state.records`),
nên thiếu lựa chọn khi chưa có giao dịch, và không đổi theo kênh đang chọn:

```js
      var dsAct = [];
      state.records.forEach(function (r) { if (dsAct.indexOf(r.action) < 0) dsAct.push(r.action); });
      var chon = $('#action-filter');
      chon.innerHTML = '<option value="">Mọi hành động</option>' + dsAct.map(function (a) {
        return '<option value="' + esc(a) + '">' + esc(a) + '</option>';
      }).join('');
      chon.value = state.action;
```

Khi chuyển kênh (rail `#rail-categories`) chỉ có `state.cat` + `renderBang()`, **không** dựng
lại bộ lọc, nên giá trị lọc cũ có thể không hợp lệ với kênh mới (bảng rỗng, ô lọc hiển thị trắng):

```js
      if (!doiKen) return;
      state.cat = catMoi;
      renderBang();
```

Danh sách "đúng" mà biểu mẫu Thêm mới dùng lấy từ máy chủ: `HANH_DONG` trong `sodautu.py`
(`"Tiết kiệm": ["Gửi mới", "Rút gốc", "Nhận lãi"]`) → `state.meta.hanh_dong`.

## 2. Nội dung sau khi sửa

Thêm hàm dựng bộ lọc từ **cùng nguồn với biểu mẫu Thêm mới** (`state.meta.hanh_dong`),
đổi theo kênh đang chọn:

```js
  function hanhDongCua(cat) {
    return (state.meta && state.meta.hanh_dong[cat]) || [];
  }

  // Bộ lọc "Hành động" lấy đúng danh sách như biểu mẫu Thêm mới (state.meta.hanh_dong)
  function napBocLocHanhDong() {
    var hd = (state.meta && state.meta.hanh_dong) || {};
    var ds = state.cat ? [state.cat] : Object.keys(hd);
    var dsAct = [];
    ds.forEach(function (cat) {
      (hd[cat] || []).forEach(function (a) {
        if (dsAct.indexOf(a) < 0) dsAct.push(a);
      });
    });
    var chon = $('#action-filter');
    chon.innerHTML = '<option value="">Mọi hành động</option>' + dsAct.map(function (a) {
      return '<option value="' + esc(a) + '">' + esc(a) + '</option>';
    }).join('');
    if (dsAct.indexOf(state.action) < 0) state.action = '';
    chon.value = state.action;
  }
```

Gọi hàm này thay cho đoạn cũ trong `nap()`:

```js
      napBocLocHanhDong();
```

Và dựng lại bộ lọc khi đổi kênh (kèm tự reset giá trị lọc nếu không còn hợp lệ):

```js
      if (!doiKen) return;
      state.cat = catMoi;
      napBocLocHanhDong();
      renderBang();
```

## 3. Thay đổi chi tiết

| Hạng mục | Trước | Sau |
|---|---|---|
| Nguồn lựa chọn của bộ lọc | Các hành động có thật trong `state.records` (dựng 1 lần) | `state.meta.hanh_dong` — cùng nguồn với biểu mẫu Thêm mới |
| Kênh Tiết kiệm | Chỉ các hành động đã phát sinh | `Mọi hành động`, `Gửi mới`, `Rút gốc`, `Nhận lãi` |
| Đổi kênh | Giữ nguyên danh sách & giá trị lọc cũ | Dựng lại theo kênh mới; giá trị không hợp lệ tự về `Mọi hành động` |
| `Tất cả tài sản` | Hành động có trong dữ liệu | Gộp toàn bộ hành động của 5 kênh |

## 4. Kiểm chứng

- `node --check static/ledger.js` → syntax OK.
- Kiểm thử trình duyệt thật (headless, cookie phiên QA tạm — không đụng mật khẩu):
  - `Tất cả tài sản` → `Mọi hành động, Mua, Bán, Nhận lãi, Cổ tức, Gửi mới, Rút gốc, Nạp tiền, Rút tiền, Tái đầu tư`.
  - Kênh `Tiết kiệm` → `Mọi hành động, Gửi mới, Rút gốc, Nhận lãi` — **khớp hệt** danh sách trong biểu mẫu Thêm mới (`giongThemMoi: true`).
  - Chọn lọc `Gửi mới` → đổi sang `Cổ phiếu` → bộ lọc thành `Mua, Bán, Cổ tức` và giá trị tự về `""` → quay lại `Tiết kiệm` đúng 3 lựa chọn.
  - Console lỗi: 0 · Request lỗi: 0.
- Ảnh: [anh/2026-12-17_03_bo-loc-hanh-dong-tiet-kiem.png](anh/2026-12-17_03_bo-loc-hanh-dong-tiet-kiem.png)

## 5. Ghi chú / việc còn lại

- Server Flask chạy `debug=False` nên chỉ cần **Ctrl+F5** nạp lại `static/ledger.js` là thấy thay đổi (tránh cache trình duyệt — xem mục 43, 44).
- Bộ lọc `#report-action-filter` ở Báo cáo > Cổ phiếu **không** đổi theo yêu cầu này.
