# Xóa menu Tiền mặt khỏi thanh điều hướng Sổ Đầu Tư

- **Thời gian:** 2026-12-24 15:01
- **Loại:** Điều chỉnh UI
- **Tệp liên quan:** `templates/sodautu.html`
- **Trạng thái:** Hoàn tất

## Yêu cầu (nguyên văn)

> xóa menu tiền mặt giúp tôi

Ảnh khoanh/gạch mục `Tiền mặt` trong nhóm `THU CHI` ở thanh điều hướng trái của Sổ Đầu Tư.

## 1. Nội dung hiện tại (trước khi sửa)

`templates/sodautu.html` (trước):

```html
        <div class="rail__children is-open" id="rail-con-thu-chi" data-rail-children>
          <button class="rail__item" type="button" data-cat="Tiền mặt">
            <span>Tiền mặt</span><span class="rail__count" data-count="Tiền mặt">0</span>
          </button>
          <button class="rail__item" type="button" data-view="nguon-tien">
            <span>Nguồn tiền</span>
          </button>
          <button class="rail__item" type="button" data-view="chi-tieu">
            <span>Chi tiêu</span>
          </button>
        </div>
```

## 2. Nội dung sau khi sửa

`templates/sodautu.html` (sau):

```html
        <div class="rail__children is-open" id="rail-con-thu-chi" data-rail-children>
          <button class="rail__item" type="button" data-view="nguon-tien">
            <span>Nguồn tiền</span>
          </button>
          <button class="rail__item" type="button" data-view="chi-tieu">
            <span>Chi tiêu</span>
          </button>
        </div>
```

Nhóm `THU CHI` còn lại `Nguồn tiền` và `Chi tiêu`. Dữ liệu kênh `Tiền mặt` và các phần xử lý liên quan trong `static/ledger.js` được giữ nguyên, chỉ bỏ mục menu lọc theo kênh `Tiền mặt` khỏi thanh điều hướng Sổ Đầu Tư.

## 3. Kiểm chứng

- Đã xóa `<button data-cat="Tiền mặt">` khỏi `#rail-con-thu-chi`.
- Không còn tham chiếu nào cần mục menu này để hiển thị `Nguồn tiền` / `Chi tiêu`.
- Các chức năng thêm/sửa giao dịch và dữ liệu kênh `Tiền mặt` không bị thay đổi.

## 4. Ghi chú / việc còn lại

- Cần tải lại trang trên trình duyệt để kiểm tra trực quan.
