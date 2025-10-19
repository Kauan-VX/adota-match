# Diagnóstico: Por que kauanvieiraxavierdev@gmail.com não aparece em Adotantes?

## ✅ Passo 1: Executar o SQL no Supabase

Abra o Supabase Console → SQL Editor e execute o script:
**`DIAGNOSTICO_EMAIL_ESPECIFICO.sql`**

## 🔍 Possíveis resultados:

### ❌ Caso 1: "SEM RESULTADOS" na query 1

- **Problema:** O email não existe na tabela `profiles`
- **Solução:** O usuário nunca foi cadastrado ou usou outro email

### ❌ Caso 2: Existe em profiles, mas "SEM_ROLE" na query 3

- **Problema:** Não há entrada em `user_roles` para este usuário
- **Solução:** O usuário existe, mas nunca foi marcado como adotante
- **Ação:** Executar SQL para criar o role:

```sql
INSERT INTO public.user_roles (user_id, role)
VALUES ((SELECT user_id FROM public.profiles WHERE email = 'kauanvieiraxavierdev@gmail.com'), 'adopter'::app_role)
ON CONFLICT (user_id, role) DO NOTHING;
```

### ✅ Caso 3: "É ADOTANTE" na query 3

- **Status:** Dados estão corretos no banco!
- **Problema:** Está em outro lugar (não em Adotantes do admin)
- **Ação:** Próximo passo - verificar se há RLS bloqueando

### ⚠️ Caso 4: RLS policies bloqueando

- **Problema:** Existem políticas SELECT restrictivas em `user_roles`
- **Solução:** Ver as políticas e avaliar se estão corretas

---

## 🔧 Se o problema for RLS em user_roles:

Verifique qual política está bloqueando:

```sql
-- Ver todas as políticas de user_roles
SELECT policyname, cmd, qual FROM pg_policies WHERE tablename = 'user_roles';
```

Se houver uma política SELECT restrictiva, talvez a admin não tenha permissão de ler roles.

---

## 📋 Checklist de Diagnóstico:

- [ ] Script SQL executado com sucesso
- [ ] Query 1: Email encontrado em profiles?
- [ ] Query 2: Há entrada em user_roles?
- [ ] Query 3: Status correto (É ADOTANTE)?
- [ ] Query 4: Existem adotantes no total?
- [ ] Query 5: Primeiros 10 adotantes listados?
- [ ] Query 6-7: RLS policies listadas?

---

## 🚀 Próximas ações:

1. **Se estiver tudo correto no banco:**

   - Verificar console do navegador (F12)
   - Procurar pelos logs de DEBUG
   - Ver se `liveUsers` está trazendo dados

2. **Se faltar role no banco:**

   - Executar INSERT para adicionar role
   - Depois recarregar a página do admin

3. **Se houver RLS blocking:**
   - Pode ser necessário ajustar políticas
   - Ou usar service role key nas queries
