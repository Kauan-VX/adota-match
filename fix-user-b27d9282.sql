-- Script de correção rápida para o usuário b27d9282-ce76-4b41-b441-503da0395f49
-- Execute este script no Supabase SQL Editor para corrigir imediatamente

-- Verificar se o usuário existe no auth.users
-- SELECT id, email, created_at FROM auth.users WHERE id = 'b27d9282-ce76-4b41-b441-503da0395f49';

-- 1. Criar o perfil básico
INSERT INTO public.profiles (user_id, full_name, email, phone)
SELECT 
  id,
  COALESCE(raw_user_meta_data->>'full_name', 'Instituição'),
  email,
  COALESCE(raw_user_meta_data->>'phone', null)
FROM auth.users 
WHERE id = 'b27d9282-ce76-4b41-b441-503da0395f49'
ON CONFLICT (user_id) DO NOTHING;

-- 2. Criar a role de instituição
INSERT INTO public.user_roles (user_id, role)
VALUES ('b27d9282-ce76-4b41-b441-503da0395f49', 'institution')
ON CONFLICT (user_id) DO NOTHING;

-- 3. Criar o registro da instituição básico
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
  'b27d9282-ce76-4b41-b441-503da0395f49',
  'Instituição', -- Nome básico
  '00.000.000/0001-00', -- CNPJ temporário
  '(11) 99999-9999', -- Telefone temporário
  '00000-000', -- CEP temporário
  'Endereço não informado', -- Rua
  'S/N', -- Número
  'Não informado', -- Bairro
  'São Paulo', -- Cidade
  'SP', -- Estado
  'Endereço não informado', -- Endereço completo
  'Dados básicos criados automaticamente - favor atualizar'
)
ON CONFLICT (user_id) DO NOTHING;

-- Verificar se tudo foi criado
SELECT 
  'Profiles' as tabela, 
  count(*) as registros 
FROM public.profiles 
WHERE user_id = 'b27d9282-ce76-4b41-b441-503da0395f49'
UNION ALL
SELECT 
  'User Roles' as tabela, 
  count(*) as registros 
FROM public.user_roles 
WHERE user_id = 'b27d9282-ce76-4b41-b441-503da0395f49'
UNION ALL
SELECT 
  'Institutions' as tabela, 
  count(*) as registros 
FROM public.institutions 
WHERE user_id = 'b27d9282-ce76-4b41-b441-503da0395f49';