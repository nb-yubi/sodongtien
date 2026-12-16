-- Cột lãi thực lãnh nhập thủ công cho các giao dịch Tiết kiệm.
-- Chạy một lần trong Supabase -> SQL Editor, sau đó khởi động lại ứng dụng.

alter table public.investment_transactions
    add column if not exists actual_interest numeric(18, 2)
    check (actual_interest is null or actual_interest >= 0);

comment on column public.investment_transactions.actual_interest is
    'Lãi thực lãnh do người dùng nhập (VNĐ)';

notify pgrst, 'reload schema';
