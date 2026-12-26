-- ============================================================================
-- BỔ SUNG CỘT CHỦ SỞ HỮU DỮ LIỆU + HOÀN THIỆN PHÂN QUYỀN NGƯỜI DÙNG
-- Chạy trong Supabase SQL Editor (PostgreSQL). An toàn chạy lại nhiều lần.
--
-- Mục đích:
--   1. Bảo đảm 3 bảng phân quyền (system_menus, user_menu_permissions,
--      user_audit_logs) và view tổng hợp tồn tại.
--   2. Thêm cột owner_username vào các bảng dữ liệu nghiệp vụ để mỗi tài khoản
--      chỉ thấy dữ liệu do chính tài khoản đó tạo.
--   3. Gán dữ liệu cũ chưa có chủ cho tài khoản đầu tiên (chủ hệ thống).
--   4. Cập nhật danh mục menu theo đường dẫn thật của ứng dụng và cấp toàn
--      quyền cho tài khoản đầu tiên để không bị khóa khỏi màn hình phân quyền.
-- ============================================================================
BEGIN;

-- ---------------------------------------------------------------------------
-- 1. Bảng phân quyền (nếu chưa có)
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.system_menus (
    menu_code   VARCHAR(48)  PRIMARY KEY,
    menu_name   VARCHAR(120) NOT NULL,
    description VARCHAR(255) NULL,
    icon_name   VARCHAR(48)  NULL,
    route_path  VARCHAR(160) NOT NULL,
    sort_order  INT          NOT NULL DEFAULT 0,
    is_active   BOOLEAN      NOT NULL DEFAULT TRUE
);

CREATE TABLE IF NOT EXISTS public.user_menu_permissions (
    id            VARCHAR(36) PRIMARY KEY,
    user_id       VARCHAR(36) NOT NULL REFERENCES public.users (id) ON DELETE CASCADE,
    menu_code     VARCHAR(48) NOT NULL REFERENCES public.system_menus (menu_code) ON DELETE CASCADE,
    can_see_menu  BOOLEAN     NOT NULL DEFAULT FALSE,
    can_view      BOOLEAN     NOT NULL DEFAULT FALSE,
    can_create    BOOLEAN     NOT NULL DEFAULT FALSE,
    can_edit      BOOLEAN     NOT NULL DEFAULT FALSE,
    can_delete    BOOLEAN     NOT NULL DEFAULT FALSE,
    can_export    BOOLEAN     NOT NULL DEFAULT FALSE,
    updated_by    VARCHAR(36) NULL,
    updated_at    TIMESTAMP   NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT uq_user_menu UNIQUE (user_id, menu_code)
);

