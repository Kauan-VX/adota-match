-- ==========================================
-- CRIAR ADMIN - VERSÃO FINAL ROBUSTA
-- ==========================================
-- DELETA usuário antigo + Cria novo COM RLS DESABILITADO
-- ==========================================

-- 🔓 DESABILITAR RLS TEMPORARIAMENTE
ALTER TABLE public.profiles DISABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_roles DISABLE ROW LEVEL SECURITY;

DO $$
DECLARE
    v_user_id UUID;
    v_encrypted_password TEXT;
    v_existing_id UUID;
BEGIN
    RAISE NOTICE '════════════════════════════════════════';
    RAISE NOTICE '🔧 Criando admin (RLS DESABILITADO)...';
    RAISE NOTICE '════════════════════════════════════════';
    
    -- 🗑️ DELETAR USUÁRIO ANTIGO SE EXISTIR
    SELECT id INTO v_existing_id FROM auth.users WHERE email = 'sayceplayer@gmail.com';
    
    IF v_existing_id IS NOT NULL THEN
        RAISE NOTICE '⚠️  Usuário existente detectado! UUID: %', v_existing_id;
        RAISE NOTICE '🗑️  Deletando registros antigos...';
        
        -- Deletar em ordem reversa (foreign keys)
        DELETE FROM public.user_roles WHERE user_id = v_existing_id;
        DELETE FROM public.profiles WHERE user_id = v_existing_id;
        DELETE FROM auth.identities WHERE user_id = v_existing_id;
        DELETE FROM auth.users WHERE id = v_existing_id;
        
        RAISE NOTICE '✅ Registros antigos deletados!';
    END IF;
    
    -- Gerar NOVO UUID
    v_user_id := gen_random_uuid();
    
    -- Criptografar senha
    v_encrypted_password := crypt('Kauankvx2907', gen_salt('bf'));
    
    RAISE NOTICE '🔑 Novo UUID gerado: %', v_user_id;
    
    -- 1️⃣ CRIAR auth.users
    INSERT INTO auth.users (
        instance_id,
        id,
        aud,
        role,
        email,
        encrypted_password,
        email_confirmed_at,
        raw_app_meta_data,
        raw_user_meta_data,
        created_at,
        updated_at,
        confirmation_token,
        email_change_token_new,
        recovery_token
    ) VALUES (
        '00000000-0000-0000-0000-000000000000',
        v_user_id,
        'authenticated',
        'authenticated',
        'sayceplayer@gmail.com',
        v_encrypted_password,
        NOW(),
        '{"provider":"email","providers":["email"]}'::jsonb,
        '{"full_name":"Kauan (Admin)","role":"admin"}'::jsonb,
        NOW(),
        NOW(),
        '',
        '',
        ''
    );
    
    RAISE NOTICE '✅ 1/4 - auth.users criado';
    
    -- 2️⃣ CRIAR auth.identities
    INSERT INTO auth.identities (
        id,
        user_id,
        identity_data,
        provider,
        provider_id,
        last_sign_in_at,
        created_at,
        updated_at
    ) VALUES (
        gen_random_uuid(),
        v_user_id,
        jsonb_build_object(
            'sub', v_user_id::text,
            'email', 'sayceplayer@gmail.com',
            'email_verified', true,
            'phone_verified', false
        ),
        'email',
        v_user_id::text,
        NOW(),
        NOW(),
        NOW()
    );
    
    RAISE NOTICE '✅ 2/4 - auth.identities criado';
    
    -- 3️⃣ CRIAR profiles (RLS DESABILITADO)
    INSERT INTO public.profiles (
        user_id,
        full_name,
        email,
        phone
    ) VALUES (
        v_user_id,
        'Kauan (Admin)',
        'sayceplayer@gmail.com',
        '(00) 00000-0000'
    );
    
    RAISE NOTICE '✅ 3/4 - profiles criado';
    
    -- 4️⃣ CRIAR user_roles (RLS DESABILITADO)
    INSERT INTO public.user_roles (
        user_id,
        role
    ) VALUES (
        v_user_id,
        'admin'
    );
    
    RAISE NOTICE '✅ 4/4 - user_roles criado (ADMIN)';
    
    RAISE NOTICE '';
    RAISE NOTICE '════════════════════════════════════════';
    RAISE NOTICE '🎉 ADMIN CRIADO COM SUCESSO!';
    RAISE NOTICE '════════════════════════════════════════';
    RAISE NOTICE '📧 Email: sayceplayer@gmail.com';
    RAISE NOTICE '🔑 Senha: Kauankvx2907';
    RAISE NOTICE '🆔 UUID: %', v_user_id;
    RAISE NOTICE '';
    
EXCEPTION WHEN OTHERS THEN
    RAISE NOTICE '❌ ERRO: %', SQLERRM;
    RAISE;
END $$;

-- 🔒 REABILITAR RLS
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;

-- ═══════════════════════════════════════════════════════════
-- ✅ VERIFICAÇÃO COMPLETA
-- ═══════════════════════════════════════════════════════════

SELECT '═══════════════════════════════════════════════════════════' as "═════════";
SELECT '                    ✅ VERIFICAÇÃO                          ' as "═════════";
SELECT '═══════════════════════════════════════════════════════════' as "═════════";

-- auth.users
SELECT 
    '1. AUTH.USERS' as tabela,
    id,
    email,
    CASE WHEN email_confirmed_at IS NOT NULL THEN '✅ Confirmado' ELSE '❌ Não confirmado' END as status,
    raw_user_meta_data->>'role' as role
FROM auth.users 
WHERE email = 'sayceplayer@gmail.com';

-- auth.identities
SELECT 
    '2. AUTH.IDENTITIES' as tabela,
    user_id,
    provider,
    CASE WHEN last_sign_in_at IS NOT NULL THEN '✅ Já fez login' ELSE '⏳ Nunca logou' END as status
FROM auth.identities 
WHERE user_id IN (SELECT id FROM auth.users WHERE email = 'sayceplayer@gmail.com');

-- profiles
SELECT 
    '3. PROFILES' as tabela,
    user_id,
    full_name,
    email
FROM public.profiles 
WHERE email = 'sayceplayer@gmail.com';

-- user_roles
SELECT 
    '4. USER_ROLES' as tabela,
    user_id,
    role
FROM public.user_roles 
WHERE user_id IN (SELECT user_id FROM public.profiles WHERE email = 'sayceplayer@gmail.com');

SELECT '═══════════════════════════════════════════════════════════' as "═════════";
SELECT '                    🎯 PRONTO PARA LOGIN!                   ' as "═════════";
SELECT '═══════════════════════════════════════════════════════════' as "═════════";
SELECT '' as " ";
SELECT '🔐 CREDENCIAIS DE LOGIN:' as instrucao;
SELECT '   📧 Email: sayceplayer@gmail.com' as linha1;
SELECT '   🔑 Senha: Kauankvx2907' as linha2;
SELECT '' as " ";
SELECT '🌐 FAÇA LOGIN EM:' as url_titulo;
SELECT '   👉 http://localhost:5173/auth/login' as url;
SELECT '' as " ";
SELECT '⚠️  IMPORTANTE:' as aviso;
SELECT '   ❌ NÃO use /auth/admin-signup' as aviso1;
SELECT '   ✅ Use o LOGIN NORMAL (/auth/login)' as aviso2;
SELECT '   ✅ As credenciais acima já estão prontas' as aviso3;
SELECT '═══════════════════════════════════════════════════════════' as "═════════";
