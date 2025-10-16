-- ==========================================
-- INVESTIGAR TRIGGERS E FUNÇÕES DO AUTH
-- ==========================================

-- 1. Ver triggers na tabela auth.users
SELECT 
    trigger_name,
    event_manipulation,
    event_object_table,
    action_statement
FROM information_schema.triggers
WHERE event_object_schema = 'auth'
  AND event_object_table = 'users';

-- 2. Ver funções relacionadas ao auth
SELECT 
    routine_name,
    routine_type,
    routine_definition
FROM information_schema.routines
WHERE routine_schema = 'auth'
  AND routine_name LIKE '%user%'
ORDER BY routine_name;

-- 3. Verificar se há algum check constraint
SELECT 
    constraint_name,
    constraint_type
FROM information_schema.table_constraints
WHERE table_schema = 'auth'
  AND table_name = 'users';
