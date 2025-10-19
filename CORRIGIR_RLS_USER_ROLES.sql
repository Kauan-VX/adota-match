-- CORRIGIR RLS POLICIES PARA ADMIN PODER VER TODOS OS USERS

-- 1. DROP das policies conflitantes
DROP POLICY IF EXISTS "user_roles_select_allow" ON public.user_roles;

-- 2. Criar policy corrigida: Admin pode ver TODAS as roles
CREATE POLICY "admin_select_all_roles" 
  ON public.user_roles 
  FOR SELECT 
  USING (has_role(auth.uid(), 'admin'::app_role));

-- 3. Manter policy para usuários verem suas próprias roles
-- (já existe: "Users can view own roles")

-- 4. Verificar policies após correção
SELECT 
  policyname,
  permissive,
  roles,
  qual,
  with_check
FROM pg_policies
WHERE tablename = 'user_roles'
ORDER BY policyname;
