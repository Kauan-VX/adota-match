-- ENCONTRAR PROFILES E SEUS USER_IDS

-- 1. Ver TODOS os profiles e seus user_ids
SELECT 
  id as profile_id,
  user_id,
  full_name,
  email,
  created_at
FROM public.profiles
ORDER BY created_at DESC
LIMIT 20;

-- 2. Ver que user_ids tem profiles
SELECT 
  user_id,
  COUNT(*) as profile_count
FROM public.profiles
GROUP BY user_id;

-- 3. Ver que user_ids faltam profiles
SELECT 
  ur.user_id,
  ur.role,
  p.id as profile_id,
  CASE WHEN p.id IS NULL THEN '❌ SEM PROFILE' ELSE '✅ OK' END as status
FROM public.user_roles ur
LEFT JOIN public.profiles p ON p.user_id = ur.user_id
ORDER BY ur.role, ur.user_id;

-- 4. Quantas profiles existem em relação a quantos user_roles?
SELECT 
  (SELECT COUNT(*) FROM public.user_roles) as total_user_roles,
  (SELECT COUNT(*) FROM public.profiles) as total_profiles,
  (SELECT COUNT(*) FROM public.user_roles WHERE role = 'adopter'::app_role) as total_adopter_roles,
  (SELECT COUNT(*) FROM public.profiles p 
   WHERE p.user_id IN (SELECT user_id FROM public.user_roles WHERE role = 'adopter'::app_role)) as profiles_com_adopter_role;
