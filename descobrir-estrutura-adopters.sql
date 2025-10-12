-- ==========================================
-- DESCOBRIR ESTRUTURA DA TABELA ADOPTERS
-- ==========================================

-- 1. Ver todas as colunas e tipos
SELECT 
    column_name,
    data_type,
    udt_name,
    is_nullable,
    column_default
FROM information_schema.columns
WHERE table_schema = 'public' 
  AND table_name = 'adopters'
ORDER BY ordinal_position;

-- 2. Ver valores aceitos do enum experience_level
SELECT 
    e.enumlabel as valor_aceito
FROM pg_type t 
JOIN pg_enum e ON t.oid = e.enumtypid  
WHERE t.typname = 'experience_level'
ORDER BY e.enumsortorder;

-- 3. Ver valores aceitos do enum home_type
SELECT 
    e.enumlabel as valor_aceito
FROM pg_type t 
JOIN pg_enum e ON t.oid = e.enumtypid  
WHERE t.typname = 'home_type'
ORDER BY e.enumsortorder;

-- 4. Ver valores aceitos do enum lifestyle  
SELECT 
    e.enumlabel as valor_aceito
FROM pg_type t 
JOIN pg_enum e ON t.oid = e.enumtypid  
WHERE t.typname = 'lifestyle'
ORDER BY e.enumsortorder;
