-- ==========================================
-- CRIAR ADMIN - sayceplayer@gmail.com
-- ==========================================
-- ⚡ COPIE E COLE ESTE SCRIPT INTEIRO NO SQL EDITOR
-- ⚡ NÃO PRECISA MUDAR NADA - SÓ EXECUTAR!
-- ==========================================

DO $$
DECLARE
    admin_user_id UUID := 'b27d9282-4f8e-4a3d-9c7a-1e5f6b8a9d3c';
    user_exists BOOLEAN;
BEGIN
    -- Verificar se usuário já existe
    SELECT EXISTS (
        SELECT 1 FROM auth.users WHERE email = 'sayceplayer@gmail.com'
    ) INTO user_exists;
    
    -- Criar usuário se não existir
    IF NOT user_exists THEN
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
            admin_user_id,
            'authenticated',
            'authenticated',
            'sayceplayer@gmail.com',
            crypt('Kauan2907', gen_salt('bf')),
            NOW(),
            '{"provider":"email","providers":["email"]}'::jsonb,
            '{"role":"admin","full_name":"Kauan (Admin)"}'::jsonb,
            NOW(),
            NOW(),
            '',
            '',
            ''
        );
        
        RAISE NOTICE '✅ Usuário auth.users criado';
    ELSE
        SELECT id INTO admin_user_id FROM auth.users WHERE email = 'sayceplayer@gmail.com';
        RAISE NOTICE '⚠️  Usuário já existe: %', admin_user_id;
    END IF;
    
    IF admin_user_id IS NULL THEN
        RAISE EXCEPTION 'Usuário não encontrado. Execute novamente.';
    END IF;
    
    RAISE NOTICE '════════════════════════════════════════';
    RAISE NOTICE '🔧 Configurando admin: %', admin_user_id;
    RAISE NOTICE '════════════════════════════════════════';
    
    -- Criar perfil
    INSERT INTO public.profiles (user_id, full_name, email, phone)
    VALUES (
        admin_user_id,
        'Kauan (Admin)',
        'sayceplayer@gmail.com',
        '(00) 00000-0000'
    )
    ON CONFLICT (user_id) DO UPDATE
    SET full_name = EXCLUDED.full_name,
        email = EXCLUDED.email,
        phone = EXCLUDED.phone;
    
    RAISE NOTICE '✅ Perfil criado';
    
    -- Definir role admin
    INSERT INTO public.user_roles (user_id, role)
    VALUES (admin_user_id, 'admin')
    ON CONFLICT (user_id) DO UPDATE
    SET role = 'admin';
    
    RAISE NOTICE '✅ Role definida como ADMIN';
    
    -- Criar identidade para login (CRÍTICO!)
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
        admin_user_id,
        jsonb_build_object(
            'sub', admin_user_id::text,
            'email', 'sayceplayer@gmail.com'
        ),
        'email',
        admin_user_id::text,
        NOW(),
        NOW(),
        NOW()
    )
    ON CONFLICT (provider, provider_id) DO UPDATE
    SET identity_data = EXCLUDED.identity_data,
        last_sign_in_at = NOW();
    
    RAISE NOTICE '✅ Identidade de login criada';
    
    RAISE NOTICE '';
    RAISE NOTICE '════════════════════════════════════════';
    RAISE NOTICE '🎉 ADMIN CRIADO COM SUCESSO!';
    RAISE NOTICE '════════════════════════════════════════';
    RAISE NOTICE '📧 Email: sayceplayer@gmail.com';
    RAISE NOTICE '🔑 Senha: Kauan2907';
    RAISE NOTICE '🆔 UUID: %', admin_user_id;
    RAISE NOTICE '';
END $$;

-- Verificação
SELECT '═══════════════════════════════════════════════════════════' as separador;
SELECT '                    ✅ VERIFICAÇÃO                          ' as titulo;
SELECT '═══════════════════════════════════════════════════════════' as separador;

SELECT 
    'PERFIL ✅' as item,
    user_id,
    full_name,
    email,
    created_at::date as criado_em
FROM public.profiles 
WHERE email = 'sayceplayer@gmail.com';

SELECT 
    'ROLE ✅' as item,
    user_id,
    role
FROM public.user_roles 
WHERE user_id IN (SELECT user_id FROM public.profiles WHERE email = 'sayceplayer@gmail.com');

SELECT 
    'AUTH ✅' as item,
    id as user_id,
    email,
    email_confirmed_at IS NOT NULL as confirmado,
    raw_user_meta_data->>'role' as role_metadata
FROM auth.users 
WHERE email = 'sayceplayer@gmail.com';

SELECT 
    'IDENTITY ✅' as item,
    user_id,
    provider,
    provider_id,
    created_at::date as criado_em
FROM auth.identities 
WHERE user_id IN (SELECT id FROM auth.users WHERE email = 'sayceplayer@gmail.com');

SELECT '═══════════════════════════════════════════════════════════' as separador;
SELECT '                    🎯 PRONTO PARA USAR!                    ' as titulo;
SELECT '═══════════════════════════════════════════════════════════' as separador;
SELECT '' as vazio;
SELECT '🔐 FAÇA LOGIN COM:' as instrucao;
SELECT '   Email: sayceplayer@gmail.com' as email;
SELECT '   Senha: Kauan2907' as senha;
SELECT '   URL: http://localhost:5173/auth/login' as url;
SELECT '' as vazio;
SELECT '🎯 VOCÊ TERÁ ACESSO A:' as recursos;
SELECT '   ✅ AdminDashboard completo' as r1;
SELECT '   ✅ Gerenciar Raças (criar com IA!)' as r2;
SELECT '   ✅ Ver todas instituições e adotantes' as r3;
SELECT '   ✅ Suspender/reativar contas' as r4;
SELECT '   ✅ Ver estatísticas completas' as r5;
SELECT '═══════════════════════════════════════════════════════════' as separador;
