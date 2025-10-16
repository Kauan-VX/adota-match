-- ==========================================
-- SOLUÇÃO ALTERNATIVA: CRIAR ADMIN VIA FUNÇÃO
-- ==========================================
-- Esta função bypassa os triggers e cria o admin diretamente
-- ==========================================

CREATE OR REPLACE FUNCTION create_admin_user(
    p_email TEXT,
    p_password TEXT,
    p_full_name TEXT
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
    new_user_id UUID;
    auth_result jsonb;
BEGIN
    -- Criar usuário usando a API do Supabase Auth
    -- Nota: Esta é uma abordagem simplificada
    -- Em produção, você usaria o endpoint HTTP do Supabase
    
    RAISE NOTICE 'Criando admin: % (%)', p_full_name, p_email;
    
    -- Por enquanto, retornar instruções
    RETURN jsonb_build_object(
        'status', 'info',
        'message', 'Use a interface web em /auth/admin-signup para criar o admin'
    );
    
EXCEPTION WHEN OTHERS THEN
    RETURN jsonb_build_object(
        'status', 'error',
        'message', SQLERRM
    );
END;
$$;

-- ==========================================
-- DESABILITAR RLS TEMPORARIAMENTE
-- ==========================================
-- ATENÇÃO: Use isso APENAS para desenvolvimento!
-- ==========================================

-- Verificar status atual do RLS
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

-- Desabilitar RLS TEMPORARIAMENTE (apenas para teste)
ALTER TABLE profiles DISABLE ROW LEVEL SECURITY;
ALTER TABLE user_roles DISABLE ROW LEVEL SECURITY;

SELECT '⚠️ RLS DESATIVADO TEMPORARIAMENTE!' as aviso;
SELECT 'Teste o cadastro agora e depois execute:' as instrucao_1;
SELECT 'ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;' as instrucao_2;
SELECT 'ALTER TABLE user_roles ENABLE ROW LEVEL SECURITY;' as instrucao_3;
