# Căn phải tiêu đề các cột số (Tổng tiền, Lãi dự tính, Lãi thực lãnh)

- **Thời gian:** 2026-12-17 20:02
- **Loại:** Điều chỉnh UI
- **Tệp liên quan:** `static/ledger.css`
- **Trạng thái:** Hoàn tất

## Yêu cầu (nguyên văn)

> Tổng tiền	Lãi dự tính	Lãi thực lãnh chỉnh canh phải giống như dữ liệu của các cột này

Phạm vi: bảng ở kênh **Tiết kiệm** (và các cột số cùng loại ở kênh khác dùng chung CSS).

## 1. Nội dung hiện tại (trước khi sửa)

`templates/sodautu.html` đã có sẵn lớp `ta-r` cho tiêu đề các cột số:

```html
                <th class="ta-r" id="ledger-amount-header">Tổng tiền</th>
                <th class="ta-r" id="ledger-total-difference-header">Tổng chênh lệch</th>
                <th class="ta-r" id="ledger-yield-header">Lãi / Kỳ vọng</th>
                <th class="ta-r" id="ledger-estimated-interest-header" style="display:none">Lãi dự tính</th>
                <th class="ta-r" id="ledger-actual-interest-header" style="display:none">Lãi thực lãnh</th>
```

`static/ledger.css` — nhưng rule tiêu đề bảng có độ ưu tiên cao hơn `.ta-r` nên
`text-align: left` luôn thắng, tiêu đề bị căn trái trong khi dữ liệu (`.ta-r`) căn phải:

```css
table.ledger thead th {
  position: sticky;
  top: 0;
  z-index: 2;
  padding: 9px 10px;
  background: var(--surface-low);
  border-bottom: 1px solid var(--outline-variant);
  font-family: var(--font-body);
  font-size: 11px;
  font-weight: 600;
  letter-spacing: 0.3px;
  text-transform: uppercase;
  color: var(--on-surface-variant);
  white-space: nowrap;
  text-align: left;
}
```

## 2. Nội dung sau khi sửa

`static/ledger.css` — thêm rule riêng cho `th.ta-r` để đè `text-align: left`:

```css
/* Tiêu đề các cột số căn phải trùng với dữ liệu bên dưới (đè rule text-align: left ở trên). */
table.ledger thead th.ta-r { text-align: right; }
```

## 3. Thay đổi chi tiết

| Hạng mục | Trước | Sau |
|---|---|---|
| Tiêu đề `Tổng tiền` | Căn trái | Căn phải, mép phải chữ trùng mép phải số liệu |
| Tiêu đề `Lãi dự tính` | Căn trái | Căn phải |
| Tiêu đề `Lãi thực lãnh` | Căn trái | Căn phải |
| Các tiêu đề số khác (`Giá hiện tại`, `Chênh lệch`, `Tổng chênh lệch`, `Lãi / Kỳ vọng`) | Căn trái | Cũng căn phải (dữ liệu các cột này vốn đã căn phải) |
| Tiêu đề chữ (`Ngày`, `Tài sản & chi tiết`, `Trạng thái`, `Thao tác`) | Căn trái | Không đổi |
| Template/JS | — | Không sửa; cả 3 tiêu đề vốn đã có lớp `ta-r` |

## 4. Kiểm chứng

- Kiểm thử trình duyệt headless (cookie QA tạm) trên server cổng 5000, màn 1280px, kênh Tiết kiệm:
  `getComputedStyle(th).textAlign = "right"` cho cả 3 cột; mép phải chữ tiêu đề trùng tuyệt đối mép
  phải chữ dữ liệu:

  | Cột | Tiêu đề (align / mép phải) | Dữ liệu (align / mép phải) | Khớp |
  |---|---|---|---|
  | Tổng tiền | right / 845px | right / 845px | Có |
  | Lãi dự tính | right / 973px | right / 973px | Có |
  | Lãi thực lãnh | right / 1129px | right / 1129px | Có |

  Bảng vẫn không tràn ngang (`.table-wrap` 990px), console lỗi 0 / request lỗi 0.

- Ảnh: [anh/2026-12-17_16_canh-phai-tieu-de-cot-so.png](anh/2026-12-17_16_canh-phai-tieu-de-cot-so.png)

## 5. Ghi chú / việc còn lại

- Chỉ sửa `static/ledger.css`; không cần khởi động lại app, chỉ **Ctrl+F5**.
- Tiêu đề `Thao tác` vẫn căn trái theo rule chung (không thuộc yêu cầu lần này).
