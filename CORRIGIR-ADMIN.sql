-- ==========================================
-- CORRIGIR CAMPOS FALTANTES DO ADMIN
-- ==========================================

UPDATE auth.users
SET 
    confirmation_sent_at = NOW(),
    is_super_admin = false
WHERE email = 'sayceplayer@gmail.com';

-- Verificar
SELECT 
    'VERIFICAÇÃO' as status,
    email,
    email_confirmed_at IS NOT NULL as confirmado,
    confirmation_sent_at IS NOT NULL as confirmation_enviado,
    encrypted_password IS NOT NULL as tem_senha,
    is_sso_user,
    deleted_at IS NULL as ativo
FROM auth.users 
WHERE email = 'sayceplayer@gmail.com';

SELECT '✅ Tente fazer login agora!' as instrucao;
