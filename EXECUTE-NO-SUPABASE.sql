-- EXECUTE ESTE SCRIPT NO SUPABASE SQL EDITOR
-- Dashboard > SQL Editor > New Query > Cole este código e execute

-- 1. Primeiro, verificar se o usuário existe
SELECT 'Usuário existe:', id, email, created_at 
FROM auth.users 
WHERE id = 'b27d9282-ce76-4b41-b441-503da0395f49';

-- 2. Criar role de instituição (PRINCIPAL)
INSERT INTO public.user_roles (user_id, role)
VALUES ('b27d9282-ce76-4b41-b441-503da0395f49', 'institution')
ON CONFLICT (user_id) 
DO UPDATE SET role = 'institution';

-- 3. Criar perfil básico
INSERT INTO public.profiles (user_id, full_name, email)
SELECT 
  'b27d9282-ce76-4b41-b441-503da0395f49',
  'Instituição Teste',
  email
FROM auth.users 
WHERE id = 'b27d9282-ce76-4b41-b441-503da0395f49'
ON CONFLICT (user_id) 
DO UPDATE SET 
  full_name = EXCLUDED.full_name,
  updated_at = now();

-- 4. Criar instituição básica
INSERT INTO public.institutions (
  user_id, name, cnpj, phone, cep, street, number, 
  neighborhood, city, state, address, description
)
VALUES (
  'b27d9282-ce76-4b41-b441-503da0395f49',
  'Instituição Teste',
  '00.000.000/0001-00',
  '(11) 99999-9999',
  '00000-000',
  'Rua Teste',
  '123',
  'Centro',
  'São Paulo',
  'SP',
  'Rua Teste, 123 - Centro',
  'Instituição criada para teste - favor atualizar dados'
)
ON CONFLICT (user_id) 
DO UPDATE SET 
  name = EXCLUDED.name,
  updated_at = now();

-- 5. Verificar se tudo foi criado corretamente
SELECT 'RESULTADO FINAL:' as status;

SELECT 'Profiles' as tabela, count(*) as registros 
FROM public.profiles 
WHERE user_id = 'b27d9282-ce76-4b41-b441-503da0395f49'

UNION ALL

SELECT 'User Roles' as tabela, count(*) as registros 
FROM public.user_roles 
WHERE user_id = 'b27d9282-ce76-4b41-b441-503da0395f49'

UNION ALL

SELECT 'Institutions' as tabela, count(*) as registros 
FROM public.institutions 
WHERE user_id = 'b27d9282-ce76-4b41-b441-503da0395f49';

-- 6. Verificar role específica
SELECT 'Role encontrada:', role 
FROM public.user_roles 
WHERE user_id = 'b27d9282-ce76-4b41-b441-503da0395f49';