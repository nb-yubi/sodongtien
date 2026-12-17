# Thêm bộ lọc Ngân hàng (xổ xuống, đủ và không trùng) cho kênh Tiết kiệm

- **Thời gian:** 2026-12-17 20:34
- **Loại:** Điều chỉnh UI
- **Tệp liên quan:** `templates/sodautu.html`, `static/ledger.js`
- **Trạng thái:** Hoàn tất

## Yêu cầu (nguyên văn)

> thêm điều kiện ngân hàng, dữ liệu xổ xuống cho user chọn, bạn hiện tất cả các dữ liệu ngân hàng và không hiển thị trùng

Phạm vi: bảng **Kênh đầu tư → Tiết kiệm**. Thêm ô chọn **Ngân hàng** vào thanh bộ lọc; danh sách
lấy từ tất cả giá trị `institution_name` của giao dịch Tiết kiệm, bỏ rỗng, bỏ trùng (không phân biệt
hoa/thường), sắp xếp theo bảng chữ cái; chọn ngân hàng nào thì lọc đúng ngân hàng đó.

## 1. Nội dung hiện tại (trước khi sửa)

`templates/sodautu.html` — thanh bộ lọc chưa có ô Ngân hàng:

```html
            <select id="status-filter" aria-label="Lọc theo trạng thái" style="display:none">
              <option value="">Mọi trạng thái</option>
              <option value="Chưa tất toán">Chưa tất toán</option>
              <option value="Đã tất toán">Đã tất toán</option>
            </select>
            <select id="sort-select" aria-label="Sắp xếp">
```

`static/ledger.js` — `state` chưa có `bank`; `locVaSapXep()` chỉ lọc theo kênh, hành động, trạng thái
Tiết kiệm, khoảng ngày và ô tìm kiếm:

```javascript
    action: '',
    status: '',
    sort: 'date-desc',
```

```javascript
      if (state.action && r.action !== state.action) return false;
      if (state.cat === 'Tiết kiệm' && state.status && trangThaiTatToan(r) !== state.status) return false;
      if (tu && String(r.tx_date || '') < tu) return false;
```

Chưa có hàm tạo danh sách ngân hàng; `buSungCotTrangThaiNeuThieu()` chỉ bù `#status-filter`,
`capNhatCotTietKiem()` chỉ bật/tắt bộ lọc Trạng thái; `nap()` chỉ nạp bộ lọc Hành động;
`ganSuKien()` chỉ gắn sự kiện cho `#action-filter` và `#status-filter`.

## 2. Nội dung sau khi sửa

`templates/sodautu.html` — thêm `#bank-filter` ngay sau `#status-filter`:

```html
            <select id="status-filter" aria-label="Lọc theo trạng thái" style="display:none">
              <option value="">Mọi trạng thái</option>
              <option value="Chưa tất toán">Chưa tất toán</option>
              <option value="Đã tất toán">Đã tất toán</option>
            </select>
            <select id="bank-filter" aria-label="Lọc theo ngân hàng" style="display:none">
              <option value="">Mọi ngân hàng</option>
            </select>
            <select id="sort-select" aria-label="Sắp xếp">
```

`static/ledger.js` — thêm `bank` vào `state` và điều kiện lọc theo ngân hàng:

```javascript
    action: '',
    status: '',
    bank: '',
    sort: 'date-desc',
```

```javascript
      if (state.action && r.action !== state.action) return false;
      if (state.cat === 'Tiết kiệm' && state.status && trangThaiTatToan(r) !== state.status) return false;
      if (state.cat === 'Tiết kiệm' && state.bank &&
        String(r.institution_name || '').trim().toLowerCase() !== state.bank.toLowerCase()) return false;
      if (tu && String(r.tx_date || '') < tu) return false;
```

`static/ledger.js` — thêm `napBoLocNganHang()` lấy đủ ngân hàng, bỏ rỗng, bỏ trùng, sắp xếp:

