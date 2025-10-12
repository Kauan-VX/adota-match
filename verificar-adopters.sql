-- ==========================================
-- VERIFICAR ESTRUTURA DA TABELA ADOPTERS
-- ==========================================

SELECT 
    column_name,
    data_type,
    is_nullable
FROM information_schema.columns
WHERE table_schema = 'public' 
  AND table_name = 'adopters'
ORDER BY ordinal_position;
