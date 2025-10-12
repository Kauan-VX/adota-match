-- ==========================================
-- CRIAR USUÁRIO ADMINISTRADOR (ADMIN)
-- ==========================================
-- Este script cria um usuário admin com acesso total ao sistema
-- O admin pode gerenciar raças, instituições, adotantes e todo o sistema

-- INSTRUÇÕES:
-- 1. Primeiro crie o usuário via Supabase Dashboard:
--    Authentication → Users → Add User
--    Email: admin@adoptspark.com (ou outro email de sua preferência)
--    Password: (escolha uma senha forte)
--    Copie o UUID gerado (user_id)
--
-- 2. Substitua 'SEU-UUID-AQUI' abaixo pelo UUID copiado
-- 3. Execute este script no SQL Editor do Supabase

-- ==========================================
-- CONFIGURAÇÃO
-- ==========================================
DO $$
DECLARE
    -- ⚠️ SUBSTITUA ESTE UUID PELO ID DO USUÁRIO CRIADO NO PASSO 1
    admin_user_id UUID := 'SEU-UUID-AQUI'; -- Ex: 'a1b2c3d4-e5f6-7890-abcd-ef1234567890'
    
    -- Dados do perfil admin
    admin_name VARCHAR := 'Administrador';
    admin_email VARCHAR := 'admin@adoptspark.com';
    admin_phone VARCHAR := '(11) 99999-9999';
BEGIN
    RAISE NOTICE '🔧 Iniciando criação do usuário admin...';
    
    -- ==========================================
    -- 1. CRIAR PERFIL (profiles)
    -- ==========================================
    INSERT INTO public.profiles (user_id, full_name, email, phone)
    VALUES (
        admin_user_id,
        admin_name,
        admin_email,
        admin_phone
    )
    ON CONFLICT (user_id) DO UPDATE
    SET 
        full_name = EXCLUDED.full_name,
        email = EXCLUDED.email,
        phone = EXCLUDED.phone;
    
    RAISE NOTICE '✅ Perfil criado/atualizado';
    
    -- ==========================================
    -- 2. DEFINIR ROLE COMO ADMIN (user_roles)
    -- ==========================================
    INSERT INTO public.user_roles (user_id, role)
    VALUES (admin_user_id, 'admin')
    ON CONFLICT (user_id) DO UPDATE
    SET role = 'admin';
    
    RAISE NOTICE '✅ Role definida como ADMIN';
    
    -- ==========================================
    -- 3. ATUALIZAR METADATA NO AUTH (opcional mas recomendado)
    -- ==========================================
    -- Isso permite que as policies que usam raw_user_meta_data->>'role' funcionem
    UPDATE auth.users
    SET raw_user_meta_data = 
        COALESCE(raw_user_meta_data, '{}'::jsonb) || 
        jsonb_build_object('role', 'admin')
    WHERE id = admin_user_id;
    
    RAISE NOTICE '✅ Metadata atualizada no auth.users';
    
    RAISE NOTICE '🎉 Usuário admin criado com sucesso!';
    RAISE NOTICE '📧 Email: %', admin_email;
    RAISE NOTICE '🔑 User ID: %', admin_user_id;
END $$;

-- ==========================================
-- VERIFICAÇÃO
-- ==========================================
-- Verifica se o admin foi criado corretamente
SELECT '========================================' as separator;
SELECT '🔍 VERIFICANDO CRIAÇÃO DO ADMIN' as status;
SELECT '========================================' as separator;

-- 1. Verificar perfil
SELECT 
    '✅ Perfil' as item,
    user_id,
    full_name,
    email,
    phone
FROM public.profiles 
WHERE user_id = 'SEU-UUID-AQUI'; -- ⚠️ Substitua aqui também

-- 2. Verificar role
SELECT 
    '✅ Role' as item,
    user_id,
    role
FROM public.user_roles 
WHERE user_id = 'SEU-UUID-AQUI'; -- ⚠️ Substitua aqui também

-- 3. Verificar metadata do auth
SELECT 
    '✅ Auth Metadata' as item,
    id as user_id,
    email,
    raw_user_meta_data->>'role' as role_in_metadata
FROM auth.users 
WHERE id = 'SEU-UUID-AQUI'; -- ⚠️ Substitua aqui também

SELECT '========================================' as separator;
SELECT '🎉 Se aparecerem 3 linhas acima, o admin foi criado!' as status;
SELECT '🔐 Agora você pode fazer login com:' as instrucoes;
SELECT 'Email: admin@adoptspark.com' as email;
SELECT 'Senha: (a senha que você definiu no passo 1)' as senha;
SELECT '========================================' as separator;

-- ==========================================
-- PERMISSÕES DO ADMIN
-- ==========================================
-- O admin tem acesso total:
-- ✅ Gerenciar raças (CRUD completo na tabela breeds)
-- ✅ Gerenciar instituições (ver todas, suspender/reativar)
-- ✅ Gerenciar adotantes (ver todos, suspender/reativar)
-- ✅ Gerenciar pets (ver todos os pets de todas instituições)
-- ✅ Gerenciar aplicações (ver todas as candidaturas)
-- ✅ Gerenciar user_roles (promover/rebaixar usuários)

-- NOTA: Para criar mais admins no futuro, basta:
-- 1. Criar usuário via Supabase Auth
-- 2. Rodar este script com o novo UUID
-- 3. Ou fazer via interface (se criar uma tela de admin)
