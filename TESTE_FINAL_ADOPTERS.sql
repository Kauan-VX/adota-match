-- TESTE FINAL: Simular exatamente o que a Edge Function faz

-- 1. Fetch profiles (como faz a Edge Function)
SELECT 
  id,
  full_name,
  email,
  user_id,
  'profiles' as fonte
FROM public.profiles
ORDER BY created_at DESC;

-- 2. Fetch user_roles (como faz a Edge Function)
SELECT 
  user_id,
  role::text,
  'user_roles' as fonte
FROM public.user_roles
ORDER BY created_at DESC;

-- 3. JOIN completo (como faz a Edge Function)
SELECT 
  p.id,
  p.full_name,
  p.email,
  p.user_id,
  ur.role::text as role,
  'merged' as fonte
FROM public.profiles p
LEFT JOIN public.user_roles ur ON p.user_id = ur.user_id
ORDER BY p.created_at DESC;

-- 4. Filtrar apenas adopters
SELECT 
  p.id,
  p.full_name,
  p.email,
  p.user_id,
  ur.role::text as role,
  'adopters_only' as fonte
FROM public.profiles p
LEFT JOIN public.user_roles ur ON p.user_id = ur.user_id
WHERE ur.role = 'adopter'::app_role
ORDER BY p.created_at DESC;
