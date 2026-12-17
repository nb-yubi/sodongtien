-- Cột ngày tất toán sổ tiết kiệm (người dùng chọn tay bằng lịch).
-- Chạy một lần trong Supabase -> SQL Editor, sau đó khởi động lại ứng dụng.

alter table public.investment_transactions
    add column if not exists settlement_date date;

comment on column public.investment_transactions.settlement_date is
    'Ngày tất toán sổ tiết kiệm do người dùng chọn tay (NULL = chưa nhập)';

notify pgrst, 'reload schema';
