-- Script para corrigir usuário d7ecb70a-e335-4948-9eed-362197a0a8e6
-- Execute este script no Supabase SQL Editor

-- Primeiro, vamos verificar se o usuário existe no auth.users
-- SELECT id, email, created_at FROM auth.users WHERE id = 'd7ecb70a-e335-4948-9eed-362197a0a8e6';

-- 1. Criar o perfil básico (se não existir)
INSERT INTO public.profiles (user_id, full_name, email, phone)
SELECT 
  id,
  COALESCE(raw_user_meta_data->>'full_name', 'Instituição Teste'),
  email,
  COALESCE(raw_user_meta_data->>'phone', null)
FROM auth.users 
WHERE id = 'd7ecb70a-e335-4948-9eed-362197a0a8e6'
ON CONFLICT (user_id) DO NOTHING;

-- 2. Criar a role de instituição (se não existir)
INSERT INTO public.user_roles (user_id, role)
VALUES ('d7ecb70a-e335-4948-9eed-362197a0a8e6', 'institution')
ON CONFLICT (user_id) DO NOTHING;

-- 3. Criar o registro da instituição (se não existir)
-- Substitua os valores abaixo pelos dados reais da instituição
INSERT INTO public.institutions (
  user_id, 
  name, 
  cnpj, 
  phone, 
  cep,
  street,
  number,
  neighborhood,
  city,
  state,
  address,
  description
)
VALUES (
  'd7ecb70a-e335-4948-9eed-362197a0a8e6',
  'Instituição Teste', -- Substitua pelo nome real
  '00.000.000/0001-00', -- Substitua pelo CNPJ real
  '(11) 99999-9999', -- Substitua pelo telefone real
  '00000-000', -- Substitua pelo CEP real
  'Rua Teste', -- Substitua pela rua real
  '123', -- Substitua pelo número real
  'Bairro Teste', -- Substitua pelo bairro real
  'São Paulo', -- Substitua pela cidade real
  'SP', -- Substitua pelo estado real
  'Rua Teste, 123 - Bairro Teste', -- Endereço completo
  'Instituição de teste para adoção de pets' -- Descrição
)
ON CONFLICT (user_id) DO NOTHING;

-- Verificar se tudo foi criado corretamente
SELECT 'Profiles' as tabela, count(*) as registros FROM public.profiles WHERE user_id = 'd7ecb70a-e335-4948-9eed-362197a0a8e6'
UNION ALL
SELECT 'User Roles' as tabela, count(*) as registros FROM public.user_roles WHERE user_id = 'd7ecb70a-e335-4948-9eed-362197a0a8e6'
UNION ALL
SELECT 'Institutions' as tabela, count(*) as registros FROM public.institutions WHERE user_id = 'd7ecb70a-e335-4948-9eed-362197a0a8e6';