# Làm rõ chữ trên thẻ KPI "Tổng vốn ròng" ở chế độ tối

- **Thời gian:** 2026-12-14 10:40
- **Loại:** Điều chỉnh UI
- **Tệp liên quan:** `static/theme.css` (thẻ KPI dùng class trong `templates/sodautu.html` + `static/ledger.css`)
- **Trạng thái:** Hoàn tất

## Yêu cầu (nguyên văn)

> hiển thị thông tin không rỏ, điều chỉnh lại
> (kèm ảnh: thẻ "TỔNG VỐN RÒNG" nền xanh đậm, số tiền `153.512.472 ₫` màu xanh navy đậm, gần như chìm vào nền)

## 1. Nội dung hiện tại (trước khi sửa)

`static/ledger.css`:

```css
.kpi--primary {
  background: linear-gradient(160deg, var(--primary-container), var(--primary) 70%);
  border-color: var(--primary);
  color: var(--on-primary);
}
```

`static/theme.css`:

```css
:root[data-theme="dark"] .kpi--primary {
  background: linear-gradient(160deg, var(--primary-container), #12303f 70%);
}

:root[data-theme="dark"] .kpi--primary .kpi__value--pos { color: #8cf5e4; }
```

Vấn đề: ở chế độ tối, `--on-primary: #00344e` (navy rất đậm) trong khi nền thẻ lại là
`--primary-container: #1b4965` → `#12303f`. Chữ (và icon) lấy `color: var(--on-primary)` nên
**đậm trên nền đậm**, tương phản khoảng 1,2:1 — gần như không đọc được. Chế độ sáng không bị vì
`--on-primary` ở đó là `#FFFFFF`.

## 2. Nội dung sau khi sửa

`static/theme.css`:

```css
:root[data-theme="dark"] .kpi--primary {
  background: linear-gradient(160deg, var(--primary-container), #12303f 70%);
  border-color: #2f6d92;
  /* Chữ trên thẻ KPI tối màu phải sáng: --on-primary ở chế độ tối là màu navy đậm,
     dùng nguyên sẽ thành chữ đậm trên nền đậm, gần như không đọc được. */
  color: #eaf6ff;
}

:root[data-theme="dark"] .kpi--primary .kpi__label { color: #b8dbf5; }
:root[data-theme="dark"] .kpi--primary .kpi__meta { color: rgba(234, 246, 255, 0.8); }
:root[data-theme="dark"] .kpi--primary .kpi__icon { color: rgba(234, 246, 255, 0.85); }
:root[data-theme="dark"] .kpi--primary .kpi__value--pos { color: #8cf5e4; }
```

## 3. Thay đổi chi tiết

| Hạng mục | Trước | Sau |
|---|---|---|
| Số tiền trên thẻ KPI (dark) | `#00344e` trên nền `#1b4965` → không đọc được | `#eaf6ff` trên nền `#1b4965` → rõ |
| Nhãn "TỔNG VỐN RÒNG" (dark) | `#c9e6ff` | `#b8dbf5` (dịu hơn, vẫn rõ) |
| Dòng mô tả dưới số tiền (dark) | `rgba(201,230,255,.78)` | `rgba(234,246,255,.8)` |
| Icon ví (dark) | thừa hưởng màu navy đậm | `rgba(234,246,255,.85)` |
| Viền thẻ (dark) | `var(--primary)` sáng | `#2f6d92` (dịu, không chói) |
| Chế độ sáng | — | không đổi |

## 4. Kiểm chứng

- Trình duyệt thật (Chromium headless), chế độ tối: `color` của `.kpi--primary` và `.kpi__value`
  = `rgb(234, 246, 255)`, icon `rgba(234, 246, 255, 0.85)`, không lỗi console.
  Ảnh: [`anh/2026-12-14_02_kpi-toi-sau.png`](anh/2026-12-14_02_kpi-toi-sau.png)
- Chế độ sáng vẫn như cũ: [`anh/2026-12-14_02_kpi-sang.png`](anh/2026-12-14_02_kpi-sang.png)
- Ba thẻ KPI còn lại (nền tối, chữ sáng) không bị ảnh hưởng.

## 5. Ghi chú / việc còn lại

- Cần `Ctrl + F5` để trình duyệt nạp `theme.css` mới.
- Các chỗ khác dùng `--on-primary` trên nền `--primary` (nút chính, mục menu đang chọn) vẫn đúng
  vì ở chế độ tối `--primary` là màu sáng `#a1cced`; lỗi chỉ xảy ra với thẻ KPI vì nền của nó là
  `--primary-container`.