```javascript
  /* Bộ lọc "Ngân hàng": lấy tất cả institution_name của giao dịch Tiết kiệm,
     bỏ giá trị rỗng và bỏ trùng (không phân biệt hoa/thường). */
  function napBoLocNganHang() {
    var daCo = {};
    var ds = [];
    state.records.forEach(function (r) {
      if (!r || r.category !== 'Tiết kiệm') return;
      var ten = String(r.institution_name || '').trim();
      if (!ten) return;
      var khoa = ten.toLowerCase();
      if (daCo[khoa]) return;
      daCo[khoa] = 1;
      ds.push(ten);
    });
    ds.sort(function (a, b) { return a.localeCompare(b, 'vi'); });
    var chon = $('#bank-filter');
    if (!chon) return;
    chon.innerHTML = '<option value="">Mọi ngân hàng</option>' + ds.map(function (ten) {
      return '<option value="' + esc(ten) + '">' + esc(ten) + '</option>';
    }).join('');
    var con = ds.filter(function (ten) {
      return ten.toLowerCase() === String(state.bank || '').toLowerCase();
    })[0];
    state.bank = con || '';
    chon.value = state.bank;
  }
```

`static/ledger.js` — `nap()` nạp lại danh sách ngân hàng mỗi lần tải dữ liệu (thêm/sửa/xóa xong cũng gọi `nap()`):

```javascript
      napBocLocHanhDong();
      napBoLocNganHang();

      renderTatCa();
```

`static/ledger.js` — `buSungCotTrangThaiNeuThieu()` tự bù `#bank-filter` nếu template đang là bản cũ:

```javascript
    if (!$('#bank-filter')) {
      var chonNganHang = document.createElement('select');
      chonNganHang.id = 'bank-filter';
      chonNganHang.setAttribute('aria-label', 'Lọc theo ngân hàng');
      chonNganHang.style.display = 'none';
      chonNganHang.innerHTML = '<option value="">Mọi ngân hàng</option>';
      var mocLocNganHang = $('#status-filter') || $('#action-filter');
      if (mocLocNganHang && mocLocNganHang.parentNode) {
        mocLocNganHang.parentNode.insertBefore(chonNganHang, mocLocNganHang.nextSibling);
      }
    }
```

`static/ledger.js` — `capNhatCotTietKiem()` chỉ hiện ở kênh Tiết kiệm, đổi kênh thì ẩn và reset:

```javascript
    var boLocNganHang = $('#bank-filter');
    if (boLocNganHang) {
      boLocNganHang.style.display = laTietKiem ? '' : 'none';
      if (!laTietKiem) {
        state.bank = '';
        boLocNganHang.value = '';
      }
    }
```

`static/ledger.js` — `ganSuKien()` gắn sự kiện đổi ngân hàng:

```javascript
    var boLocNganHang = $('#bank-filter');
    if (boLocNganHang) boLocNganHang.addEventListener('change', function (e) {
      state.bank = e.target.value;
      renderBang();
    });
```

## 3. Thay đổi chi tiết

| Hạng mục | Trước | Sau |
|---|---|---|
| Ô chọn Ngân hàng trong thanh lọc | Không có | `#bank-filter` ("Mọi ngân hàng" mặc định), chỉ hiện ở kênh Tiết kiệm |
| Nguồn dữ liệu danh sách | — | Tất cả `institution_name` của giao dịch Tiết kiệm trong dữ liệu hiện có |
| Chống trùng | — | Bỏ rỗng; trùng hoa/thường/thừa khoảng trắng chỉ hiện 1 lần (vd. `ACB`, `acb ` → `ACB`) |
| Thứ tự | — | Sắp xếp A→Z theo tiếng Việt (`localeCompare(..., 'vi')`) |
| Lọc | Chỉ lọc kênh, hành động, trạng thái, ngày, tìm kiếm | Thêm lọc đúng ngân hàng đã chọn; kết hợp được với hành động, trạng thái, ngày, tìm kiếm |
| Cập nhật danh sách | — | Tự nạp lại sau mỗi lần tải dữ liệu (thêm/sửa/xóa); nếu ngân hàng đang chọn không còn thì về "Mọi ngân hàng" |
| Đổi sang kênh khác | Ẩn bộ lọc Trạng thái | Ẩn và reset cả bộ lọc Trạng thái lẫn Ngân hàng; quay lại Tiết kiệm về "Mọi ngân hàng" |
| Template cache cũ | — | JS tự chèn `#bank-filter` sau `#status-filter` |
| Backend / DB / CSS | — | Không đổi; dùng style `.filters select` sẵn có |

