-- ==========================================
-- CRIAR USUÁRIO ADMIN - sayceplayer@gmail.com
-- ==========================================

-- PASSO 1: CRIAR USUÁRIO NO SUPABASE AUTH
-- ==========================================
-- 1. Abra Supabase Dashboard: https://supabase.com/dashboard
-- 2. Vá em: Authentication → Users
-- 3. Clique em "Add User" (botão verde)
-- 4. Preencha:
--    Email: sayceplayer@gmail.com
--    Password: Kauan2907
--    ✅ Marque: "Auto Confirm User" (para ativar imediatamente)
-- 5. Clique em "Create User"
-- 6. COPIE o UUID que aparece na lista de usuários (ao lado do email)
--    Exemplo de UUID: a1b2c3d4-e5f6-7890-abcd-ef1234567890

-- PASSO 2: SUBSTITUIR UUID ABAIXO E EXECUTAR ESTE SCRIPT
-- ==========================================
-- Cole este script no SQL Editor do Supabase e execute

DO $$
DECLARE
    -- ⚠️ COLE AQUI O UUID DO USUÁRIO CRIADO NO PASSO 1
    -- Substitua a linha abaixo:
    admin_user_id UUID := 'COLE-SEU-UUID-AQUI';
    
    -- Exemplo de como deve ficar:
    -- admin_user_id UUID := 'a1b2c3d4-e5f6-7890-abcd-ef1234567890';
    
    admin_name VARCHAR := 'Kauan (Admin)';
    admin_email VARCHAR := 'sayceplayer@gmail.com';
    admin_phone VARCHAR := '(00) 00000-0000'; -- Altere se quiser
BEGIN
    RAISE NOTICE '════════════════════════════════════════';
    RAISE NOTICE '🔧 Criando usuário admin...';
    RAISE NOTICE '════════════════════════════════════════';
    
    -- 1. CRIAR PERFIL
    INSERT INTO public.profiles (user_id, full_name, email, phone)
    VALUES (admin_user_id, admin_name, admin_email, admin_phone)
    ON CONFLICT (user_id) DO UPDATE
    SET full_name = EXCLUDED.full_name,
        email = EXCLUDED.email,
        phone = EXCLUDED.phone;
    
    RAISE NOTICE '✅ Perfil criado: %', admin_name;
    
    -- 2. DEFINIR ROLE ADMIN
    INSERT INTO public.user_roles (user_id, role)
    VALUES (admin_user_id, 'admin')
    ON CONFLICT (user_id) DO UPDATE
    SET role = 'admin';
    
    RAISE NOTICE '✅ Role definida: ADMIN';
    
    -- 3. ATUALIZAR METADATA (importante para policies)
    UPDATE auth.users
    SET raw_user_meta_data = 
        COALESCE(raw_user_meta_data, '{}'::jsonb) || 
        jsonb_build_object('role', 'admin', 'full_name', admin_name)
    WHERE id = admin_user_id;
    
    RAISE NOTICE '✅ Metadata atualizada no auth.users';
    RAISE NOTICE '';
    RAISE NOTICE '════════════════════════════════════════';
    RAISE NOTICE '🎉 ADMIN CRIADO COM SUCESSO!';
    RAISE NOTICE '════════════════════════════════════════';
    RAISE NOTICE '📧 Email: %', admin_email;
    RAISE NOTICE '🔑 UUID: %', admin_user_id;
    RAISE NOTICE '';
END $$;

-- ==========================================
-- VERIFICAÇÃO (executado automaticamente)
-- ==========================================
SELECT '═══════════════════════════════════════════════════════════' as line;
SELECT '                 🔍 VERIFICANDO CRIAÇÃO                     ' as titulo;
SELECT '═══════════════════════════════════════════════════════════' as line;

-- Verificar perfil
SELECT 
    '✅ PERFIL' as status,
    user_id,
    full_name as nome,
    email,
    phone as telefone,
    created_at::date as criado_em
FROM public.profiles 
WHERE email = 'sayceplayer@gmail.com';

-- Verificar role
SELECT 
    '✅ ROLE' as status,
    user_id,
    role,
    created_at::date as criado_em
FROM public.user_roles 
WHERE user_id IN (SELECT user_id FROM public.profiles WHERE email = 'sayceplayer@gmail.com');

-- Verificar metadata no auth
SELECT 
    '✅ AUTH' as status,
    id as user_id,
    email,
    raw_user_meta_data->>'role' as role_metadata,
    raw_user_meta_data->>'full_name' as nome_metadata,
    created_at::date as criado_em,
    confirmed_at::date as confirmado_em
FROM auth.users 
WHERE email = 'sayceplayer@gmail.com';

SELECT '═══════════════════════════════════════════════════════════' as line;
SELECT '                  ✅ VERIFICAÇÃO COMPLETA                   ' as resultado;
SELECT '═══════════════════════════════════════════════════════════' as line;
SELECT '' as espaco;
SELECT '🔐 CREDENCIAIS DE LOGIN:' as instrucoes;
SELECT '   Email: sayceplayer@gmail.com' as email;
SELECT '   Senha: Kauan2907' as senha;
SELECT '' as espaco;
SELECT '🌐 FAZER LOGIN:' as proximos_passos;
SELECT '   1. Acesse: http://localhost:5173/auth/login' as passo1;
SELECT '   2. Use as credenciais acima' as passo2;
SELECT '   3. Você será direcionado para o AdminDashboard' as passo3;
SELECT '' as espaco;
SELECT '🎯 NO ADMINDASHBOARD VOCÊ PODERÁ:' as recursos;
SELECT '   ✅ Gerenciar Raças (criar com IA!)' as funcao1;
SELECT '   ✅ Ver e suspender Instituições' as funcao2;
SELECT '   ✅ Ver e suspender Adotantes' as funcao3;
SELECT '   ✅ Ver estatísticas completas' as funcao4;
SELECT '═══════════════════════════════════════════════════════════' as line;

-- ==========================================
-- PERMISSÕES DO ADMIN
-- ==========================================
-- Com este script executado, o usuário sayceplayer@gmail.com terá:
--
-- ✅ Acesso total ao AdminDashboard
-- ✅ Gerenciar raças:
--    - Criar raças com IA (só nome + espécie)
--    - Editar raças existentes
--    - Deletar raças
--    - Ativar/desativar raças
--
-- ✅ Gerenciar instituições:
--    - Ver todas as instituições cadastradas
--    - Ver estatísticas de cada instituição
--    - Suspender/reativar contas de instituições
--    - Enviar mensagens para instituições
--    - Ver pets de cada instituição
--
-- ✅ Gerenciar adotantes:
--    - Ver todos os adotantes cadastrados
--    - Ver estatísticas de cada adotante
--    - Suspender/reativar contas de adotantes
--    - Enviar mensagens para adotantes
--    - Ver candidaturas em andamento
--
-- ✅ Visualizar estatísticas:
--    - Total de pets cadastrados
--    - Total de adoções concluídas
--    - Gráficos de crescimento
--    - Taxa de sucesso de adoções
--    - Pets mais procurados

-- ==========================================
-- PRÓXIMOS PASSOS APÓS EXECUTAR ESTE SCRIPT
-- ==========================================
-- 1. ✅ Fazer login no sistema
-- 2. ✅ Aplicar migration de campos expandidos (20251011_expand_adopter_fields.sql)
-- 3. ✅ Testar criação de raça com IA (ex: Husky Siberiano)
-- 4. ✅ Cadastrar raças principais do sistema
-- 5. ✅ Testar fluxo completo de adoção
