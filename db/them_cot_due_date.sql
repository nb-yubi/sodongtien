-- Cột ngày đáo hạn sổ tiết kiệm (người dùng có thể chọn tay bằng lịch).
-- Chạy một lần trong Supabase -> SQL Editor, sau đó khởi động lại ứng dụng.

alter table public.investment_transactions
    add column if not exists due_date date;

comment on column public.investment_transactions.due_date is
    'Ngày đáo hạn sổ tiết kiệm (chọn tay; để trống thì UI tự tính từ tx_date + term_months)';

notify pgrst, 'reload schema';
