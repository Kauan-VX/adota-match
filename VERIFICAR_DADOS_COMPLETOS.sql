-- Verificar dados completos
SELECT 
  COUNT(*) as total_profiles,
  COUNT(CASE WHEN p.user_id IS NOT NULL THEN 1 END) as com_user_id
FROM public.profiles p;

-- Contar usuários por role
SELECT 
  ur.role,
  COUNT(*) as total
FROM public.user_roles ur
GROUP BY ur.role
ORDER BY total DESC;

-- Ver primeiros adotantes (se existirem)
SELECT 
  p.id,
  p.full_name,
  p.email,
  ur.role
FROM public.profiles p
LEFT JOIN public.user_roles ur ON p.user_id = ur.user_id
WHERE ur.role = 'adopter'
LIMIT 10;

-- Ver primeira instituição
SELECT 
  p.id,
  p.full_name,
  p.email,
  ur.role
FROM public.profiles p
LEFT JOIN public.user_roles ur ON p.user_id = ur.user_id
WHERE ur.role = 'institution'
LIMIT 10;

-- Ver todos os admins
SELECT 
  p.id,
  p.full_name,
  p.email,
  ur.role
FROM public.profiles p
LEFT JOIN public.user_roles ur ON p.user_id = ur.user_id
WHERE ur.role = 'admin'
LIMIT 10;