CREATE TABLE IF NOT EXISTS public.user_audit_logs (
    id             VARCHAR(36) PRIMARY KEY,
    target_user_id VARCHAR(36) NOT NULL REFERENCES public.users (id) ON DELETE CASCADE,
    actor_user_id  VARCHAR(36) NULL,
    action_type    VARCHAR(32) NOT NULL
                   CHECK (action_type IN ('LOGIN', 'CREATE_USER', 'UPDATE_PERMISSIONS',
                                          'SUSPEND', 'REACTIVATE', 'RESET_PASSWORD')),
    detail_json    TEXT NULL,
    created_at     TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_ump_user_id ON public.user_menu_permissions (user_id);
CREATE INDEX IF NOT EXISTS idx_ual_target_created ON public.user_audit_logs (target_user_id, created_at DESC);

CREATE OR REPLACE VIEW public.v_user_permissions_summary AS
SELECT
    u.id,
    u.username,
    u.full_name,
    u.role_preset,
    u.status,
    u.last_login_at,
    COUNT(CASE WHEN p.can_see_menu THEN 1 END) AS visible_menu_count,
    SUM(
        (CASE WHEN p.can_view   THEN 1 ELSE 0 END) +
        (CASE WHEN p.can_create THEN 1 ELSE 0 END) +
        (CASE WHEN p.can_edit   THEN 1 ELSE 0 END) +
        (CASE WHEN p.can_delete THEN 1 ELSE 0 END) +
        (CASE WHEN p.can_export THEN 1 ELSE 0 END)
    ) AS total_action_permissions
FROM public.users u
LEFT JOIN public.user_menu_permissions p ON p.user_id = u.id
GROUP BY u.id, u.username, u.full_name, u.role_preset, u.status, u.last_login_at;

-- ---------------------------------------------------------------------------
-- 2. Thêm cột owner_username vào các bảng dữ liệu nghiệp vụ
-- ---------------------------------------------------------------------------
ALTER TABLE public.investment_transactions
    ADD COLUMN IF NOT EXISTS owner_username VARCHAR(64);
ALTER TABLE public.cash_flow_transactions
    ADD COLUMN IF NOT EXISTS owner_username VARCHAR(64);
ALTER TABLE public.expense_transactions
    ADD COLUMN IF NOT EXISTS owner_username VARCHAR(64);
ALTER TABLE public.expense_monthly_budgets
    ADD COLUMN IF NOT EXISTS owner_username VARCHAR(64);

CREATE INDEX IF NOT EXISTS idx_inv_owner ON public.investment_transactions (owner_username);
CREATE INDEX IF NOT EXISTS idx_cf_owner ON public.cash_flow_transactions (owner_username);
CREATE INDEX IF NOT EXISTS idx_exp_owner ON public.expense_transactions (owner_username);

-- ---------------------------------------------------------------------------
-- 3. Gán chủ cho dữ liệu cũ = tài khoản đầu tiên (nếu chưa có chủ)
-- ---------------------------------------------------------------------------
DO $$
DECLARE
    chu_cu VARCHAR(64);
BEGIN
    SELECT username INTO chu_cu FROM public.users ORDER BY created_at NULLS LAST, username LIMIT 1;
    IF chu_cu IS NOT NULL THEN
        UPDATE public.investment_transactions SET owner_username = chu_cu WHERE owner_username IS NULL;
        UPDATE public.cash_flow_transactions SET owner_username = chu_cu WHERE owner_username IS NULL;
        UPDATE public.expense_transactions SET owner_username = chu_cu WHERE owner_username IS NULL;
        UPDATE public.expense_monthly_budgets SET owner_username = chu_cu WHERE owner_username IS NULL;
    END IF;
END $$;

-- Ngân sách tháng phải tách theo từng tài khoản: đổi khóa chính
-- budget_month -> (budget_month, owner_username). Chạy sau khi đã gán chủ
-- để không bị lỗi NULL trong khóa chính.
DO $$
DECLARE
    ten_pk TEXT;
BEGIN
    SELECT c.conname INTO ten_pk
    FROM pg_constraint c
    JOIN pg_class t ON t.oid = c.conrelid
    JOIN pg_namespace n ON n.oid = t.relnamespace
    WHERE c.contype = 'p'
      AND t.relname = 'expense_monthly_budgets'
      AND n.nspname = 'public'
    LIMIT 1;
    IF ten_pk IS NOT NULL THEN
        EXECUTE format('ALTER TABLE public.expense_monthly_budgets DROP CONSTRAINT %I', ten_pk);
    END IF;
    ALTER TABLE public.expense_monthly_budgets
        ADD CONSTRAINT expense_monthly_budgets_pkey PRIMARY KEY (budget_month, owner_username);
END $$;

-- ---------------------------------------------------------------------------
-- 4. Danh mục menu theo đường dẫn thật của ứng dụng
-- ---------------------------------------------------------------------------
INSERT INTO public.system_menus (menu_code, menu_name, description, icon_name, route_path, sort_order, is_active) VALUES
('investment-ledger', 'Sổ giao dịch',          'Quản lý danh mục đầu tư & giao dịch',                'receipt_long',           '/sodautu/',                1, TRUE),
('stock-pnl-report',  'Báo cáo lời lỗ CP',     'Thống kê lãi lỗ thực nhận & tạm tính (gồm Bảng giá)', 'analytics',              '/sodautu/bao-cao-loi-lo',  2, TRUE),
('cash-flow',         'Quản lý dòng tiền',     'Theo dõi quỹ tiền mặt & tái đầu tư',                  'payments',               '/sodautu/dong-tien/',      3, TRUE),
('expense-manager',   'Quản lý chi tiêu',      'Sổ thu chi gia đình & hạn mức tháng',                 'shopping_bag',           '/sodautu/chi-tieu/',       4, TRUE),
('user-permissions',  'PHÂN QUYỀN HỆ THỐNG',   'Quản trị tài khoản & ma trận quyền',                  'admin_panel_settings',   '/phan-quyen/',             5, TRUE)
ON CONFLICT (menu_code) DO UPDATE SET
    menu_name = EXCLUDED.menu_name,
    description = EXCLUDED.description,
    icon_name = EXCLUDED.icon_name,
    route_path = EXCLUDED.route_path,
    sort_order = EXCLUDED.sort_order,
    is_active = TRUE;

-- Cấp toàn quyền cho tài khoản đầu tiên nếu tài khoản đó chưa có dòng phân quyền nào.
DO $$
DECLARE
    uid VARCHAR(36);
BEGIN
    SELECT id INTO uid FROM public.users ORDER BY created_at NULLS LAST, username LIMIT 1;
    IF uid IS NOT NULL AND NOT EXISTS (
        SELECT 1 FROM public.user_menu_permissions WHERE user_id = uid
    ) THEN
        INSERT INTO public.user_menu_permissions
            (id, user_id, menu_code, can_see_menu, can_view, can_create, can_edit, can_delete, can_export, updated_by, updated_at)
        SELECT
            gen_random_uuid()::text, uid, m.menu_code, TRUE, TRUE, TRUE, TRUE, TRUE, TRUE, uid, CURRENT_TIMESTAMP
        FROM public.system_menus m
        ON CONFLICT (user_id, menu_code) DO UPDATE SET
            can_see_menu = TRUE, can_view = TRUE, can_create = TRUE,
            can_edit = TRUE, can_delete = TRUE, can_export = TRUE,
            updated_at = CURRENT_TIMESTAMP;
    END IF;
END $$;

COMMIT;
