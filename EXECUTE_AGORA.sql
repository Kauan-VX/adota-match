-- EXECUTAR ISSO NO SUPABASE SQL EDITOR

-- 1. Criar role de ADOTANTE para o primeiro user
INSERT INTO public.user_roles (user_id, role)
VALUES ('9150d7ac-6c25-4e36-b56c-4475488ccddd', 'adopter'::app_role)
ON CONFLICT (user_id) DO UPDATE
SET role = 'adopter'::app_role;

-- 2. Verificar se funcionou
SELECT 
  p.full_name,
  p.email,
  p.user_id,
  ur.role,
  'ADOTANTE CRIADO!' as status
FROM public.profiles p
LEFT JOIN public.user_roles ur ON p.user_id = ur.user_id
WHERE p.user_id = '9150d7ac-6c25-4e36-b56c-4475488ccddd';

-- 3. Contar quantos ADOTANTES existem agora
SELECT 
  COUNT(*) as total_adopters
FROM public.user_roles
WHERE role = 'adopter'::app_role;

-- 4. Listar TODOS os ADOTANTES
SELECT 
  p.full_name,
  p.email,
  ur.role
FROM public.profiles p
INNER JOIN public.user_roles ur ON p.user_id = ur.user_id
WHERE ur.role = 'adopter'::app_role;
