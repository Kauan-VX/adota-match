-- ==========================================
-- INVESTIGAR TRIGGERS E FUNCTIONS
-- ==========================================

-- 1. Verificar triggers na tabela auth.users
SELECT 
    trigger_name,
    event_manipulation,
    event_object_table,
    action_statement
FROM information_schema.triggers
WHERE event_object_schema = 'auth'
  AND event_object_table = 'users';

-- 2. Verificar triggers nas tabelas públicas
SELECT 
    trigger_name,
    event_manipulation,
    event_object_table,
    action_statement
FROM information_schema.triggers
WHERE event_object_schema = 'public'
  AND event_object_table IN ('profiles', 'user_roles', 'adopters', 'institutions');

-- 3. Listar todas as functions relacionadas a signup
SELECT 
    routine_name,
    routine_type,
    routine_definition
FROM information_schema.routines
WHERE routine_schema = 'public'
  AND (
    routine_name LIKE '%user%' 
    OR routine_name LIKE '%profile%'
    OR routine_name LIKE '%signup%'
  )
ORDER BY routine_name;

-- ==========================================
-- SOLUÇÃO: DESABILITAR TRIGGERS PROBLEMÁTICOS
-- ==========================================

-- Desabilitar trigger que pode estar criando perfil automaticamente
DO $$
DECLARE
    trigger_rec RECORD;
BEGIN
    FOR trigger_rec IN 
        SELECT trigger_name, event_object_table
        FROM information_schema.triggers
        WHERE event_object_schema = 'public'
          AND event_object_table IN ('adopters', 'institutions')
          AND action_statement LIKE '%INSERT%'
    LOOP
        EXECUTE format('DROP TRIGGER IF EXISTS %I ON %I CASCADE', 
                      trigger_rec.trigger_name, 
                      trigger_rec.event_object_table);
        RAISE NOTICE 'Trigger % removido da tabela %', 
                     trigger_rec.trigger_name, 
                     trigger_rec.event_object_table;
    END LOOP;
END $$;

SELECT '✅ Triggers problemáticos removidos' as status;
