-- SCRIPT PARA CORRIGIR TODOS OS ADOTANTES
-- Execute isso DEPOIS de executar CORRIGIR_ROLES_ORFAS.sql

-- Objetivo: Garantir que TODOS os perfis reais sejam marcados como 'adopter'
-- 
-- PASSO 1: Remova esta seção comentada depois de confirmar o problema
-- SELECT p.id, p.full_name, p.email, COALESCE(ur.role, 'SEM_ROLE') FROM public.profiles p
-- LEFT JOIN public.user_roles ur ON p.user_id = ur.user_id;

-- PASSO 2: Para CADA profile que precisa ser adotante, execute:
-- Exemplo - COPIE E ADAPTE para cada profile sem role:

-- Se o profile NOT TEM ROLE, criar role 'adopter':
INSERT INTO public.user_roles (user_id, role)
SELECT DISTINCT p.user_id, 'adopter'::app_role
FROM public.profiles p
LEFT JOIN public.user_roles ur ON p.user_id = ur.user_id
WHERE ur.role IS NULL
ON CONFLICT (user_id) DO UPDATE 
SET role = 'adopter'::app_role;

-- PASSO 3: Verificar resultado final
SELECT 
  COUNT(*) as total_adopters,
  COUNT(DISTINCT p.id) as total_adopter_profiles
FROM public.user_roles ur
INNER JOIN public.profiles p ON p.user_id = ur.user_id
WHERE ur.role = 'adopter'::app_role;

-- PASSO 4: Ver lista completa de adotantes
SELECT 
  p.id as profile_id,
  p.user_id,
  p.full_name,
  p.email,
  ur.role,
  p.created_at
FROM public.profiles p
INNER JOIN public.user_roles ur ON p.user_id = ur.user_id
WHERE ur.role = 'adopter'::app_role
ORDER BY p.created_at DESC;
