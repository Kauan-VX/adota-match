-- PASSO 1: DELETAR TODAS AS ROLES ÓRFÃS (sem profile correspondente)

DELETE FROM public.user_roles
WHERE user_id NOT IN (
  SELECT DISTINCT user_id FROM public.profiles
);

-- Verificar resultado
SELECT 
  'Roles restantes após deletar órfãs' as operacao,
  COUNT(*) as count
FROM public.user_roles;

SELECT 
  'Profiles existentes' as operacao,
  COUNT(*) as count
FROM public.profiles;

-- Ver quais roles sobraram
SELECT 
  ur.user_id,
  ur.role::text,
  p.full_name,
  p.email
FROM public.user_roles ur
INNER JOIN public.profiles p ON p.user_id = ur.user_id
ORDER BY ur.role, p.email;
