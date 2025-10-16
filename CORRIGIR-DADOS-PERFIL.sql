-- Script para CORRIGIR dados do perfil do adotante
-- Execute este script APENAS APÓS executar VERIFICAR-DADOS-PERFIL.sql
-- e identificar o problema específico

-- =============================================================================
-- CENÁRIO 1: Usuário não tem registro na tabela profiles
-- =============================================================================
-- Execução condicional: só executa se não existir perfil
DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid()) THEN
        INSERT INTO profiles (id, full_name, email, created_at, updated_at)
        SELECT 
            auth.uid(),
            COALESCE(au.email, 'Usuário Sem Nome'),
            au.email,
            NOW(),
            NOW()
        FROM auth.users au
        WHERE au.id = auth.uid();
        
        RAISE NOTICE 'Perfil criado para usuário: %', auth.uid();
    ELSE
        RAISE NOTICE 'Perfil já existe para usuário: %', auth.uid();
    END IF;
END $$;

-- =============================================================================
-- CENÁRIO 2: Usuário não tem registro na tabela adopters
-- =============================================================================
-- Execução condicional: só executa se não existir adopter
DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM adopters WHERE user_id = auth.uid()) THEN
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
            created_at,
            updated_at
        ) VALUES (
            auth.uid(),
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
            NOW(),
            NOW()
        );
        
        RAISE NOTICE 'Registro de adopter criado para usuário: %', auth.uid();
    ELSE
        RAISE NOTICE 'Registro de adopter já existe para usuário: %', auth.uid();
    END IF;
END $$;

-- =============================================================================
-- CENÁRIO 3: Perfil existe mas campos estão vazios/nulos
-- =============================================================================
-- Atualizar campos vazios com valores padrão
UPDATE profiles 
SET 
    full_name = COALESCE(NULLIF(full_name, ''), 'Usuário'),
    email = COALESCE(NULLIF(email, ''), (SELECT email FROM auth.users WHERE id = auth.uid())),
    updated_at = NOW()
WHERE id = auth.uid()
AND (
    full_name IS NULL 
    OR full_name = '' 
    OR email IS NULL 
    OR email = ''
);

-- =============================================================================
-- CENÁRIO 4: Corrigir campos expandidos se nulos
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
WHERE user_id = auth.uid();

-- =============================================================================
-- CENÁRIO 5: Verificar e corrigir políticas RLS se necessário
-- =============================================================================
-- Verificar se RLS está habilitado mas sem policies adequadas
SELECT 
    'DIAGNÓSTICO RLS' as tipo,
    t.tablename,
    t.rowsecurity as rls_habilitado,
    COUNT(p.policyname) as total_policies
FROM pg_tables t
LEFT JOIN pg_policies p ON p.tablename = t.tablename
WHERE t.tablename IN ('profiles', 'adopters')
GROUP BY t.tablename, t.rowsecurity;

-- =============================================================================
-- VERIFICAÇÃO FINAL: Confirmar se correção funcionou
-- =============================================================================
SELECT 
    'VERIFICAÇÃO FINAL' as status,
    'SUCESSO' as resultado,
    p.full_name,
    p.email,
    a.home_type,
    a.experience_level
FROM profiles p
JOIN adopters a ON a.user_id = p.id
WHERE p.id = auth.uid();

-- Mostrar mensagem de sucesso
DO $$
BEGIN
    IF EXISTS (
        SELECT 1 
        FROM profiles p
        JOIN adopters a ON a.user_id = p.id
        WHERE p.id = auth.uid()
        AND p.full_name IS NOT NULL 
        AND p.full_name != ''
        AND p.email IS NOT NULL
        AND p.email != ''
    ) THEN
        RAISE NOTICE '✅ CORREÇÃO CONCLUÍDA COM SUCESSO! Dados do perfil estão corretos.';
    ELSE
        RAISE NOTICE '❌ PROBLEMA PERSISTE. Verifique manualmente os dados.';
    END IF;
END $$;