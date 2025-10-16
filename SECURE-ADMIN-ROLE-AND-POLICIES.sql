-- ==========================================
-- SCRIPT: Proteger role 'admin' e policies úteis
-- Use no Supabase SQL Editor (executa como service role)
-- ==========================================

-- 1) Forçar role admin para o usuário (id conhecido)
UPDATE public.user_roles
SET role = 'admin'
WHERE user_id = '69f977ea-106a-4d86-a600-570f3a7d9e76';

-- 2) Proteger a tabela user_roles contra updates/inserts por clientes autenticados
--    Apenas a role de serviço (SQL Editor) ou funções seguras devem poder alterar essa tabela.
REVOKE ALL ON public.user_roles FROM authenticated;
GRANT SELECT ON public.user_roles TO authenticated;

-- (Se você quiser uma política que ainda permita leitura/checagem via EXISTS em policies, deixe SELECT liberado.)

-- 3) Policies recomendadas para profiles
-- Permitir INSERT quando é o próprio usuário OU quando o usuário é admin (verifica public.user_roles)
DROP POLICY IF EXISTS profiles_insert_own_or_admin ON public.profiles;
CREATE POLICY profiles_insert_own_or_admin ON public.profiles
FOR INSERT
TO authenticated
WITH CHECK (
  auth.uid() = user_id
  OR EXISTS (
    SELECT 1 FROM public.user_roles ur WHERE ur.user_id = auth.uid() AND ur.role = 'admin'
  )
);

-- Permitir UPDATE/DELETE apenas para o próprio usuário ou admin
DROP POLICY IF EXISTS profiles_update_own_or_admin_update ON public.profiles;
CREATE POLICY profiles_update_own_or_admin_update ON public.profiles
FOR UPDATE
TO authenticated
USING (
  auth.uid() = user_id
  OR EXISTS (
    SELECT 1 FROM public.user_roles ur WHERE ur.user_id = auth.uid() AND ur.role = 'admin'
  )
)
WITH CHECK (
  auth.uid() = user_id
  OR EXISTS (
    SELECT 1 FROM public.user_roles ur WHERE ur.user_id = auth.uid() AND ur.role = 'admin'
  )
);

DROP POLICY IF EXISTS profiles_update_own_or_admin_delete ON public.profiles;
CREATE POLICY profiles_update_own_or_admin_delete ON public.profiles
FOR DELETE
TO authenticated
USING (
  auth.uid() = user_id
  OR EXISTS (
    SELECT 1 FROM public.user_roles ur WHERE ur.user_id = auth.uid() AND ur.role = 'admin'
  )
);

-- Replace the single FOR ALL policy with per-action policies:
DROP POLICY IF EXISTS user_roles_select_allow ON public.user_roles;
CREATE POLICY user_roles_select_allow ON public.user_roles
FOR SELECT
TO authenticated
USING (true);

DROP POLICY IF EXISTS user_roles_insert_block ON public.user_roles;
CREATE POLICY user_roles_insert_block ON public.user_roles
FOR INSERT
TO authenticated
WITH CHECK (false);

DROP POLICY IF EXISTS user_roles_update_block ON public.user_roles;
CREATE POLICY user_roles_update_block ON public.user_roles
FOR UPDATE
TO authenticated
USING (false)
WITH CHECK (false);

DROP POLICY IF EXISTS user_roles_delete_block ON public.user_roles;
CREATE POLICY user_roles_delete_block ON public.user_roles
FOR DELETE
TO authenticated
USING (false);

-- Observação: para alterar user_roles no futuro, use o SQL Editor ou crie uma function segura que verifique se o chamador é admin (server-side) antes de atualizar.

-- 5) Opcional: criar função segura para promover usuário a admin (apenas service_role / supabase functions devem chamar)
-- Esta função deve ser criada e protegida (ex.: chamada via edge function autenticada pela service role)
--
-- CREATE OR REPLACE FUNCTION public.promote_to_admin(target_user UUID)
-- RETURNS void LANGUAGE plpgsql AS $$
-- BEGIN
--   UPDATE public.user_roles SET role = 'admin' WHERE user_id = target_user;
--   UPDATE auth.users SET raw_user_meta_data = COALESCE(raw_user_meta_data, '{}'::jsonb) || jsonb_build_object('role', 'admin') WHERE id = target_user;
-- END $$;
