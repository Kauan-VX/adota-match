-- Script para verificar e diagnosticar dados do perfil do adotante
-- Execute este script no Supabase SQL Editor

-- 1. Verificar usuário autenticado atual
SELECT 
    'USUÁRIO ATUAL' as tipo,
    auth.uid() as user_id,
    auth.email() as email;

-- 2. Verificar se existe perfil na tabela profiles
SELECT 
    'PERFIL PROFILES' as tipo,
    p.id,
    p.full_name,
    p.email,
    p.phone,
    p.avatar_url,
    p.cep,
    p.street,
    p.number,
    p.complement,
    p.neighborhood,
    p.city,
    p.state,
    p.created_at,
    p.updated_at
FROM profiles p
WHERE p.id = auth.uid();

-- 3. Verificar se existe registro na tabela adopters
SELECT 
    'PERFIL ADOPTERS' as tipo,
    a.id,
    a.user_id,
    a.home_type,
    a.space_m2,
    a.has_yard,
    a.hours_away_per_day,
    a.budget,
    a.experience_level,
    a.lifestyle,
    a.has_kids,
    a.has_elderly,
    a.has_other_pets,
    a.allergies,
    a.exercise_time_available,
    a.barking_tolerance,
    a.shedding_tolerance,
    a.adoption_reason,
    a.social_environment,
    a.has_nearby_vet,
    a.has_pet_insurance,
    a.created_at,
    a.updated_at
FROM adopters a
WHERE a.user_id = auth.uid();

-- 4. Verificar dados combinados (JOIN)
SELECT 
    'DADOS COMBINADOS' as tipo,
    a.id as adopter_id,
    a.user_id,
    p.full_name,
    p.email,
    p.phone,
    p.avatar_url,
    p.cep as profile_cep,
    p.street as profile_street,
    p.number as profile_number,
    p.complement as profile_complement,
    p.neighborhood as profile_neighborhood,
    p.city as profile_city,
    p.state as profile_state,
    a.home_type,
    a.space_m2,
    a.has_yard,
    a.hours_away_per_day,
    a.budget,
    a.experience_level,
    a.lifestyle,
    a.exercise_time_available,
    a.adoption_reason
FROM adopters a
LEFT JOIN profiles p ON p.id = a.user_id
WHERE a.user_id = auth.uid();

-- 5. Verificar se há problemas de permissão (RLS)
SELECT 
    'VERIFICAÇÃO RLS' as tipo,
    schemaname,
    tablename,
    rowsecurity
FROM pg_tables 
WHERE tablename IN ('profiles', 'adopters');

-- 6. Verificar policies ativas
SELECT 
    'POLICIES ATIVAS' as tipo,
    schemaname,
    tablename,
    policyname,
    permissive,
    roles,
    cmd,
    qual,
    with_check
FROM pg_policies 
WHERE tablename IN ('profiles', 'adopters');

-- 7. Contar registros totais para debug
SELECT 
    'CONTAGEM PROFILES' as tipo,
    COUNT(*) as total_profiles
FROM profiles;

SELECT 
    'CONTAGEM ADOPTERS' as tipo,
    COUNT(*) as total_adopters
FROM adopters;

-- 8. Verificar se usuário tem registro em auth.users
SELECT 
    'AUTH USERS' as tipo,
    id,
    email,
    email_confirmed_at,
    created_at,
    updated_at,
    last_sign_in_at
FROM auth.users 
WHERE id = auth.uid();

-- DIAGNÓSTICOS POSSÍVEIS:
-- Se retornar dados em PROFILES mas não em DADOS COMBINADOS: problema no JOIN
-- Se não retornar dados em PROFILES: registro não existe, precisa criar
-- Se retornar dados vazios: problema de RLS ou policies
-- Se USUÁRIO ATUAL retornar null: usuário não está autenticado

-- SCRIPT DE CORREÇÃO (execute somente se necessário):
/*
-- Criar perfil se não existir:
INSERT INTO profiles (id, full_name, email)
SELECT 
    auth.uid(),
    COALESCE(au.email, 'Usuário'),
    au.email
FROM auth.users au
WHERE au.id = auth.uid()
AND NOT EXISTS (
    SELECT 1 FROM profiles WHERE id = auth.uid()
);

-- Atualizar dados do adopter se necessário:
UPDATE adopters 
SET updated_at = NOW()
WHERE user_id = auth.uid();
*/