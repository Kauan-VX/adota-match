-- ==========================================
-- RECRIAR ADMIN COM TODAS AS COLUNAS NECESSÁRIAS
-- ==========================================

-- 1. DELETAR usuário existente
DO $$
DECLARE
    v_user_id UUID;
BEGIN
    SELECT id INTO v_user_id FROM auth.users WHERE email = 'sayceplayer@gmail.com';
    
    IF v_user_id IS NOT NULL THEN
        ALTER TABLE public.profiles DISABLE ROW LEVEL SECURITY;
        ALTER TABLE public.user_roles DISABLE ROW LEVEL SECURITY;
        
        DELETE FROM public.user_roles WHERE user_id = v_user_id;
        DELETE FROM public.profiles WHERE user_id = v_user_id;
        DELETE FROM auth.identities WHERE user_id = v_user_id;
        DELETE FROM auth.users WHERE id = v_user_id;
        
        ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
        ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;
        
        RAISE NOTICE '🗑️ Usuário deletado';
    END IF;
END $$;

-- 2. CRIAR com TODAS as colunas
DO $$
DECLARE
    v_user_id UUID;
    v_encrypted_password TEXT;
BEGIN
    v_user_id := gen_random_uuid();
    v_encrypted_password := crypt('Kauankvx2907', gen_salt('bf'));
    
    RAISE NOTICE '════════════════════════════════════════';
    RAISE NOTICE 'Criando admin completo...';
    RAISE NOTICE 'UUID: %', v_user_id;
    RAISE NOTICE '════════════════════════════════════════';
    
    -- Criar auth.users com TODAS as colunas
    INSERT INTO auth.users (
        instance_id,
        id,
        aud,
        role,
        email,
        encrypted_password,
        email_confirmed_at,
        invited_at,
        confirmation_token,
        confirmation_sent_at,
        recovery_token,
        recovery_sent_at,
        email_change_token_new,
        email_change,
        email_change_sent_at,
        last_sign_in_at,
        raw_app_meta_data,
        raw_user_meta_data,
        is_super_admin,
        created_at,
        updated_at,
        phone,
        phone_confirmed_at,
        phone_change,
        phone_change_token,
        phone_change_sent_at,
        email_change_token_current,
        email_change_confirm_status,
        banned_until,
        reauthentication_token,
        reauthentication_sent_at,
        is_sso_user,
        deleted_at
    ) VALUES (
        '00000000-0000-0000-0000-000000000000',
        v_user_id,
        'authenticated',
        'authenticated',
        'sayceplayer@gmail.com',
        v_encrypted_password,
        NOW(), -- email_confirmed_at
        NULL, -- invited_at
        '', -- confirmation_token
        NOW(), -- confirmation_sent_at
        '', -- recovery_token
        NULL, -- recovery_sent_at
        '', -- email_change_token_new
        '', -- email_change
        NULL, -- email_change_sent_at
        NULL, -- last_sign_in_at
        '{"provider":"email","providers":["email"]}'::jsonb,
        '{"full_name":"Kauan (Admin)","role":"admin"}'::jsonb,
        false, -- is_super_admin
        NOW(),
        NOW(),
        NULL, -- phone
        NULL, -- phone_confirmed_at
        '', -- phone_change
        '', -- phone_change_token
        NULL, -- phone_change_sent_at
        '', -- email_change_token_current
        0, -- email_change_confirm_status
        NULL, -- banned_until
        '', -- reauthentication_token
        NULL, -- reauthentication_sent_at
        false, -- is_sso_user
        NULL -- deleted_at
    );
    
    RAISE NOTICE '✅ 1/4 auth.users';
    
    -- Criar identities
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
    
    RAISE NOTICE '✅ 2/4 auth.identities';
    
    -- Criar profiles
    ALTER TABLE public.profiles DISABLE ROW LEVEL SECURITY;
    INSERT INTO public.profiles (user_id, full_name, email, phone)
    VALUES (v_user_id, 'Kauan (Admin)', 'sayceplayer@gmail.com', '(00) 00000-0000');
    ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
    
    RAISE NOTICE '✅ 3/4 profiles';
    
    -- Criar user_roles
    ALTER TABLE public.user_roles DISABLE ROW LEVEL SECURITY;
    INSERT INTO public.user_roles (user_id, role)
    VALUES (v_user_id, 'admin');
    ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;
    
    RAISE NOTICE '✅ 4/4 user_roles';
    
    RAISE NOTICE '';
    RAISE NOTICE '🎉 ADMIN CRIADO!';
    RAISE NOTICE 'Email: sayceplayer@gmail.com';
    RAISE NOTICE 'Senha: Kauankvx2907';
    
END $$;

-- Verificação
SELECT 'AUTH.USERS' as tabela, email, id, encrypted_password IS NOT NULL as tem_senha
FROM auth.users WHERE email = 'sayceplayer@gmail.com';

SELECT 'AUTH.IDENTITIES' as tabela, provider, user_id
FROM auth.identities 
WHERE user_id = (SELECT id FROM auth.users WHERE email = 'sayceplayer@gmail.com');

SELECT 'PROFILES' as tabela, full_name, user_id
FROM public.profiles WHERE email = 'sayceplayer@gmail.com';

SELECT 'USER_ROLES' as tabela, role, user_id
FROM public.user_roles 
WHERE user_id = (SELECT id FROM auth.users WHERE email = 'sayceplayer@gmail.com');

SELECT '✅ Se apareceram 4 linhas, tente fazer login novamente!' as status;
