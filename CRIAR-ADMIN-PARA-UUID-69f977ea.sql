-- ==========================================
-- SCRIPT: Criar Admin para usuário já criado
-- UUID: 69f977ea-106a-4d86-a600-570f3a7d9e76
-- Gera perfil, define role em user_roles e atualiza raw_user_meta_data no auth.users
-- Copie e cole este arquivo no SQL Editor do Supabase e execute como role de serviço
-- ==========================================

DO $$
DECLARE
    admin_user_id UUID := '69f977ea-106a-4d86-a600-570f3a7d9e76';
    admin_name TEXT := 'Kauan Vieira Xavier (Admin)';
    admin_email TEXT := 'gylypody@denipl.net';
BEGIN
    RAISE NOTICE '🔧 Iniciando criação/atualização do admin %', admin_user_id;

    -- 1) Criar/atualizar profile
    INSERT INTO public.profiles (user_id, full_name, email)
    VALUES (admin_user_id, admin_name, admin_email)
    ON CONFLICT (user_id) DO UPDATE
    SET full_name = EXCLUDED.full_name,
        email = EXCLUDED.email;

    RAISE NOTICE '✅ profiles atualizado.';

    -- 2) Inserir/atualizar user_roles
    INSERT INTO public.user_roles (user_id, role)
    VALUES (admin_user_id, 'admin')
    ON CONFLICT (user_id) DO UPDATE
    SET role = EXCLUDED.role;

    RAISE NOTICE '✅ user_roles atualizado.';

    -- 3) Atualizar metadata no auth.users para que policies baseadas em role funcionem
    UPDATE auth.users
    SET raw_user_meta_data = COALESCE(raw_user_meta_data, '{}'::jsonb) || jsonb_build_object('role', 'admin')
    WHERE id = admin_user_id;

    RAISE NOTICE '✅ auth.users raw_user_meta_data atualizado.';

    RAISE NOTICE '🎉 Usuário admin pronto. Faça login com o email % e a senha que você definiu no signup.' , admin_email;
END $$;

-- Verificações rápidas
SELECT '--- VERIFICAÇÃO ---' as info;
SELECT user_id, full_name, email FROM public.profiles WHERE user_id = '69f977ea-106a-4d86-a600-570f3a7d9e76';
SELECT user_id, role FROM public.user_roles WHERE user_id = '69f977ea-106a-4d86-a600-570f3a7d9e76';
SELECT id as user_id, email, raw_user_meta_data->>'role' as role_in_meta FROM auth.users WHERE id = '69f977ea-106a-4d86-a600-570f3a7d9e76';
