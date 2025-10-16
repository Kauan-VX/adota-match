-- Script simplificado para investigar tabelas
-- Execute este script no Supabase SQL Editor

-- =============================================================================
-- 1. LISTAR TODAS AS TABELAS DISPONÍVEIS
-- =============================================================================
SELECT 
    'TABELAS DISPONÍVEIS' as tipo,
    table_schema,
    table_name,
    table_type
FROM information_schema.tables 
WHERE table_schema = 'public'
ORDER BY table_name;

-- =============================================================================
-- 2. VERIFICAR SE EXISTEM AS TABELAS PROFILES E ADOPTERS
-- =============================================================================
SELECT 
    'VERIFICAR TABELAS' as tipo,
    EXISTS(SELECT 1 FROM information_schema.tables WHERE table_name = 'profiles') as profiles_existe,
    EXISTS(SELECT 1 FROM information_schema.tables WHERE table_name = 'adopters') as adopters_existe;

-- =============================================================================
-- 3. SE PROFILES EXISTIR, MOSTRAR ESTRUTURA
-- =============================================================================
-- Execute apenas se a tabela existir
DO $$
BEGIN
    IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'profiles') THEN
        RAISE NOTICE 'Tabela profiles existe!';
    ELSE
        RAISE NOTICE 'Tabela profiles NÃO existe!';
    END IF;
END $$;

-- =============================================================================
-- 4. SE ADOPTERS EXISTIR, MOSTRAR ESTRUTURA  
-- =============================================================================
-- Execute apenas se a tabela existir
DO $$
BEGIN
    IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'adopters') THEN
        RAISE NOTICE 'Tabela adopters existe!';
    ELSE
        RAISE NOTICE 'Tabela adopters NÃO existe!';
    END IF;
END $$;

-- =============================================================================
-- 5. TENTAR CONTAR REGISTROS SE EXISTIREM
-- =============================================================================
-- Para profiles (se existir)
SELECT 
    'CONTAGEM PROFILES' as tipo,
    COUNT(*) as total
FROM profiles
WHERE 1=1; -- Esta linha falhará se a tabela não existir

-- Para adopters (se existir)  
SELECT 
    'CONTAGEM ADOPTERS' as tipo,
    COUNT(*) as total
FROM adopters
WHERE 1=1; -- Esta linha falhará se a tabela não existir