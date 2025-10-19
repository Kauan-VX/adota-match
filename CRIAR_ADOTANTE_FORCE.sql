-- SOLUÇÃO: Garantir que kauanvieiraxavierdev@gmail.com seja um ADOTANTE

-- 1. Primeiro, encontre o user_id
WITH target_user AS (
  SELECT user_id FROM public.profiles
  WHERE email = 'kauanvieiraxavierdev@gmail.com'
)
SELECT 'user_id encontrado:' as info, user_id FROM target_user;

-- 2. Criar ou atualizar o role para ADOPTER
WITH target_user AS (
  SELECT user_id FROM public.profiles
  WHERE email = 'kauanvieiraxavierdev@gmail.com'
)
INSERT INTO public.user_roles (user_id, role)
SELECT user_id, 'adopter'::app_role FROM target_user
ON CONFLICT (user_id) DO UPDATE
SET role = 'adopter'::app_role;

-- 3. Verificar se funcionou
SELECT 
  p.full_name,
  p.email,
  ur.role
FROM public.profiles p
LEFT JOIN public.user_roles ur ON p.user_id = ur.user_id
WHERE p.email = 'kauanvieiraxavierdev@gmail.com';
