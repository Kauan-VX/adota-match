-- VERIFICAÇÃO GERAL: Ver TODOS os usuários e seus roles

-- 1. Contar total de profiles e user_roles
SELECT 
  (SELECT COUNT(*) FROM public.profiles) as total_profiles,
  (SELECT COUNT(*) FROM public.user_roles) as total_user_roles,
  (SELECT COUNT(*) FROM public.user_roles WHERE role = 'adopter'::app_role) as total_adopters,
  (SELECT COUNT(*) FROM public.user_roles WHERE role = 'institution'::app_role) as total_institutions,
  (SELECT COUNT(*) FROM public.user_roles WHERE role = 'admin'::app_role) as total_admins;

-- 2. Ver TODOS os usuários com seus roles (sem limite)
SELECT 
  p.full_name,
  p.email,
  p.created_at,
  COALESCE(ur.role::text, 'SEM ROLE') as role
FROM public.profiles p
LEFT JOIN public.user_roles ur ON p.user_id = ur.user_id
ORDER BY p.created_at DESC;

-- 3. Listar APENAS ADOTANTES
SELECT 
  p.full_name,
  p.email,
  p.created_at,
  ur.role
FROM public.profiles p
INNER JOIN public.user_roles ur ON p.user_id = ur.user_id
WHERE ur.role = 'adopter'::app_role
ORDER BY p.created_at DESC;

-- 4. Ver o email específico
SELECT 
  p.full_name,
  p.email,
  p.user_id,
  p.created_at,
  ur.role,
  ur.created_at as role_created_at
FROM public.profiles p
LEFT JOIN public.user_roles ur ON p.user_id = ur.user_id
WHERE p.email = 'kauanvieiraxavierdev@gmail.com';
