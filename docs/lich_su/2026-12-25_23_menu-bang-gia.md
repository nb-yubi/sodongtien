# Menu Bảng Giá — giá cao nhất 1–6 tháng, giá TB 6 tháng, giá hiện tại

- **Thời gian:** 2026-12-25 13:50
- **Loại:** UI mới
- **Tệp liên quan:** `specs/spec-menu-bang-gia.md`, `bc_banggia.py`, `app.py`, `templates/bc_banggia.html`, `static/bc_banggia.css`, `static/bc_banggia.js`, `templates/baocaoloilocophieu.html`, `templates/sodautu.html`, `templates/quanlydongtien.html`, `templates/quanlychitieu.html`, `tests/test_bc_banggia.py`
- **Trạng thái:** Hoàn tất

## Yêu cầu (nguyên văn)

> Thực hiện theo `specs/spec-menu-bang-gia.md`: thêm menu **Bảng giá** trong nhóm **Báo cáo**, ngay sau **Cổ phiếu**; source để riêng trong file `bc_banggia`; UI chỉ gồm 2 tầng tìm kiếm và thao tác; hiển thị giá cao nhất 6/5/4/3/2/1 tháng, giá trung bình 6 tháng, giá hiện tại; nguồn giá giống kênh Cổ phiếu (SSI iBoard + VNDirect); mã mặc định lấy từ Sổ Đầu Tư Cổ phiếu, người dùng thêm/xóa mã tạm trong phiên (không lưu DB).

## 1. Nội dung hiện tại (trước khi sửa)

Chưa có menu Bảng giá. Nhóm **Báo cáo** trên 4 template chỉ có `Cổ phiếu` rồi `Dòng tiền`:

```html
          <a class="rail__item" href="{{ url_for('sodautu.bao_cao_loi_lo') }}" data-report-view="stock"><span>Cổ phiếu</span></a>
          <a class="rail__item" href="{{ url_for('cash.trang_chu') }}" data-report-view="cash"><span>Dòng tiền</span></a>
```

`app.py` chưa đăng ký blueprint `bc_banggia`.

## 2. Nội dung sau khi sửa

### 2.1. Menu Bảng giá sau `Cổ phiếu` (cả 4 template)

Ví dụ `templates/sodautu.html` (sau) — các template khác tương tự:

```html
          <a class="rail__item" href="{{ url_for('sodautu.bao_cao_loi_lo') }}" data-report-view="stock"><span>Cổ phiếu</span></a>
          <a class="rail__item" href="{{ url_for('bc_banggia.trang_chu') }}"><span>Bảng giá</span></a>
          <a class="rail__item" href="{{ url_for('cash.trang_chu') }}" data-report-view="cash"><span>Dòng tiền</span></a>
```

`app.py` (sau):

```python
from sodautu import bp as sodautu_bp
from bc_banggia import bp as bc_banggia_bp
...
app.register_blueprint(cash_bp, url_prefix="/sodautu/dong-tien")
app.register_blueprint(bc_banggia_bp, url_prefix="/sodautu/bang-gia")
```

### 2.2. Source riêng `bc_banggia.py`

- Blueprint `bc_banggia`, tự chứa toàn bộ logic (không dùng chung source với chương trình khác).
- `GET /sodautu/bang-gia/` → `templates/bc_banggia.html` (hỗ trợ `?embed=1`).
- `GET /sodautu/bang-gia/api/data` → danh sách mã mặc định: các `asset` khác rỗng trong `investment_transactions` với `category = 'Cổ phiếu'`, in hoa, sắp xếp A→Z.
- `POST /sodautu/bang-gia/api/tinh-gia` nhận `{ "tickers": [...], "refresh": bool }`:
  - Kiểm tra mã `^[A-Z0-9]{2,12}$`, tối đa 100 mã, loại trùng.
  - Lịch sử `high`/`close` theo phiên 6 tháng từ VNDirect (`api-finfo.vndirect.com.vn/v4/stock_prices`, giá nghìn đồng × 1000 ra đồng).
  - `Cao nhất N tháng` = max `high` trong cửa sổ N tháng theo lịch tính đến hôm nay (N = 6, 5, 4, 3, 2, 1).
  - `Giá TB 6 tháng` = trung bình `close` các phiên trong 6 tháng.
  - `Giá hiện tại` = SSI iBoard (`matchedPrice`, `lastMatchedPrice`, `closePrice`, `refPrice`), dự phòng `close` phiên gần nhất từ VNDirect.
  - Cache ngắn 5 phút trong phiên theo `(mã, ngày)`; `refresh: true` buộc lấy lại. Mã lỗi/không có dữ liệu trả `ok: false` kèm `error` riêng từng mã, không làm hỏng cả bảng.

