-- ==========================================
-- CRIAR ADMIN - VERSÃO SUPER SIMPLIFICADA
-- ==========================================
-- Execute DEPOIS de deletar o existente
-- ==========================================

DO $$
DECLARE
    v_user_id UUID;
    v_encrypted_password TEXT;
BEGIN
    -- Verificar se email está livre
    IF EXISTS (SELECT 1 FROM auth.users WHERE email = 'sayceplayer@gmail.com') THEN
        RAISE EXCEPTION '❌ Email ainda existe! Execute DELETAR-ADMIN-EXISTENTE.sql primeiro';
    END IF;
    
    RAISE NOTICE '════════════════════════════════════════';
    RAISE NOTICE '✨ Criando admin...';
    RAISE NOTICE '════════════════════════════════════════';
    
    -- Gerar UUID
    v_user_id := gen_random_uuid();
    v_encrypted_password := crypt('Kauankvx2907', gen_salt('bf'));
    
    RAISE NOTICE 'UUID: %', v_user_id;
    
    -- 1. auth.users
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
    RAISE NOTICE '✅ 1/4 auth.users';
    
    -- 2. auth.identities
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
        jsonb_build_object('sub', v_user_id::text, 'email', 'sayceplayer@gmail.com', 'email_verified', true),
        'email',
        v_user_id::text,
        NOW(),
        NOW(),
        NOW()
    );
    RAISE NOTICE '✅ 2/4 auth.identities';
    
    -- 3. profiles (DESABILITAR RLS)
    ALTER TABLE public.profiles DISABLE ROW LEVEL SECURITY;
    INSERT INTO public.profiles (user_id, full_name, email, phone)
    VALUES (v_user_id, 'Kauan (Admin)', 'sayceplayer@gmail.com', '(00) 00000-0000');
    ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
    RAISE NOTICE '✅ 3/4 profiles';
    
    -- 4. user_roles (DESABILITAR RLS)
    ALTER TABLE public.user_roles DISABLE ROW LEVEL SECURITY;
    INSERT INTO public.user_roles (user_id, role)
    VALUES (v_user_id, 'admin');
    ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;
    RAISE NOTICE '✅ 4/4 user_roles';
    
    RAISE NOTICE '';
    RAISE NOTICE '🎉 SUCESSO!';
    RAISE NOTICE 'Email: sayceplayer@gmail.com';
    RAISE NOTICE 'Senha: Kauankvx2907';
    RAISE NOTICE '';
    
END $$;

-- ═══════════════════════════════════════════════════════════
-- VERIFICAÇÃO
-- ═══════════════════════════════════════════════════════════

SELECT 'AUTH.USERS' as tabela, email, id
FROM auth.users WHERE email = 'sayceplayer@gmail.com';

SELECT 'AUTH.IDENTITIES' as tabela, provider, user_id
FROM auth.identities 
WHERE user_id = (SELECT id FROM auth.users WHERE email = 'sayceplayer@gmail.com');

SELECT 'PROFILES' as tabela, full_name, user_id
FROM public.profiles WHERE email = 'sayceplayer@gmail.com';

SELECT 'USER_ROLES' as tabela, role, user_id
FROM public.user_roles 
WHERE user_id = (SELECT id FROM auth.users WHERE email = 'sayceplayer@gmail.com');

SELECT '✅ Se apareceram 4 linhas acima, ESTÁ PRONTO!' as status;
