-- ==========================================
-- CRIAR ADMIN USANDO FUNÇÃO ADMIN DO SUPABASE
-- ==========================================
-- Esta é a forma CORRETA de criar usuários no Supabase
-- ==========================================

-- 1. Deletar usuário existente primeiro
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
        
        RAISE NOTICE '🗑️ Usuário antigo deletado';
    END IF;
END $$;

-- 2. Criar usando a função administrativa do Supabase
-- Esta função cuida de TUDO automaticamente
SELECT extensions.create_user(
    'sayceplayer@gmail.com'::text,
    'Kauankvx2907'::text,
    '{}'::jsonb,
    '{"full_name":"Kauan (Admin)","role":"admin"}'::jsonb,
    true -- email_confirmed
);

-- 3. Pegar o UUID do usuário criado
DO $$
DECLARE
    v_user_id UUID;
BEGIN
    SELECT id INTO v_user_id FROM auth.users WHERE email = 'sayceplayer@gmail.com';
    
    IF v_user_id IS NOT NULL THEN
        RAISE NOTICE '✅ Usuário criado! UUID: %', v_user_id;
        
        -- Criar profiles e user_roles
        ALTER TABLE public.profiles DISABLE ROW LEVEL SECURITY;
        ALTER TABLE public.user_roles DISABLE ROW LEVEL SECURITY;
        
        INSERT INTO public.profiles (user_id, full_name, email, phone)
        VALUES (v_user_id, 'Kauan (Admin)', 'sayceplayer@gmail.com', '(00) 00000-0000')
        ON CONFLICT (user_id) DO NOTHING;
        
        INSERT INTO public.user_roles (user_id, role)
        VALUES (v_user_id, 'admin')
        ON CONFLICT (user_id) DO NOTHING;
        
        ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
        ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;
        
        RAISE NOTICE '✅ Perfil e role criados!';
    ELSE
        RAISE EXCEPTION '❌ Falha ao criar usuário!';
    END IF;
END $$;

-- Verificação final
SELECT '✅ ADMIN CRIADO - Tente fazer login!' as status;

SELECT 
    'AUTH.USERS' as tabela,
    email,
    email_confirmed_at IS NOT NULL as confirmado,
    id
FROM auth.users WHERE email = 'sayceplayer@gmail.com';

SELECT 
    'PROFILES' as tabela,
    full_name,
    email
FROM public.profiles WHERE email = 'sayceplayer@gmail.com';

SELECT 
    'USER_ROLES' as tabela,
    role
FROM public.user_roles 
WHERE user_id = (SELECT id FROM auth.users WHERE email = 'sayceplayer@gmail.com');
