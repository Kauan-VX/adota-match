# 🎯 CRIAR ADMIN - MÉTODO SIMPLES E GARANTIDO

## 📋 Passo 1: Criar usuário no Supabase Dashboard

1. **Abra o Supabase Dashboard**: https://supabase.com/dashboard
2. **Vá em**: Authentication → Users
3. **Clique em**: "Add User" (botão verde)
4. **Preencha**:
   - Email: `sayceplayer@gmail.com`
   - Password: `Kauan2907`
   - ✅ Auto Confirm User (MARCAR!)
5. **Clique em**: "Create User"

## 📋 Passo 2: Copiar o UUID

Depois que o usuário for criado:

1. **Clique** no usuário na lista
2. **Copie o UUID** (aparece no topo, algo como: `b27d9282-4f8e-4a3d-9c7a-1e5f6b8a9d3c`)

## 📋 Passo 3: Executar SQL para adicionar role e perfil

Copie e execute este SQL no SQL Editor, **SUBSTITUINDO O UUID**:

```sql
-- ==========================================
-- CONFIGURAR ADMIN - sayceplayer@gmail.com
-- ==========================================
-- ⚠️ SUBSTITUA 'SEU-UUID-AQUI' pelo UUID copiado do passo 2!
-- ==========================================

DO $$
DECLARE
    admin_user_id UUID := 'SEU-UUID-AQUI'; -- ⚠️ COLE O UUID AQUI!
BEGIN
    RAISE NOTICE '════════════════════════════════════════';
    RAISE NOTICE '🔧 Configurando admin: %', admin_user_id;
    RAISE NOTICE '════════════════════════════════════════';

    -- Criar perfil
    INSERT INTO public.profiles (user_id, full_name, email, phone)
    VALUES (
        admin_user_id,
        'Kauan (Admin)',
        'sayceplayer@gmail.com',
        '(00) 00000-0000'
    )
    ON CONFLICT (user_id) DO UPDATE
    SET full_name = EXCLUDED.full_name,
        email = EXCLUDED.email,
        phone = EXCLUDED.phone;

    RAISE NOTICE '✅ Perfil criado';

    -- Definir role admin
    INSERT INTO public.user_roles (user_id, role)
    VALUES (admin_user_id, 'admin')
    ON CONFLICT (user_id) DO UPDATE
    SET role = 'admin';

    RAISE NOTICE '✅ Role definida como ADMIN';
    RAISE NOTICE '';
    RAISE NOTICE '════════════════════════════════════════';
    RAISE NOTICE '🎉 ADMIN CONFIGURADO COM SUCESSO!';
    RAISE NOTICE '════════════════════════════════════════';
END $$;

-- Verificação
SELECT '═══════════════════════════════════════════════════════════' as separador;
SELECT '                    ✅ VERIFICAÇÃO                          ' as titulo;
SELECT '═══════════════════════════════════════════════════════════' as separador;

SELECT
    'PERFIL ✅' as item,
    user_id,
    full_name,
    email,
    created_at::date as criado_em
FROM public.profiles
WHERE email = 'sayceplayer@gmail.com';

SELECT
    'ROLE ✅' as item,
    user_id,
    role
FROM public.user_roles
WHERE user_id IN (SELECT user_id FROM public.profiles WHERE email = 'sayceplayer@gmail.com');

SELECT '═══════════════════════════════════════════════════════════' as separador;
SELECT '                    🎯 PRONTO PARA USAR!                    ' as titulo;
SELECT '═══════════════════════════════════════════════════════════' as separador;
```

## ✅ Passo 4: Testar o login

1. **Abra**: http://localhost:5173/auth/login
2. **Email**: sayceplayer@gmail.com
3. **Senha**: Kauan2907
4. **Deve redirecionar** para o AdminDashboard!

---

## 🎯 Por que este método funciona?

✅ O Supabase Dashboard cria **TUDO automaticamente**:

- auth.users ✅
- auth.identities ✅
- Confirmação de email ✅
- Senha criptografada ✅

E nós só precisamos adicionar:

- profiles (nosso controle)
- user_roles (nosso controle)

**Muito mais simples e confiável!** 🚀
