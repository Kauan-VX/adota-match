-- ==========================================
-- COMPLETAR PERFIL DO ADMIN
-- ==========================================
-- Execute este SQL para criar um perfil de adotante para o admin
-- Assim ele poderá acessar o sistema completo
-- ==========================================

DO $$
DECLARE
    admin_user_id UUID := '5dd9f7ff-8bad-423b-9b8b-bb21ceb1d2e4';
BEGIN
    -- Criar perfil de adotante básico para o admin
    -- (preenchendo TODOS os campos obrigatórios)
    INSERT INTO public.adopters (
        user_id,
        home_type,
        space_m2,
        lifestyle,
        hours_away_per_day,
        experience_level
    )
    VALUES (
        admin_user_id,
        'casa',
        100,
        'ativo',
        4,
        'experienced'
    )
    ON CONFLICT (user_id) DO NOTHING;
    
    RAISE NOTICE '✅ Perfil de adotante criado para admin';
    RAISE NOTICE '';
    RAISE NOTICE '════════════════════════════════════════';
    RAISE NOTICE '🎉 ADMIN PRONTO!';
    RAISE NOTICE '════════════════════════════════════════';
    RAISE NOTICE 'Agora faça logout e login novamente';
    RAISE NOTICE 'Você será redirecionado para o AdminDashboard!';
    RAISE NOTICE '';
    RAISE NOTICE '⚠️  IMPORTANTE: A migration de campos expandidos';
    RAISE NOTICE '   ainda NÃO foi aplicada! Execute depois:';
    RAISE NOTICE '   20251011_expand_adopter_fields.sql';
    RAISE NOTICE '';
END $$;

-- Verificação
SELECT '═══════════════════════════════════════════════════════════' as separador;
SELECT '                    ✅ VERIFICAÇÃO COMPLETA                 ' as titulo;
SELECT '═══════════════════════════════════════════════════════════' as separador;

SELECT 
    'PROFILE ✅' as item,
    p.user_id,
    p.full_name,
    p.email
FROM public.profiles p
WHERE p.user_id = '5dd9f7ff-8bad-423b-9b8b-bb21ceb1d2e4';

SELECT 
    'ROLE ✅' as item,
    r.user_id,
    r.role
FROM public.user_roles r
WHERE r.user_id = '5dd9f7ff-8bad-423b-9b8b-bb21ceb1d2e4';

SELECT 
    'ADOPTER ✅' as item,
    a.user_id,
    a.created_at::date as criado_em
FROM public.adopters a
WHERE a.user_id = '5dd9f7ff-8bad-423b-9b8b-bb21ceb1d2e4';

SELECT '═══════════════════════════════════════════════════════════' as separador;
SELECT '🎯 PRÓXIMOS PASSOS:' as titulo;
SELECT '1. Faça LOGOUT do sistema' as passo1;
SELECT '2. Faça LOGIN novamente com setoge8747@fanlvr.com' as passo2;
SELECT '3. Você será redirecionado para /dashboard/admin' as passo3;
SELECT '4. Acesse a aba RAÇAS e crie uma nova raça com IA!' as passo4;
SELECT '═══════════════════════════════════════════════════════════' as separador;
