-- ==========================================
-- REABILITAR RLS (EXECUTAR APÓS CRIAR ADMIN)
-- ==========================================

-- Reabilitar RLS
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_roles ENABLE ROW LEVEL SECURITY;

-- Verificar status
SELECT 
    tablename,
    CASE 
        WHEN rowsecurity THEN '🔒 RLS ATIVO ✅'
        ELSE '🔓 RLS DESATIVADO ⚠️'
    END as status_rls
FROM pg_tables
WHERE schemaname = 'public'
  AND tablename IN ('profiles', 'user_roles', 'adopters', 'institutions')
ORDER BY tablename;

SELECT '✅ RLS reabilitado com sucesso!' as status;
SELECT 'Sistema está seguro novamente!' as mensagem;
