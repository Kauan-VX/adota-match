-- ⚠️ CORRIGIR DADOS DE ADOTANTES - PASSO 1: LISTAR PROBLEMAS

-- 1. Quais ROLES estão ÓRFÃS (sem profile)?
SELECT 
  ur.user_id,
  ur.role,
  p.id as tem_profile,
  CASE WHEN p.id IS NULL THEN '❌ ÓRFÃO' ELSE '✅ OK' END as status
FROM public.user_roles ur
LEFT JOIN public.profiles p ON p.user_id = ur.user_id
WHERE p.id IS NULL
ORDER BY ur.role;

-- 2. Contar orphans por role
SELECT 
  ur.role,
  COUNT(*) as orphan_count
FROM public.user_roles ur
LEFT JOIN public.profiles p ON p.user_id = ur.user_id
WHERE p.id IS NULL
GROUP BY ur.role;

-- 3. DELETAR TODOS OS USER_ROLES ÓRFÃOS
DELETE FROM public.user_roles
WHERE user_id NOT IN (
  SELECT DISTINCT user_id FROM public.profiles
);

-- 4. Verificar resultado
SELECT 
  COUNT(*) as total_roles_remaining,
  (SELECT COUNT(*) FROM public.profiles) as total_profiles
FROM public.user_roles;

-- 5. Certificar que TODAS as roles estão OK
SELECT 
  ur.user_id,
  ur.role,
  p.full_name,
  p.email,
  '✅ OK' as status
FROM public.user_roles ur
INNER JOIN public.profiles p ON p.user_id = ur.user_id
ORDER BY ur.role, p.email;
