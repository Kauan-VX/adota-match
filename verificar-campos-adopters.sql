-- Verificar estrutura da tabela adopters e criar usuário de teste

-- 1. Verificar estrutura da tabela adopters
SELECT 'Verificando estrutura da tabela adopters:' as status;
SELECT column_name, data_type, is_nullable, column_default
FROM information_schema.columns 
WHERE table_name = 'adopters' 
  AND table_schema = 'public'
ORDER BY ordinal_position;

-- 2. Verificar se os novos campos existem
SELECT 'Verificando novos campos:' as status;
SELECT 
  EXISTS(SELECT 1 FROM information_schema.columns WHERE table_name = 'adopters' AND column_name = 'exercise_time_available') as has_exercise_time,
  EXISTS(SELECT 1 FROM information_schema.columns WHERE table_name = 'adopters' AND column_name = 'barking_tolerance') as has_barking_tolerance,
  EXISTS(SELECT 1 FROM information_schema.columns WHERE table_name = 'adopters' AND column_name = 'shedding_tolerance') as has_shedding_tolerance,
  EXISTS(SELECT 1 FROM information_schema.columns WHERE table_name = 'adopters' AND column_name = 'adoption_reason') as has_adoption_reason,
  EXISTS(SELECT 1 FROM information_schema.columns WHERE table_name = 'adopters' AND column_name = 'social_environment') as has_social_environment,
  EXISTS(SELECT 1 FROM information_schema.columns WHERE table_name = 'adopters' AND column_name = 'has_nearby_vet') as has_nearby_vet,
  EXISTS(SELECT 1 FROM information_schema.columns WHERE table_name = 'adopters' AND column_name = 'has_pet_insurance') as has_pet_insurance;

-- 3. Verificar se existe algum adotante no banco
SELECT 'Verificando adotantes existentes:' as status;
SELECT COUNT(*) as total_adopters FROM public.adopters;
SELECT COUNT(*) as total_profiles FROM public.profiles;

-- 4. Listar primeiros 3 adotantes se existirem
SELECT 'Primeiros adotantes:' as status;
SELECT a.id, a.user_id, p.full_name, p.email, a.exercise_time_available, a.barking_tolerance
FROM public.adopters a
LEFT JOIN public.profiles p ON p.user_id = a.user_id
LIMIT 3;

-- 5. Se não existir, vou criar um usuário de teste com todos os campos
-- Verificar se existe usuário de teste
SELECT 'Verificando usuário de teste:' as status;
SELECT id, email FROM auth.users WHERE email = 'teste.adotante@exemplo.com';