## 4. Kiểm chứng

- `node --check static/ledger.js` → OK.
- Flask test client `GET /sodautu/`: có đúng 1 `id="bank-filter"`, nằm sau `#status-filter`
  và trước `#sort-select`, option mặc định `Mọi ngân hàng`.
- Trình duyệt headless (cookie QA tạm, server 5000 đang dùng template cũ nên kiểm luôn cơ chế tự
  bù `#bank-filter`; màn 1280px):

  | Kiểm tra | Kết quả |
  |---|---|
  | Dữ liệu thật (2 sổ Tiết kiệm đều `NCB`) | Ô Ngân hàng hiện; option: `Mọi ngân hàng`, `NCB` (chỉ 1 `NCB`, không trùng) |
  | Chọn `NCB` | Giữ đủ 2 sổ; `value = NCB` |
  | Dữ liệu mô phỏng thêm `ACB`, `acb `, `Techcombank`, `VCB`, `""` (tổng 7 sổ Tiết kiệm) | Option: `Mọi ngân hàng`, `ACB`, `NCB`, `Techcombank`, `VCB` — đủ ngân hàng, không trùng, đúng thứ tự A→Z; không có option rỗng cho ngân hàng trống |
  | Chọn `ACB` | Còn 2 sổ `LD-ACB-01`, `LD-ACB-02` |
  | Chọn `Techcombank` | Còn 1 sổ `LD-TCB-01` |
  | Kết hợp Ngân hàng `NCB` + Trạng thái `Chưa tất toán` | Còn đúng 2 sổ NCB |
  | Sang `Cổ phiếu` | Ô Ngân hàng + Trạng thái đều ẩn, giá trị reset `""`, bảng 9 ô |
  | Quay lại `Tiết kiệm` | Ô Ngân hàng hiện lại, về `Mọi ngân hàng`, đủ 7 sổ mô phỏng |
  | Bố cục | `.toolbar` cao 103px, `.filters` cao 34px, ô Ngân hàng 118×34; `.table-wrap` tràn 0; trang tràn 0 |
  | Console lỗi / Request lỗi | 0 / 0 |
  | Dữ liệu thật | Không ghi DB; vẫn 9 dòng |

- Ảnh:
  - [anh/2026-12-17_21_loc-ngan-hang.png](anh/2026-12-17_21_loc-ngan-hang.png) — dữ liệu thật
  - [anh/2026-12-17_21_loc-ngan-hang-nhieu-ngan-hang.png](anh/2026-12-17_21_loc-ngan-hang-nhieu-ngan-hang.png) — dữ liệu mô phỏng nhiều ngân hàng, chọn `ACB`

## 5. Ghi chú / việc còn lại

- Có sửa `templates/sodautu.html`: nên **khởi động lại ứng dụng (`run_web.bat`)** rồi **Ctrl+F5**
  để nạp template mới. Trước khi khởi động lại, chỉ cần **Ctrl+F5** thì JS tự bù ô Ngân hàng.
- Danh sách ngân hàng lấy từ dữ liệu đã lưu của kênh Tiết kiệm; muốn thêm ngân hàng mới chỉ cần
  thêm/sửa giao dịch Tiết kiệm với tên ngân hàng đó, bộ lọc tự cập nhật sau khi lưu.
- Không cần chạy SQL mới; yêu cầu `db/them_cot_settlement_date.sql` của mục 69 vẫn cần chạy nếu chưa chạy.
