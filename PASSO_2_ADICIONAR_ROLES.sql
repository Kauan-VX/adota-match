-- PASSO 2: ADICIONAR ROLE 'adopter' AO PROFILE QUE FALTA

-- Adicionar role ao profile sem_role
INSERT INTO public.user_roles (user_id, role)
VALUES ('3b5235f7-807a-43f5-9e24-634f56334c82', 'adopter'::app_role)
ON CONFLICT (user_id) DO UPDATE 
SET role = 'adopter'::app_role;

-- Verificar resultado
SELECT 
  'Total de adopters agora' as operacao,
  COUNT(*) as count
FROM public.user_roles
WHERE role = 'adopter'::app_role;

-- Ver todos os adopters
SELECT 
  p.profile_id,
  p.user_id,
  p.full_name,
  p.email,
  ur.role::text as role
FROM (
  SELECT 
    id as profile_id,
    user_id,
    full_name,
    email
  FROM public.profiles
) p
INNER JOIN public.user_roles ur ON p.user_id = ur.user_id
WHERE ur.role = 'adopter'::app_role
ORDER BY p.email;
