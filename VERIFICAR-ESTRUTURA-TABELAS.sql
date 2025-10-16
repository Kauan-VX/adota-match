-- Script para verificar estrutura das tabelas e corrigir adequadamente
-- Execute este script no Supabase SQL Editor

-- =============================================================================
-- 1. VERIFICAR ESTRUTURA DA TABELA PROFILES
-- =============================================================================
SELECT 
    'ESTRUTURA PROFILES' as tipo,
    column_name,
    data_type,
    is_nullable,
    column_default
FROM information_schema.columns 
WHERE table_name = 'profiles' 
ORDER BY ordinal_position;

-- =============================================================================
-- 2. VERIFICAR ESTRUTURA DA TABELA ADOPTERS
-- =============================================================================
SELECT 
    'ESTRUTURA ADOPTERS' as tipo,
    column_name,
    data_type,
    is_nullable,
    column_default
FROM information_schema.columns 
WHERE table_name = 'adopters' 
ORDER BY ordinal_position;

-- =============================================================================
-- 3. VERIFICAR DADOS EXISTENTES DO SEU USUÁRIO
-- =============================================================================
-- Verificar se existe perfil
SELECT 
    'PERFIL EXISTENTE' as tipo,
    *
FROM profiles 
WHERE id = 'b8a07670-8348-4423-91c0-9b8443638e23';

-- Verificar se existe adopter
SELECT 
    'ADOPTER EXISTENTE' as tipo,
    *
FROM adopters 
WHERE user_id = 'b8a07670-8348-4423-91c0-9b8443638e23';

-- =============================================================================
-- 4. VERIFICAR USUÁRIO EM AUTH.USERS
-- =============================================================================
SELECT 
    'AUTH USER' as tipo,
    id,
    email,
    email_confirmed_at,
    created_at
FROM auth.users 
WHERE id = 'b8a07670-8348-4423-91c0-9b8443638e23';

-- =============================================================================
-- EXECUTE ESTAS CONSULTAS PRIMEIRO E ME MOSTRE OS RESULTADOS
-- Depois eu criarei o script de correção adequado
-- =============================================================================