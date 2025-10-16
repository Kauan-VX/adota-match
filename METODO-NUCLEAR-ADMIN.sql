-- ==========================================
-- DESTRUIR TUDO E RECRIAR - MÉTODO NUCLEAR
-- ==========================================
-- Este script APAGA TUDO relacionado ao email e recria do zero
-- ==========================================

DO $$
DECLARE
    v_user_id UUID;
    v_encrypted_password TEXT;
    v_existing_id UUID;
BEGIN
    RAISE NOTICE '════════════════════════════════════════';
    RAISE NOTICE '💣 MÉTODO NUCLEAR - DELETANDO TUDO...';
    RAISE NOTICE '════════════════════════════════════════';
    
    -- 🗑️ DELETAR TUDO (ignorar erros se não existir)
    BEGIN
        -- Buscar UUID existente
        SELECT id INTO v_existing_id FROM auth.users WHERE email = 'sayceplayer@gmail.com';
        
        IF v_existing_id IS NOT NULL THEN
            RAISE NOTICE '🗑️ Deletando user_id: %', v_existing_id;
            
            -- Deletar em ordem (foreign keys)
            DELETE FROM public.user_roles WHERE user_id = v_existing_id;
            DELETE FROM public.profiles WHERE user_id = v_existing_id;
            DELETE FROM public.adopters WHERE user_id = v_existing_id;
            DELETE FROM public.institutions WHERE user_id = v_existing_id;
            DELETE FROM auth.identities WHERE user_id = v_existing_id;
            DELETE FROM auth.users WHERE id = v_existing_id;
            
            RAISE NOTICE '✅ Tudo deletado!';
        ELSE
            RAISE NOTICE 'ℹ️  Nenhum registro encontrado para deletar';
        END IF;
    EXCEPTION WHEN OTHERS THEN
        RAISE NOTICE '⚠️  Erro ao deletar (ignorando): %', SQLERRM;
    END;
    
    RAISE NOTICE '';
    RAISE NOTICE '════════════════════════════════════════';
    RAISE NOTICE '✨ CRIANDO ADMIN DO ZERO...';
    RAISE NOTICE '════════════════════════════════════════';
    
    -- Gerar NOVO UUID
    v_user_id := gen_random_uuid();
    
    -- Criptografar senha usando bcrypt
    v_encrypted_password := crypt('Kauankvx2907', gen_salt('bf'));
    
    RAISE NOTICE '🔑 UUID: %', v_user_id;
    
    -- 1️⃣ CRIAR auth.users
    BEGIN
        INSERT INTO auth.users (
            instance_id,
            id,
            aud,
            role,
            email,
            encrypted_password,
            email_confirmed_at,
            confirmation_sent_at,
            raw_app_meta_data,
            raw_user_meta_data,
            created_at,
            updated_at,
            confirmation_token,
            email_change,
            email_change_token_new,
            recovery_token
        ) VALUES (
            '00000000-0000-0000-0000-000000000000',
            v_user_id,
            'authenticated',
            'authenticated',
            'sayceplayer@gmail.com',
            v_encrypted_password,
            NOW(), -- Email já confirmado
            NOW(),
            '{"provider":"email","providers":["email"]}'::jsonb,
            '{"full_name":"Kauan (Admin)","role":"admin"}'::jsonb,
            NOW(),
            NOW(),
            '',
            '',
            '',
            ''
        );
        
        RAISE NOTICE '✅ 1/4 - auth.users criado';
    EXCEPTION WHEN OTHERS THEN
        RAISE NOTICE '❌ ERRO ao criar auth.users: %', SQLERRM;
        RAISE;
    END;
    
    -- 2️⃣ CRIAR auth.identities
    BEGIN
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
    EXCEPTION WHEN OTHERS THEN
        RAISE NOTICE '❌ ERRO ao criar auth.identities: %', SQLERRM;
        RAISE;
    END;
    
    -- 3️⃣ CRIAR profiles
    BEGIN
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
    EXCEPTION WHEN OTHERS THEN
        RAISE NOTICE '❌ ERRO ao criar profiles: %', SQLERRM;
        RAISE NOTICE 'ℹ️  RLS pode estar bloqueando. Tentando desabilitar...';
        
        -- Desabilitar RLS e tentar novamente
        ALTER TABLE public.profiles DISABLE ROW LEVEL SECURITY;
        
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
        
        ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
        
        RAISE NOTICE '✅ 3/4 - profiles criado (RLS foi desabilitado temporariamente)';
    END;
    
    -- 4️⃣ CRIAR user_roles
    BEGIN
        INSERT INTO public.user_roles (
            user_id,
            role
        ) VALUES (
            v_user_id,
            'admin'
        );
        
        RAISE NOTICE '✅ 4/4 - user_roles criado';
    EXCEPTION WHEN OTHERS THEN
        RAISE NOTICE '❌ ERRO ao criar user_roles: %', SQLERRM;
        RAISE NOTICE 'ℹ️  RLS pode estar bloqueando. Tentando desabilitar...';
        
        -- Desabilitar RLS e tentar novamente
        ALTER TABLE public.user_roles DISABLE ROW LEVEL SECURITY;
        
        INSERT INTO public.user_roles (
            user_id,
            role
        ) VALUES (
            v_user_id,
            'admin'
        );
        
        ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;
        
        RAISE NOTICE '✅ 4/4 - user_roles criado (RLS foi desabilitado temporariamente)';
    END;
    
    RAISE NOTICE '';
    RAISE NOTICE '════════════════════════════════════════';
    RAISE NOTICE '🎉 ADMIN CRIADO COM SUCESSO!';
    RAISE NOTICE '════════════════════════════════════════';
    RAISE NOTICE '📧 Email: sayceplayer@gmail.com';
    RAISE NOTICE '🔑 Senha: Kauankvx2907';
    RAISE NOTICE '🆔 UUID: %', v_user_id;
    RAISE NOTICE '';
    RAISE NOTICE '🌐 FAÇA LOGIN EM:';
    RAISE NOTICE '   http://localhost:5173/auth/login';
    RAISE NOTICE '';
    
END $$;

-- ═══════════════════════════════════════════════════════════
-- ✅ VERIFICAÇÃO FINAL
-- ═══════════════════════════════════════════════════════════

SELECT '═══════════════════════════════════════════════════════════';
SELECT '                    ✅ VERIFICAÇÃO FINAL                    ';
SELECT '═══════════════════════════════════════════════════════════';

SELECT 
    'AUTH.USERS' as tabela,
    email,
    CASE WHEN email_confirmed_at IS NOT NULL THEN '✅' ELSE '❌' END as confirmado,
    id as user_id
FROM auth.users 
WHERE email = 'sayceplayer@gmail.com';

SELECT 
    'AUTH.IDENTITIES' as tabela,
    provider,
    user_id
FROM auth.identities 
WHERE user_id IN (SELECT id FROM auth.users WHERE email = 'sayceplayer@gmail.com');

SELECT 
    'PROFILES' as tabela,
    full_name,
    user_id
FROM public.profiles 
WHERE email = 'sayceplayer@gmail.com';

SELECT 
    'USER_ROLES' as tabela,
    role,
    user_id
FROM public.user_roles 
WHERE user_id IN (SELECT id FROM auth.users WHERE email = 'sayceplayer@gmail.com');

SELECT '═══════════════════════════════════════════════════════════';
SELECT '🎯 Se viu 4 linhas acima (uma por tabela), ESTÁ PRONTO!' as resultado;
SELECT '═══════════════════════════════════════════════════════════';
