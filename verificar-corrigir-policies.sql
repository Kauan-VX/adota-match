-- ==========================================
-- VERIFICAR E CORRIGIR POLICIES PARA SIGNUP
-- ==========================================

-- 1. Verificar policies atuais na tabela profiles
SELECT 
    schemaname,
    tablename,
    policyname,
    permissive,
    roles,
    cmd,
    qual,
    with_check
FROM pg_policies 
WHERE schemaname = 'public' 
  AND tablename = 'profiles';

-- 2. Verificar policies na tabela user_roles
SELECT 
    schemaname,
    tablename,
    policyname,
    permissive,
    roles,
    cmd,
    qual,
    with_check
FROM pg_policies 
WHERE schemaname = 'public' 
  AND tablename = 'user_roles';

-- 3. Verificar se RLS está ativo
SELECT 
    tablename,
    rowsecurity
FROM pg_tables
WHERE schemaname = 'public'
  AND tablename IN ('profiles', 'user_roles');

-- ==========================================
-- CORRIGIR POLICIES SE NECESSÁRIO
-- ==========================================

-- Permitir INSERT em profiles durante signup
DROP POLICY IF EXISTS "Users can insert own profile" ON profiles;
CREATE POLICY "Users can insert own profile" 
ON profiles FOR INSERT 
TO authenticated 
WITH CHECK (auth.uid() = user_id);

-- Permitir INSERT em user_roles durante signup
DROP POLICY IF EXISTS "Users can insert own role" ON user_roles;
CREATE POLICY "Users can insert own role" 
ON user_roles FOR INSERT 
TO authenticated 
WITH CHECK (auth.uid() = user_id);

-- Verificar resultado
SELECT '✅ Policies criadas com sucesso!' as status;

SELECT 
    'PROFILES' as tabela,
    policyname,
    cmd
FROM pg_policies 
WHERE tablename = 'profiles'
UNION ALL
SELECT 
    'USER_ROLES' as tabela,
    policyname,
    cmd
FROM pg_policies 
WHERE tablename = 'user_roles'
ORDER BY tabela, cmd;
