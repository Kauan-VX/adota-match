-- DIAGNOSTICO COMPLETO DO PROBLEMA

-- 1. Quantos ADOTANTES existem em user_roles?
SELECT 
  COUNT(*) as total_adopters
FROM public.user_roles
WHERE role = 'adopter'::app_role;

-- 2. Listar TODOS os adotantes com seus dados
SELECT 
  ur.user_id,
  ur.role,
  p.id,
  p.full_name,
  p.email,
  p.created_at,
  CASE WHEN p.id IS NULL THEN 'PERFIL NÃO EXISTE!' ELSE 'OK' END as status
FROM public.user_roles ur
LEFT JOIN public.profiles p ON p.user_id = ur.user_id
WHERE ur.role = 'adopter'::app_role;

-- 3. Quantos PERFIS tem email com 'kauan'?
SELECT 
  COUNT(*) as total_profiles_kauan
FROM public.profiles
WHERE LOWER(email) LIKE '%kauan%';

-- 4. Listar TODOS os perfis com email 'kauan'
SELECT 
  id,
  user_id,
  full_name,
  email,
  created_at
FROM public.profiles
WHERE LOWER(email) LIKE '%kauan%'
ORDER BY created_at DESC;

-- 5. Listar TODOS os usuarios admin/institution/adopter com email 'kauan'
SELECT 
  p.id,
  p.user_id,
  p.full_name,
  p.email,
  ur.role,
  p.created_at
FROM public.profiles p
LEFT JOIN public.user_roles ur ON p.user_id = ur.user_id
WHERE LOWER(p.email) LIKE '%kauan%'
ORDER BY p.created_at DESC;

-- 6. Listar TODAS as roles no banco
SELECT 
  user_id,
  role,
  COUNT(*) as count
FROM public.user_roles
GROUP BY user_id, role
ORDER BY role;

-- 7. Contar quantas PROFILES existem no total
SELECT 
  COUNT(*) as total_profiles
FROM public.profiles;

-- 8. Contar quantas USER_ROLES existem no total
SELECT 
  COUNT(*) as total_user_roles
FROM public.user_roles;

-- 9. VER SE O UUID DO ADOTANTE EXISTE EM PROFILES
SELECT 
  p.id,
  p.user_id,
  p.full_name,
  p.email
FROM public.profiles p
WHERE p.user_id = '9150d7ac-6c25-4e36-b56c-4475488ccddd';

-- 10. VER TODOS OS USER_IDS EM USER_ROLES
SELECT 
  user_id,
  role
FROM public.user_roles
ORDER BY created_at DESC;
