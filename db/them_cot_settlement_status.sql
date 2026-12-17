-- Cột trạng thái tất toán sổ tiết kiệm (người dùng có thể chọn tay).
-- Chạy một lần trong Supabase -> SQL Editor, sau đó khởi động lại ứng dụng.

alter table public.investment_transactions
    add column if not exists settlement_status text
    check (settlement_status is null or settlement_status in ('Chưa tất toán', 'Đã tất toán'));

comment on column public.investment_transactions.settlement_status is
    'Trạng thái tất toán do người dùng chọn tay (NULL = tự tính theo giao dịch)';

notify pgrst, 'reload schema';
