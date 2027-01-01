-- =====================================================================
-- BẢO MẬT ĐĂNG NHẬP (tuỳ chọn, khuyến nghị)
-- Chạy toàn bộ file này trong Supabase -> SQL Editor.
-- Sau khi chạy: bỏ dấu # ở dòng AUTH_RPC=dang_nhap trong .env rồi khởi động lại app.
--
-- Mô hình: mật mã lưu dạng bcrypt (pgcrypto) trong cột password_hash của bảng users;
-- client chỉ gọi hàm dang_nhap(), không đọc được bảng users.
-- =====================================================================

-- 1) Bật pgcrypto (Supabase để extension trong schema extensions)
create extension if not exists pgcrypto with schema extensions;

-- 2) Cột password_hash phải đủ dài để chứa chuỗi băm (bcrypt ~60, scrypt ~87 ký tự)
alter table public.users alter column password_hash type text;

-- 3) Hàm kiểm tra đăng nhập: chạy bằng quyền chủ bảng, không trả mật mã/hash
create or replace function public.dang_nhap(p_account text, p_pass text)
returns text
language sql
security definer
set search_path = public, extensions
as $$
  select u.username
  from public.users u
  where u.username = p_account
    and u.status = 'active'
    and u.password_hash = extensions.crypt(p_pass, u.password_hash)
  limit 1;
$$;

revoke all on function public.dang_nhap(text, text) from public;
grant execute on function public.dang_nhap(text, text) to anon, authenticated;

-- 4) Chuyển mật mã thô hiện có sang bcrypt (bỏ qua giá trị đã là bcrypt/scrypt)
update public.users
set password_hash = extensions.crypt(password_hash, extensions.gen_salt('bf', 12))
where password_hash not like '$2%'
  and password_hash not like 'scrypt$%';

-- Nếu tài khoản đã bị app nâng cấp sang scrypt (không thể dịch ngược),
-- đặt lại mật mã trực tiếp bằng câu lệnh sau (đổi giá trị cho đúng):
-- update public.users
-- set password_hash = extensions.crypt('mat-khau-moi', extensions.gen_salt('bf', 12))
-- where username = 'NB';

-- 5) Chặn client đọc/ghi trực tiếp bảng users; chỉ dùng qua hàm dang_nhap()
do $$
declare p record;
begin
  for p in
    select policyname
    from pg_policies
    where schemaname = 'public' and tablename = 'users'
  loop
    execute format('drop policy %I on public.users', p.policyname);
  end loop;
end $$;

alter table public.users enable row level security;
revoke all on public.users from anon, authenticated;

-- 6) Nạp lại schema cache của PostgREST
notify pgrst, 'reload schema';
