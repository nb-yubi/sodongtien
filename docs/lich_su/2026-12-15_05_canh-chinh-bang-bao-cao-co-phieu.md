# Căn chỉnh bảng báo cáo cổ phiếu

- **Thời gian:** 2026-12-15 15:09
- **Loại:** Điều chỉnh UI
- **Tệp liên quan:** `templates/baocaoloilocophieu.html`, `static/pnl-report.css`
- **Trạng thái:** Hoàn tất

## Yêu cầu (nguyên văn)

> hiện tại menu BÁO CÁO/ CỔ PHIẾU tiêu đề và dữ liệu hiển thị không ngay ngắn với nhau, bạn canh chỉnh giúp tôi

## 1. Nội dung hiện tại (trước khi sửa)

Bảng báo cáo dùng bố cục cột rộng thay đổi theo nội dung và chưa khóa lưới tiêu đề/dữ liệu:

```css
.pnl-table { min-width: 1120px; }
.pnl-table tbody td { vertical-align: middle; }
```

Các cột tiêu đề cũng có tổng chiều rộng không khớp hoàn toàn với CSS cột hiện hành.

## 2. Nội dung sau khi sửa

Bảng khóa bố cục theo chiều rộng cố định và căn tiêu đề/dữ liệu theo cùng quy tắc:

```css
.pnl-table {
  min-width: 1130px;
  table-layout: fixed;
}
.pnl-table thead th {
  height: 38px;
  vertical-align: middle;
}
.pnl-table tbody td {
  height: 48px;
  vertical-align: middle;
}
.pnl-table tbody td.ta-r {
  text-align: right;
}
```

Các cột trong `<colgroup>` được điều chỉnh thành tổng chiều rộng cố định 1130px.

## 3. Thay đổi chi tiết

| Hạng mục | Trước | Sau |
|---|---|---|
| Bố cục cột | Co giãn theo nội dung | Cố định bằng `table-layout: fixed` |
| Cột tiêu đề | Có thể lệch khỏi ô dữ liệu | Cùng chiều rộng và padding với ô dữ liệu |
| Cột số | Có thể lệch hàng | Căn phải và cùng chiều cao dòng |
| Cột Mã CP/Trạng thái | Căn trái tự nhiên | Căn trái thống nhất |

## 4. Kiểm chứng

- Kiểm tra tổng chiều rộng `<colgroup>` bằng 1130px.
- Kiểm tra CSS có khóa bố cục bảng và căn trái/phải theo từng loại cột.
