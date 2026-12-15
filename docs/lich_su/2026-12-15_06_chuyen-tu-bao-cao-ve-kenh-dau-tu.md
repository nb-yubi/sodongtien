# Chuyển từ báo cáo về kênh đầu tư

- **Thời gian:** 2026-12-15 15:43
- **Loại:** Điều chỉnh UI
- **Tệp liên quan:** `static/ledger.js`
- **Trạng thái:** Hoàn tất

## Yêu cầu (nguyên văn)

> kiểm tra giúp tôi khi tôi chọn BÁO CÁO/ CỔ PHIẾU xong rồi chọn CỔ PHIẾU ở menu KÊNH ĐẦU TƯ thì chương trình không chuyển sang UI kênh đầu tư/cổ phiếu?

## 1. Nội dung hiện tại (trước khi sửa)

Mục `Cổ phiếu` dưới `Kênh đầu tư` vẫn thay bộ lọc dữ liệu bằng `ledger.js`, nhưng khung báo cáo nhúng không được gỡ bỏ:

```javascript
veSoDauTu();
datActiveDanhMuc(nut);
dongRail();
if (!doiKen) return;
state.cat = catMoi;
renderBang();
```

Kết quả: giao diện Sổ đầu tư vẫn ẩn và iframe Báo cáo tiếp tục hiển thị.

## 2. Nội dung sau khi sửa

Trước khi áp dụng bộ lọc kênh đầu tư, chương trình gỡ khung báo cáo nhúng và hiện lại vùng Sổ đầu tư:

```javascript
function thoatBaoCaoNhung() {
  var report = document.querySelector('.report-inline-view');
  if (report) report.remove();
  var body = document.querySelector('.app .body');
  if (body) {
    body.hidden = false;
    body.style.display = '';
  }
}
```

Mục `Chi tiêu` trong `Kênh đầu tư` cũng thoát khung báo cáo trước khi mở màn hình Chi tiêu nhúng.

## 3. Thay đổi chi tiết

| Hạng mục | Trước | Sau |
|---|---|---|
| Chọn kênh trong khi báo cáo đang mở | Chỉ đổi bộ lọc; iframe vẫn còn | Gỡ iframe và hiện lại nội dung Sổ đầu tư |
| Chọn `Cổ phiếu` | Không thoát báo cáo | Chuyển sang danh mục Cổ phiếu |
| Chọn kênh khác | Không thoát báo cáo | Chuyển sang kênh tương ứng |
| Chọn `Chi tiêu` | Có thể giữ báo cáo hiện | Thoát báo cáo rồi mở Chi tiêu |

## 4. Kiểm chứng

- JavaScript `ledger.js` được bổ sung hàm thoát khung báo cáo nhúng.
- Hàm được gọi khi chọn mục kênh đầu tư hoặc mục Chi tiêu.
