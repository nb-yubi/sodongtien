# Chọn menu Báo cáo tại chỗ

- **Thời gian:** 2026-12-15 14:59
- **Loại:** Điều chỉnh UI
- **Tệp liên quan:** `templates/sodautu.html`, `templates/quanlychitieu.html`, `templates/baocaoloilocophieu.html`, `templates/quanlydongtien.html`, `static/rail-nav.js`, `static/ledger.css`, `sodautu.py`, `cash.py`
- **Trạng thái:** Hoàn tất

## Yêu cầu (nguyên văn)

> menu vẫn còn điều hướng sang menu khác, bạn điều chỉnh giúp tôi

## 1. Nội dung hiện tại (trước khi sửa)

Các mục con dưới `BÁO CÁO` là liên kết thông thường:

```html
<a class="rail__item" href="{{ url_for('sodautu.bao_cao_loi_lo') }}"><span>Cổ phiếu</span></a>
<a class="rail__item" href="{{ url_for('cash.trang_chu') }}"><span>Dòng tiền</span></a>
```

Nhấn mục con làm trình duyệt tải sang route trang mới, đổi thanh điều hướng và địa chỉ.

## 2. Nội dung sau khi sửa

Các mục con giữ liên kết dự phòng nhưng gắn thêm thuộc tính điều hướng tại chỗ:

```html
<a class="rail__item" href="{{ url_for('sodautu.bao_cao_loi_lo') }}" data-report-view="stock"><span>Cổ phiếu</span></a>
<a class="rail__item" href="{{ url_for('cash.trang_chu') }}" data-report-view="cash"><span>Dòng tiền</span></a>
```

Trong `static/rail-nav.js`, nhấn mục con:

```javascript
e.preventDefault();
moBaoCaoTaiCho(loai, nut);
history.replaceState(null, '', location.pathname + location.search);
```

Nội dung được nạp trong iframe nhúng; thanh menu bên trái vẫn được giữ nguyên và địa chỉ không đổi.

Trang báo cáo/dòng tiền hỗ trợ tham số nhúng `?embed=1` để ẩn thanh điều hướng bên trong iframe:

```python
return render_template("baocaoloilocophieu.html", embed=request.args.get("embed") == "1")
return render_template("quanlydongtien.html", embed=request.args.get("embed") == "1")
```

## 3. Thay đổi chi tiết

| Hạng mục | Trước | Sau |
|---|---|---|
| Nhấn `Cổ phiếu` | Tải trang Báo cáo lời lỗ cổ phiếu | Hiển thị báo cáo trong vùng nội dung tại chỗ |
| Nhấn `Dòng tiền` | Tải trang Quản lý dòng tiền | Hiển thị dòng tiền trong vùng nội dung tại chỗ |
| Thanh điều hướng | Có thể thay đổi theo template trang đích | Giữ nguyên |
| Thanh địa chỉ | Có thể đổi route | Không đổi |
| Menu `Trạng thái vị thế` | Vẫn còn trong một số bản/trình duyệt | Không còn trong các template hiện hành |

## 4. Kiểm chứng

- JavaScript `static/rail-nav.js` kiểm tra cú pháp thành công.
- Python `sodautu.py`, `cash.py`, `chitieu.py`, `app.py` kiểm tra compile thành công.
- Flask render thử hai route nhúng `?embed=1` trả HTTP 200.
- Trang đăng nhập và server port 5000 hoạt động sau khi khởi động lại.

## 5. Ghi chú / việc còn lại

Trình duyệt đã từng mở bản cũ có thể cần tải lại một lần để nạp JavaScript và CSS mới.
