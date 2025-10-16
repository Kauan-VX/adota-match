-- ==========================================
-- VERIFICAR SE ADMIN EXISTE E QUAL O PROBLEMA
-- ==========================================

-- 1. Verificar se usuário existe em auth.users
SELECT 
    '🔍 AUTH.USERS' as tabela,
    id,
    email,
    email_confirmed_at,
    CASE 
        WHEN encrypted_password IS NOT NULL AND encrypted_password != '' THEN '✅ Tem senha'
        ELSE '❌ SEM SENHA'
    END as tem_senha,
    raw_user_meta_data,
    raw_app_meta_data,
    created_at
FROM auth.users 
WHERE email = 'sayceplayer@gmail.com';

-- 2. Verificar auth.identities
SELECT 
    '🔍 AUTH.IDENTITIES' as tabela,
    id,
    user_id,
    provider,
    identity_data,
    created_at
FROM auth.identities 
WHERE user_id IN (SELECT id FROM auth.users WHERE email = 'sayceplayer@gmail.com');

-- 3. Verificar profiles
SELECT 
    '🔍 PROFILES' as tabela,
    user_id,
    full_name,
    email,
    created_at
FROM public.profiles 
WHERE email = 'sayceplayer@gmail.com';

-- 4. Verificar user_roles
SELECT 
    '🔍 USER_ROLES' as tabela,
    user_id,
    role,
    created_at
FROM public.user_roles 
WHERE user_id IN (SELECT id FROM auth.users WHERE email = 'sayceplayer@gmail.com');

-- 5. Verificar RLS status
SELECT 
    '🔍 RLS STATUS' as tabela,
    tablename,
    CASE 
        WHEN rowsecurity THEN '🔒 ATIVO (pode bloquear)'
        ELSE '🔓 DESABILITADO'
    END as status_rls
FROM pg_tables
WHERE schemaname = 'public'
  AND tablename IN ('profiles', 'user_roles')
ORDER BY tablename;

-- 6. Contar usuários admin
SELECT 
    '🔍 TOTAL ADMINS' as info,
    COUNT(*) as quantidade
FROM public.user_roles
WHERE role = 'admin';

-- 7. Verificar se email está em uso
SELECT 
    '🔍 EMAIL EM USO?' as info,
    CASE 
        WHEN COUNT(*) > 0 THEN CONCAT('✅ SIM - ', COUNT(*), ' registro(s)')
        ELSE '❌ NÃO - Email disponível'
    END as resultado
FROM auth.users
WHERE email = 'sayceplayer@gmail.com';
