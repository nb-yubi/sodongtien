# Phím Enter không gửi được tin nhắn trong OpenCode

- **Thời gian:** 2026-12-12 21:50
- **Loại:** Kiểm tra / Sửa lỗi (công cụ, không phải mã dự án)
- **Tệp liên quan:** không có tệp dự án; cấu hình `~/.config/opencode/cli.json` (hiện chưa tồn tại)
- **Trạng thái:** Hoàn tất (giải thích + phương án)

## Yêu cầu (nguyên văn)

> sao tôi gõ yêu cầu bạn không cho enter?

## 1. Nội dung hiện tại (trước khi sửa)

- OpenCode CLI v2.5.1 trên Windows, terminal mặc định.
- Chưa có `~/.config/opencode/cli.json`, chỉ có `opencode.jsonc` chứa `$schema`.
  Vì vậy toàn bộ phím tắt đang chạy theo mặc định của V2.
- Mặc định liên quan (theo tài liệu keybinds):
  - `input.submit` = `return` → Enter gửi tin nhắn.
  - `input.newline` = `shift+return, ctrl+return, alt+return, ctrl+j` → xuống dòng.
  - `prompt.queue` = `<leader>return` (leader mặc định `ctrl+x`).
  - `dialog.select.submit` = `return`, `prompt.autocomplete.select` = `return`
    → khi có hộp thoại/gợi ý đang mở, Enter chọn mục đó thay vì gửi.

## 2. Nội dung sau khi sửa

Chưa thay đổi tệp nào. Đề xuất (chờ người dùng chọn) thêm `cli.json` để cố định phím gửi:

```json
{
  "$schema": "https://opencode.ai/v2/cli.json",
  "keybinds": {
    "input.submit": "return",
    "input.newline": "shift+return"
  }
}
```

Hoặc đổi sang kiểu "Enter xuống dòng, Ctrl+Enter gửi":

```json
{
  "$schema": "https://opencode.ai/v2/cli.json",
  "keybinds": {
    "input.submit": "ctrl+return",
    "input.newline": "return"
  }
}
```

## 3. Thay đổi chi tiết

| Hạng mục | Trước | Sau |
|---|---|---|
| Cấu hình phím | Mặc định (Enter gửi) | Chưa đổi; đã nêu 2 phương án |

## 4. Kiểm chứng

- `opencode --version` → `2.5.1`.
- Kiểm tra `~/.config/opencode`: có `opencode.jsonc`, `service.json`, `node_modules`; **không** có `cli.json`.
- Đối chiếu bảng keybinds chính thức của V2 (https://opencode.ai/docs/cli/keybinds).

## 5. Ghi chú / việc còn lại

Các nguyên nhân thường gặp khi Enter "không ăn":

1. Đang mở hộp thoại xin quyền / câu hỏi / danh sách gợi ý → Enter dùng để chọn; nhấn `Esc` rồi Enter.
2. Trợ lý đang chạy → tin nhắn bị xếp hàng chờ thay vì gửi ngay; quản lý bằng `<leader>q` (Ctrl+X rồi Q).
3. Bộ gõ tiếng Việt (EVKey/UniKey) giữ Enter để chốt từ.
4. Phím tắt bị đổi ở `cli.json` hoặc qua `OPENCODE_CLI_CONFIG_CONTENT`.

Cần người dùng xác nhận đang dùng TUI, app desktop hay web để chốt phương án cấu hình.
