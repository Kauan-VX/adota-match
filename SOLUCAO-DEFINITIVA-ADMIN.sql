-- ==========================================
-- SOLUÇÃO DEFINITIVA: DESABILITAR RLS + REABILITAR
-- ==========================================
-- Execute este script para permitir signup de admin
-- ==========================================

-- PASSO 1: Desabilitar RLS temporariamente
ALTER TABLE profiles DISABLE ROW LEVEL SECURITY;
ALTER TABLE user_roles DISABLE ROW LEVEL SECURITY;

SELECT '🔓 RLS desabilitado em profiles e user_roles' as status;

-- PASSO 2: Verificar status
SELECT 
    tablename,
    CASE 
        WHEN rowsecurity THEN '🔒 RLS ATIVO'
        ELSE '🔓 RLS DESATIVADO'
    END as status_rls
FROM pg_tables
WHERE schemaname = 'public'
  AND tablename IN ('profiles', 'user_roles', 'adopters', 'institutions')
ORDER BY tablename;

-- ==========================================
-- INSTRUÇÕES
-- ==========================================
SELECT '📋 PRÓXIMOS PASSOS:' as titulo;
SELECT '1. RLS foi DESABILITADO em profiles e user_roles' as passo_1;
SELECT '2. Acesse http://localhost:5173/auth/admin-signup' as passo_2;
SELECT '3. Crie sua conta de admin' as passo_3;
SELECT '4. Após criar, EXECUTE O PRÓXIMO SCRIPT para reativar RLS' as passo_4;
SELECT '' as separador;
SELECT '⚠️  IMPORTANTE: Após criar o admin, execute:' as aviso;
SELECT 'ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;' as comando_1;
SELECT 'ALTER TABLE user_roles ENABLE ROW LEVEL SECURITY;' as comando_2;
