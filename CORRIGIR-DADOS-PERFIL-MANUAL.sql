-- Script para CORRIGIR dados do perfil do adotante (VERSÃO MANUAL)
-- Execute este script substituindo 'SEU_USER_ID' pelo ID do usuário

-- =============================================================================
-- PRIMEIRO: Encontre seu USER_ID executando esta consulta:
-- =============================================================================
SELECT 
    'ENCONTRAR USER_ID' as tipo,
    id,
    email,
    created_at
FROM auth.users 
ORDER BY created_at DESC
LIMIT 10;

-- =============================================================================
-- DEPOIS: Substitua 'SEU_USER_ID' abaixo pelo ID encontrado acima
-- =============================================================================

-- EXEMPLO: SET @user_id = 'a1b2c3d4-e5f6-7890-abcd-ef1234567890';
-- Substitua pelo seu ID real:

-- Verificar se existe perfil para este usuário
SELECT 
    'VERIFICAR PERFIL' as tipo,
    p.*
FROM profiles p
WHERE p.id = 'SEU_USER_ID';  -- SUBSTITUA AQUI

-- Verificar se existe adopter para este usuário  
SELECT 
    'VERIFICAR ADOPTER' as tipo,
    a.*
FROM adopters a
WHERE a.user_id = 'SEU_USER_ID';  -- SUBSTITUA AQUI

-- =============================================================================
-- CORREÇÃO 1: Criar perfil se não existir
-- =============================================================================
-- Execute APENAS se não existir perfil na consulta acima
INSERT INTO profiles (id, full_name, email, created_at, updated_at)
SELECT 
    'SEU_USER_ID',  -- SUBSTITUA AQUI
    COALESCE(au.email, 'Usuário'),
    au.email,
    NOW(),
    NOW()
FROM auth.users au
WHERE au.id = 'SEU_USER_ID'  -- SUBSTITUA AQUI
AND NOT EXISTS (
    SELECT 1 FROM profiles WHERE id = 'SEU_USER_ID'  -- SUBSTITUA AQUI
);

-- =============================================================================
-- CORREÇÃO 2: Criar adopter se não existir
-- =============================================================================
-- Execute APENAS se não existir adopter na consulta acima
INSERT INTO adopters (
    user_id,
    home_type,
    space_m2,
    has_yard,
    hours_away_per_day,
    budget,
    experience_level,
    lifestyle,
    has_kids,
    has_elderly,
    has_other_pets,
    allergies,
    exercise_time_available,
    barking_tolerance,
    shedding_tolerance,
    adoption_reason,
    social_environment,
    has_nearby_vet,
    has_pet_insurance,
    created_at,
    updated_at
) VALUES (
    'SEU_USER_ID',  -- SUBSTITUA AQUI
    'apartamento',
    50,
    false,
    8,
    500,
    'basica',
    'moderado',
    false,
    false,
    false,
    false,
    1.0,
    'media',
    'media',
    'Busco um companheiro',
    'moderado',
    false,
    false,
    NOW(),
    NOW()
)
ON CONFLICT (user_id) DO NOTHING;  -- Evita erro se já existir

-- =============================================================================
-- CORREÇÃO 3: Atualizar campos vazios no perfil
-- =============================================================================
UPDATE profiles 
SET 
    full_name = COALESCE(NULLIF(full_name, ''), 'Usuário'),
    email = COALESCE(NULLIF(email, ''), (
        SELECT email FROM auth.users WHERE id = 'SEU_USER_ID'  -- SUBSTITUA AQUI
    )),
    updated_at = NOW()
WHERE id = 'SEU_USER_ID'  -- SUBSTITUA AQUI
AND (
    full_name IS NULL 
    OR full_name = '' 
    OR email IS NULL 
    OR email = ''
);

-- =============================================================================
-- CORREÇÃO 4: Atualizar campos expandidos no adopter
-- =============================================================================
UPDATE adopters 
SET 
    exercise_time_available = COALESCE(exercise_time_available, 1.0),
    barking_tolerance = COALESCE(barking_tolerance, 'media'),
    shedding_tolerance = COALESCE(shedding_tolerance, 'media'),
    adoption_reason = COALESCE(NULLIF(adoption_reason, ''), 'Busco um companheiro'),
    social_environment = COALESCE(social_environment, 'moderado'),
    has_nearby_vet = COALESCE(has_nearby_vet, false),
    has_pet_insurance = COALESCE(has_pet_insurance, false),
    updated_at = NOW()
WHERE user_id = 'SEU_USER_ID';  -- SUBSTITUA AQUI

-- =============================================================================
-- VERIFICAÇÃO FINAL
-- =============================================================================
SELECT 
    'VERIFICAÇÃO FINAL' as status,
    p.id,
    p.full_name,
    p.email,
    p.phone,
    a.home_type,
    a.experience_level,
    a.exercise_time_available,
    a.adoption_reason
FROM profiles p
LEFT JOIN adopters a ON a.user_id = p.id
WHERE p.id = 'SEU_USER_ID';  -- SUBSTITUA AQUI

-- =============================================================================
-- INSTRUÇÕES DE USO:
-- =============================================================================
/*
1. Execute a primeira consulta "ENCONTRAR USER_ID" 
2. Copie o ID do usuário mais recente (provavelmente o seu)
3. Substitua TODOS os 'SEU_USER_ID' neste script pelo ID real
4. Execute cada seção uma por vez
5. Verifique os resultados na "VERIFICAÇÃO FINAL"
*/