### 2.3. Giao diện `templates/bc_banggia.html` + `static/bc_banggia.*`

- Dùng chung khung rail/topbar, token `ledger.css`, `theme.css` + `theme.js` (sáng/tối).
- Rail: nhóm **Báo cáo** có `Cổ phiếu` → `Bảng giá` (đang chọn) → `Dòng tiền`; ghi chú nguồn giá ở chân rail.
- **Tầng tìm kiếm:** ô tìm theo mã cổ phiếu, lọc nhanh các mã đang hiển thị trong bảng.
- **Tầng thao tác:** ô nhập mã + nút `Thêm mã`, nút `Làm mới giá`, nút xóa từng mã ở cuối dòng, bảng 10 cột:
  `Mã CP | Cao nhất 6 tháng | 5 tháng | 4 tháng | 3 tháng | 2 tháng | 1 tháng | Giá TB 6 tháng | Giá hiện tại | Xóa`.
- Trạng thái tải từng dòng (`Đang tải…` → số tiền / `Không có dữ liệu`), toast cảnh báo khi mã sai/trùng, làm mới giá và xóa mã.
- Không lưu DB/localStorage cho danh sách mã: tải lại trang quay về danh sách mặc định.

## 3. Thay đổi chi tiết

| Hạng mục | Trước | Sau |
|---|---|---|
| Menu Báo cáo | Chỉ `Cổ phiếu`, `Dòng tiền` | Thêm `Bảng giá` sau `Cổ phiếu` ở cả 4 template |
| Blueprint | Chưa có | `bc_banggia` tại `/sodautu/bang-gia` |
| API danh sách mã | Chưa có | `GET /sodautu/bang-gia/api/data` |
| API tính giá | Chưa có | `POST /sodautu/bang-gia/api/tinh-gia` |
| Giao diện | Chưa có | `templates/bc_banggia.html`, `static/bc_banggia.css`, `static/bc_banggia.js` |
| Theme | — | Hỗ trợ sáng/tối qua `theme.css`, `theme.js` |
| Lưu trữ | — | Không lưu — danh sách mặc định mỗi lần tải trang |

## 4. Kiểm chứng

- `node --check static\bc_banggia.js` và `py_compile bc_banggia.py app.py`: đạt.
- `unittest tests.test_bc_banggia -v`: 4/4 đạt (lùi tháng kẹp cuối tháng, tính high/avg6/giá hiện tại + fallback, lỗi dữ liệu rỗng, kiểm tra mã hợp lệ).
- Gọi thật API: `_lay_chi_so('TCB', True)` → `ok: True`, `highs: {1: 21850, 2: 34200, 3: 34400, 4: 35200, 5: 35200, 6: 35200}`, `avg6: 28468`, `current: 18200` (SSI iBoard), `sessions: 128`.
- Test client Flask: `GET /sodautu/bang-gia/` 200; `GET .../api/data` trả 6 mã `['BSR','CTG','DPG','HCM','TCB','VAB']`; `POST .../api/tinh-gia` với TCB trả 200; mã không hợp lệ trả 400.
- Kiểm tra trình duyệt (Chromium headless): trang tải 0 lỗi console, 0 request lỗi; lọc tìm kiếm hoạt động; thêm `FPT` (ra 7 mốc giá), chặn mã sai, xóa mã còn 6 mã; chuyển giao diện tối hoạt động (`data-theme="dark"`).

## 5. Ghi chú / việc còn lại

- Không có khuyến nghị mua/bán/giữ.
- Danh sách mã không lưu bền theo quyết định của người dùng (mỗi lần tải lại về mặc định từ Sổ Đầu Tư Cổ phiếu).
- Giá hiển thị theo VNĐ, làm tròn đồng.
