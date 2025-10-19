-- LISTAR TODOS OS PROFILES QUE REALMENTE EXISTEM

SELECT 
  p.id as profile_id,
  p.user_id,
  p.full_name,
  p.email,
  CASE WHEN ur.role IS NULL THEN 'SEM_ROLE' ELSE ur.role::text END as current_role,
  p.created_at,
  p.updated_at
FROM public.profiles p
LEFT JOIN public.user_roles ur ON p.user_id = ur.user_id
ORDER BY p.created_at DESC;
