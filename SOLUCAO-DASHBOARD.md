# 🎯 SOLUÇÃO FINAL - CRIAR ADMIN PELO DASHBOARD

## ❌ Por que SQL não está funcionando?

O erro "Database error querying schema" acontece porque:

- Supabase Auth tem **triggers internos** que validam o schema
- Criar usuário **manualmente via SQL** pula esses triggers
- O login **falha** porque o registro não está 100% válido

---

## ✅ SOLUÇÃO: Criar pelo Dashboard do Supabase

### **PASSO 1: Acessar Authentication**

1. Abra **Supabase Dashboard**: https://supabase.com/dashboard
2. Selecione seu projeto: `adopt-spark-10503`
3. No menu lateral, clique em **Authentication**
4. Clique na aba **Users**

---

### **PASSO 2: Adicionar Usuário**

1. Clique no botão **"Add user"** (canto superior direito)
2. Escolha **"Create new user"**
3. Preencha:
   - **Email:** `sayceplayer@gmail.com`
   - **Password:** `Kauankvx2907`
   - **Auto Confirm User:** ✅ **MARQUE ESTA OPÇÃO**
4. Clique em **"Create user"**

---

### **PASSO 3: Copiar UUID do Usuário**

1. Após criar, você verá o usuário na lista
2. **Copie o UUID** do usuário (será algo como: `a1b2c3d4-e5f6-7890-abcd-ef1234567890`)

---

### **PASSO 4: Criar Perfil e Role (SQL)**

1. Abra **SQL Editor** no Supabase
2. **Cole e execute** este script (substitua `SEU_UUID_AQUI` pelo UUID que copiou):

```sql
DO $$
DECLARE
    v_user_id UUID := 'SEU_UUID_AQUI'; -- ⚠️ SUBSTITUA PELO UUID REAL
BEGIN
    -- Criar profiles
    ALTER TABLE public.profiles DISABLE ROW LEVEL SECURITY;

    INSERT INTO public.profiles (user_id, full_name, email, phone)
    VALUES (v_user_id, 'Kauan (Admin)', 'sayceplayer@gmail.com', '(00) 00000-0000')
    ON CONFLICT (user_id) DO UPDATE
    SET full_name = EXCLUDED.full_name,
        email = EXCLUDED.email;

    ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

    RAISE NOTICE '✅ Profile criado';

    -- Criar user_roles
    ALTER TABLE public.user_roles DISABLE ROW LEVEL SECURITY;

    INSERT INTO public.user_roles (user_id, role)
    VALUES (v_user_id, 'admin')
    ON CONFLICT (user_id) DO UPDATE
    SET role = 'admin';

    ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;

    RAISE NOTICE '✅ Role definida como ADMIN';

END $$;

-- Verificar
SELECT
    'PROFILES' as tabela,
    full_name,
    email
FROM public.profiles
WHERE user_id = 'SEU_UUID_AQUI'; -- ⚠️ SUBSTITUA

SELECT
    'USER_ROLES' as tabela,
    role
FROM public.user_roles
WHERE user_id = 'SEU_UUID_AQUI'; -- ⚠️ SUBSTITUA

SELECT '✅ PRONTO! Faça login agora!' as status;
```

---

### **PASSO 5: Fazer Login**

1. Acesse: http://localhost:5173/auth/login
2. Email: `sayceplayer@gmail.com`
3. Senha: `Kauankvx2907`
4. ✅ Deve funcionar!

---

## 🎯 Por que ESTA solução vai funcionar?

- ✅ Dashboard usa a **API oficial** do Supabase
- ✅ Todos os **triggers são executados corretamente**
- ✅ Registro fica **100% válido** para login
- ✅ Apenas falta criar `profiles` e `user_roles` (que fazemos via SQL)

---

## 📸 Prints de Referência

**Authentication → Users → Add user:**

```
┌────────────────────────────────────────┐
│  Add user                          ✕   │
├────────────────────────────────────────┤
│  ○ Create new user                     │
│  ○ Invite user via email               │
│                                        │
│  Email:  sayceplayer@gmail.com         │
│  Password:  Kauankvx2907               │
│                                        │
│  ☑ Auto Confirm User                   │
│                                        │
│         [Cancel]  [Create user]        │
└────────────────────────────────────────┘
```

---

**COMECE AGORA!** 🚀
