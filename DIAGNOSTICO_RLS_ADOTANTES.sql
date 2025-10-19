-- DIAGNOSTICO RLS - POR QUE OS DADOS NÃO APARECEM?

-- 1. Verificar quantas profiles existem (sem filtros)
SELECT COUNT(*) as total_profiles FROM public.profiles;

-- 2. Verificar quantas adopter roles existem
SELECT COUNT(*) as total_adopter_roles 
FROM public.user_roles 
WHERE role = 'adopter'::app_role;

-- 3. Verificar se profiles com role adopter existem
SELECT COUNT(*) as adopter_profiles_count
FROM public.profiles p
INNER JOIN public.user_roles ur ON p.user_id = ur.user_id
WHERE ur.role = 'adopter'::app_role;

-- 4. Listar TODOS os adopters com dados completos
SELECT 
  p.id,
  p.user_id,
  p.full_name,
  p.email,
  ur.role::text,
  p.created_at
FROM public.profiles p
INNER JOIN public.user_roles ur ON p.user_id = ur.user_id
WHERE ur.role = 'adopter'::app_role
ORDER BY p.email;

-- 5. Ver RLS policies na tabela profiles
SELECT 
  schemaname,
  tablename,
  policyname,
  permissive,
  roles,
  qual,
  with_check
FROM pg_policies
WHERE tablename = 'profiles'
ORDER BY policyname;

-- 6. Ver RLS policies na tabela user_roles
SELECT 
  schemaname,
  tablename,
  policyname,
  permissive,
  roles,
  qual,
  with_check
FROM pg_policies
WHERE tablename = 'user_roles'
ORDER BY policyname;
