# Bỏ chú thích trên tiêu đề cột và thêm ghi chú cuối bảng

- **Thời gian:** 2026-12-25 11:30
- **Loại:** Điều chỉnh UI
- **Tệp liên quan:** `templates/baocaoloilocophieu.html`, `static/pnl-report.css`, `docs/2.baocaoloilocophieu.md`
- **Trạng thái:** Hoàn tất

## Yêu cầu (nguyên văn)

> THÊM GHI CHÚ VÀ XÓ NHỮNG CHỮ BỊ GẠCH
> (Ảnh: gạch đỏ `(GỒM PHÍ)` dưới `TỔNG TIỀN MUA` và `(TRỪ PHÍ+THUẾ)` dưới `TỔNG TIỀN BÁN`; ô trắng ghi `thêm ghi chú: TỔNG TIỀN MUA: đã GỒM PHÍ / TỔNG TIỀN BÁN: đã TRỪ PHÍ VÀ THUẾ`, mũi tên sang vùng cuối bảng bên phải)

## 1. Nội dung hiện tại (trước khi sửa)

`templates/baocaoloilocophieu.html` (trước):

```html
                <th class="ta-r">TỔNG TIỀN MUA<br>(GỒM PHÍ)</th>
```

```html
                <th class="ta-r">TỔNG TIỀN BÁN<br>(TRỪ PHÍ+THUẾ)</th>
```

```html
          <span id="report-count">0 mã</span>
          <span class="muted" id="report-price-note" hidden></span>
        </div>
```

## 2. Nội dung sau khi sửa

`templates/baocaoloilocophieu.html` (sau):

```html
                <th class="ta-r">TỔNG TIỀN MUA</th>
```

```html
                <th class="ta-r">TỔNG TIỀN BÁN</th>
```

```html
          <span id="report-count">0 mã</span>
          <span class="muted" id="report-price-note" hidden></span>
          <span class="pnl-money-note" id="report-money-note">TỔNG TIỀN MUA: đã GỒM PHÍ · TỔNG TIỀN BÁN: đã TRỪ PHÍ VÀ THUẾ</span>
        </div>
```

`static/pnl-report.css` (sau):

```css
.pnl-money-note {
  margin-left: auto;
  text-align: right;
  color: var(--on-surface-variant);
}
```

`templates/baocaoloilocophieu.html` (sau): cache-bust `pnl-report.css?v=202612251130`.

`docs/2.baocaoloilocophieu.md` (sau): mục 6 và mục 9 ghi ghi chú cuối bảng thay cho chú thích trên tiêu đề.

## 3. Thay đổi chi tiết

| Hạng mục | Trước | Sau |
|---|---|---|
| Tiêu đề cột `TỔNG TIỀN MUA` | `TỔNG TIỀN MUA` + `(GỒM PHÍ)` | `TỔNG TIỀN MUA` |
| Tiêu đề cột `TỔNG TIỀN BÁN` | `TỔNG TIỀN BÁN` + `(TRỪ PHÍ+THUẾ)` | `TỔNG TIỀN BÁN` |
| Cuối bảng (`.table-foot`) | Không có | `TỔNG TIỀN MUA: đã GỒM PHÍ · TỔNG TIỀN BÁN: đã TRỪ PHÍ VÀ THUẾ` (căn phải) |

## 4. Kiểm chứng

- Chỉ đổi nội dung tiêu đề và thêm ghi chú tĩnh trong `.table-foot`, không đổi logic dữ liệu.

## 5. Ghi chú / việc còn lại

- Cần tải lại trang trên trình duyệt (Ctrl+F5) để kiểm tra trực quan.
