-- SCRIPT PARA CRIAR USUÁRIO DE TESTE DE INSTITUIÇÃO
-- Execute no Supabase SQL Editor

-- Primeiro, verificar se o email já existe
SELECT 'Verificando email existente:' as status;
SELECT id, email FROM auth.users WHERE email = 'teste.instituicao@exemplo.com';

-- Se não existir, você precisará criar via interface do Supabase Auth
-- Mas podemos criar os dados para quando criar:

-- Definir o user_id que será usado (substitua por um UUID real quando criar o usuário)
-- Para agora, vamos usar um UUID temporário: '11111111-2222-3333-4444-555555555555'

DO $$
DECLARE
    test_user_id UUID := '11111111-2222-3333-4444-555555555555';
BEGIN
    -- Criar role de instituição
    INSERT INTO public.user_roles (user_id, role)
    VALUES (test_user_id, 'institution')
    ON CONFLICT (user_id) DO NOTHING;

    -- Criar perfil
    INSERT INTO public.profiles (user_id, full_name, email, phone)
    VALUES (
        test_user_id,
        'Instituição Teste',
        'teste.instituicao@exemplo.com',
        '(11) 98765-4321'
    )
    ON CONFLICT (user_id) DO NOTHING;

    -- Criar instituição
    INSERT INTO public.institutions (
        user_id, name, cnpj, phone, cep, street, number,
        neighborhood, city, state, address, description
    )
    VALUES (
        test_user_id,
        'Instituto Teste de Adoção',
        '12.345.678/0001-90',
        '(11) 98765-4321',
        '01234-567',
        'Rua das Flores',
        '100',
        'Centro',
        'São Paulo',
        'SP',
        'Rua das Flores, 100 - Centro',
        'Instituto dedicado ao cuidado e adoção responsável de animais'
    )
    ON CONFLICT (user_id) DO NOTHING;

    RAISE NOTICE 'Dados criados para user_id: %', test_user_id;
END $$;

-- Verificar criação
SELECT 'Dados criados para usuário teste:' as status;
SELECT * FROM public.user_roles WHERE user_id = '11111111-2222-3333-4444-555555555555';
SELECT * FROM public.profiles WHERE user_id = '11111111-2222-3333-4444-555555555555';
SELECT * FROM public.institutions WHERE user_id = '11111111-2222-3333-4444-555555555555';