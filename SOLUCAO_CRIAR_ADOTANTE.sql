-- SOLUÇÃO: Criar role de ADOTANTE para o usuário

-- Opção 1: Usar o PRIMEIRO user_id (9150d7ac-6c25-4e36-b56c-4475488ccddd)
INSERT INTO public.user_roles (user_id, role)
VALUES ('9150d7ac-6c25-4e36-b56c-4475488ccddd', 'adopter'::app_role)
ON CONFLICT (user_id) DO UPDATE
SET role = 'adopter'::app_role;

-- Verificar se funcionou
SELECT 
  p.full_name,
  p.email,
  ur.role,
  ur.created_at
FROM public.profiles p
LEFT JOIN public.user_roles ur ON p.user_id = ur.user_id
WHERE p.user_id = '9150d7ac-6c25-4e36-b56c-4475488ccddd';

-- Contar quantos ADOTANTES existem agora
SELECT COUNT(*) as total_adopters
FROM public.user_roles
WHERE role = 'adopter'::app_role;
