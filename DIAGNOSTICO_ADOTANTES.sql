-- 1. Ver todos os usuários na tabela profiles
SELECT 
  p.id,
  p.full_name,
  p.email,
  p.user_id,
  p.created_at,
  ur.role
FROM public.profiles p
LEFT JOIN public.user_roles ur ON p.user_id = ur.user_id
ORDER BY p.created_at DESC
LIMIT 20;

-- 2. Contar por tipo de role
SELECT 
  COALESCE(ur.role, 'SEM_ROLE') as role,
  COUNT(*) as quantidade
FROM public.profiles p
LEFT JOIN public.user_roles ur ON p.user_id = ur.user_id
GROUP BY ur.role
ORDER BY quantidade DESC;

-- 3. Ver especificamente ADOTANTES
SELECT 
  p.id,
  p.full_name,
  p.email,
  p.user_id,
  p.created_at,
  ur.role,
  CASE WHEN ur.role = 'adopter' THEN 'SIM' ELSE 'NÃO' END as eh_adotante
FROM public.profiles p
LEFT JOIN public.user_roles ur ON p.user_id = ur.user_id
WHERE ur.role = 'adopter'
ORDER BY p.created_at DESC;

-- 4. Ver todos os user_roles
SELECT 
  user_id,
  role,
  created_at
FROM public.user_roles
ORDER BY created_at DESC
LIMIT 20;

-- 5. Verificar RLS na tabela user_roles
SELECT 
  schemaname,
  tablename,
  policyname,
  cmd,
  permissive
FROM pg_policies 
WHERE tablename = 'user_roles'
ORDER BY cmd, policyname;

-- 6. Verificar RLS na tabela profiles
SELECT 
  schemaname,
  tablename,
  policyname,
  cmd,
  permissive
FROM pg_policies 
WHERE tablename = 'profiles'
ORDER BY cmd, policyname;
