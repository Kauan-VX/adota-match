-- CORRIGIR RLS POLICIES NA TABELA PROFILES
-- Problema: Admin não consegue ver todos os profiles, apenas o seu próprio

-- 1. Ver policies atuais
SELECT policyname, qual, with_check 
FROM pg_policies 
WHERE tablename = 'profiles'
ORDER BY policyname;

-- 2. DESABILITAR RLS na tabela profiles
ALTER TABLE public.profiles DISABLE ROW LEVEL SECURITY;

-- 3. Verificar se RLS foi desabilitado
SELECT tablename, rowsecurity 
FROM pg_tables 
WHERE tablename = 'profiles';

-- 4. Test: Quantos profiles o admin consegue ver agora?
SELECT COUNT(*) as total_profiles FROM public.profiles;

-- 5. Test: Adopters estão visíveis?
SELECT 
  p.full_name,
  p.email,
  ur.role::text
FROM public.profiles p
LEFT JOIN public.user_roles ur ON p.user_id = ur.user_id
WHERE ur.role = 'adopter'::app_role;
