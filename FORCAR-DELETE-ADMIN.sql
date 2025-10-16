-- ==========================================
-- FORÇAR DELEÇÃO DO ADMIN - SEM EXCEÇÕES
-- ==========================================

DO $$
DECLARE
    v_user_id UUID;
BEGIN
    -- Buscar UUID
    SELECT id INTO v_user_id FROM auth.users WHERE email = 'sayceplayer@gmail.com';
    
    IF v_user_id IS NULL THEN
        RAISE NOTICE '✅ Email já está livre!';
    ELSE
        RAISE NOTICE '🗑️ Deletando user_id: %', v_user_id;
        
        -- Deletar NA ORDEM REVERSA (foreign keys)
        -- DESABILITAR RLS antes de deletar
        ALTER TABLE public.profiles DISABLE ROW LEVEL SECURITY;
        ALTER TABLE public.user_roles DISABLE ROW LEVEL SECURITY;
        
        DELETE FROM public.user_roles WHERE user_id = v_user_id;
        RAISE NOTICE '  ✅ user_roles deletado';
        
        DELETE FROM public.profiles WHERE user_id = v_user_id;
        RAISE NOTICE '  ✅ profiles deletado';
        
        DELETE FROM auth.identities WHERE user_id = v_user_id;
        RAISE NOTICE '  ✅ identities deletado';
        
        DELETE FROM auth.users WHERE id = v_user_id;
        RAISE NOTICE '  ✅ auth.users deletado';
        
        -- REABILITAR RLS
        ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
        ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;
        
        RAISE NOTICE '';
        RAISE NOTICE '🎉 TUDO DELETADO COM SUCESSO!';
    END IF;
END $$;

-- Verificar
SELECT 
    CASE 
        WHEN COUNT(*) = 0 THEN '✅ EMAIL LIVRE - Execute CRIAR-ADMIN-LIMPO.sql agora'
        ELSE '❌ AINDA EXISTE - Algo deu errado'
    END as status
FROM auth.users 
WHERE email = 'sayceplayer@gmail.com';
