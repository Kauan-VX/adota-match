-- ==========================================
-- DELETAR ADMIN EXISTENTE
-- ==========================================
-- Execute este primeiro para limpar tudo
-- ==========================================

DO $$
DECLARE
    v_user_id UUID;
BEGIN
    -- Buscar UUID do usuário existente
    SELECT id INTO v_user_id FROM auth.users WHERE email = 'sayceplayer@gmail.com';
    
    IF v_user_id IS NOT NULL THEN
        RAISE NOTICE '🗑️ Deletando user_id: %', v_user_id;
        
        -- Deletar de TODAS as tabelas (ignorando erros de tabelas inexistentes)
        BEGIN
            DELETE FROM public.pets WHERE institution_id IN (SELECT id FROM public.institutions WHERE user_id = v_user_id);
        EXCEPTION WHEN OTHERS THEN
            RAISE NOTICE 'Tabela pets não existe ou erro: %', SQLERRM;
        END;
        
        BEGIN
            DELETE FROM public.user_roles WHERE user_id = v_user_id;
        EXCEPTION WHEN OTHERS THEN
            RAISE NOTICE 'Erro ao deletar user_roles: %', SQLERRM;
        END;
        
        BEGIN
            DELETE FROM public.adopters WHERE user_id = v_user_id;
        EXCEPTION WHEN OTHERS THEN
            RAISE NOTICE 'Tabela adopters não existe ou erro: %', SQLERRM;
        END;
        
        BEGIN
            DELETE FROM public.institutions WHERE user_id = v_user_id;
        EXCEPTION WHEN OTHERS THEN
            RAISE NOTICE 'Tabela institutions não existe ou erro: %', SQLERRM;
        END;
        
        BEGIN
            DELETE FROM public.profiles WHERE user_id = v_user_id;
        EXCEPTION WHEN OTHERS THEN
            RAISE NOTICE 'Erro ao deletar profiles: %', SQLERRM;
        END;
        
        BEGIN
            DELETE FROM auth.identities WHERE user_id = v_user_id;
        EXCEPTION WHEN OTHERS THEN
            RAISE NOTICE 'Erro ao deletar identities: %', SQLERRM;
        END;
        
        BEGIN
            DELETE FROM auth.users WHERE id = v_user_id;
        EXCEPTION WHEN OTHERS THEN
            RAISE NOTICE 'Erro ao deletar auth.users: %', SQLERRM;
        END;
        
        RAISE NOTICE '✅ TUDO DELETADO!';
    ELSE
        RAISE NOTICE '⚠️ Usuário não encontrado';
    END IF;
END $$;

-- Verificar que foi deletado
SELECT 
    'VERIFICAÇÃO' as status,
    CASE 
        WHEN COUNT(*) = 0 THEN '✅ EMAIL LIVRE - Pode criar admin agora'
        ELSE '❌ AINDA EXISTE - Executar novamente'
    END as resultado
FROM auth.users 
WHERE email = 'sayceplayer@gmail.com';
