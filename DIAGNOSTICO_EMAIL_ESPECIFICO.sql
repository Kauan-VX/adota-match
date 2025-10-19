-- Diagnosticar usuário específico: kauanvieiraxavierdev@gmail.com

-- 1. Ver dados completos do usuário
SELECT 
  p.id as profile_id,
  p.full_name,
  p.email,
  p.user_id,
  p.created_at,
  p.avatar_url,
  p.phone
FROM public.profiles p
WHERE p.email = 'kauanvieiraxavierdev@gmail.com';

-- 2. Ver se existe entrada em user_roles para este user_id
SELECT 
  ur.user_id,
  ur.role,
  ur.created_at
FROM public.user_roles ur
WHERE ur.user_id IN (
  SELECT user_id FROM public.profiles 
  WHERE email = 'kauanvieiraxavierdev@gmail.com'
);

-- 3. Juntar tudo e ver o resultado final
SELECT 
  p.id,
  p.full_name,
  p.email,
  p.user_id,
  ur.role,
  CASE 
    WHEN ur.role = 'adopter' THEN '✅ É ADOTANTE'
    WHEN ur.role IS NULL THEN '❌ SEM ROLE'
    ELSE '❌ ROLE: ' || ur.role
  END as status
FROM public.profiles p
LEFT JOIN public.user_roles ur ON p.user_id = ur.user_id
WHERE p.email = 'kauanvieiraxavierdev@gmail.com';

-- 4. Ver quantos adotantes existem no total
SELECT 
  COUNT(*) as total_adopters
FROM public.profiles p
INNER JOIN public.user_roles ur ON p.user_id = ur.user_id
WHERE ur.role = 'adopter';

-- 5. Ver primeiros 10 adotantes cadastrados
SELECT 
  p.id,
  p.full_name,
  p.email,
  ur.role,
  p.created_at
FROM public.profiles p
INNER JOIN public.user_roles ur ON p.user_id = ur.user_id
WHERE ur.role = 'adopter'
ORDER BY p.created_at DESC
LIMIT 10;

-- 6. Verificar se há alguma política RLS bloqueando SELECT em user_roles
SELECT 
  policyname,
  cmd,
  qual,
  permissive,
  using_fn
FROM pg_policies 
WHERE tablename = 'user_roles'
ORDER BY cmd, policyname;

-- 7. Verificar se há alguma política RLS bloqueando SELECT em profiles
SELECT 
  policyname,
  cmd,
  qual,
  permissive,
  using_fn
FROM pg_policies 
WHERE tablename = 'profiles'
ORDER BY cmd, policyname;
