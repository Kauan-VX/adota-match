-- Verifica contagens
SELECT 
  'Total profiles' as tipo,
  COUNT(*) as count
FROM public.profiles

UNION ALL

SELECT 
  'Total adopter roles' as tipo,
  COUNT(*) as count
FROM public.user_roles 
WHERE role = 'adopter'::app_role

UNION ALL

SELECT 
  'Adopter profiles' as tipo,
  COUNT(*) as count
FROM public.profiles p
INNER JOIN public.user_roles ur ON p.user_id = ur.user_id
WHERE ur.role = 'adopter'::app_role;

-- Listar os adopters
SELECT 
  p.full_name,
  p.email,
  ur.role::text
FROM public.profiles p
INNER JOIN public.user_roles ur ON p.user_id = ur.user_id
WHERE ur.role = 'adopter'::app_role
ORDER BY p.email;
