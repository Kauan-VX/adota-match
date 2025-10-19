# 🔍 Análise: Políticas RLS da Tabela `institutions`

## ✅ Status: DELETE Policy JÁ EXISTE!

A política `"Allow admins to delete institutions"` **já está criada e permissiva**, mas não está funcionando.

## 📋 Políticas Atuais

| #   | Nome da Política                                          | Operação | Condição                                                                      | Permissivo    |
| --- | --------------------------------------------------------- | -------- | ----------------------------------------------------------------------------- | ------------- |
| 1   | `Admins can suspend institutions`                         | UPDATE   | `has_role(auth.uid(), 'admin'::app_role)`                                     | ✅ PERMISSIVE |
| 2   | `Allow admins to delete institutions`                     | DELETE   | `auth.uid() = users.id AND users.raw_user_meta_data->>'role' = 'admin'`       | ✅ PERMISSIVE |
| 3   | `Authenticated users can view non-suspended institutions` | SELECT   | `(auth.uid() = user_id) OR (auth.uid() IS NOT NULL AND is_suspended = false)` | ✅ PERMISSIVE |
| 4   | `Institutions can insert own data`                        | INSERT   | `auth.uid() = user_id` (WITH CHECK)                                           | ✅ PERMISSIVE |
| 5   | `Institutions can update own data`                        | UPDATE   | `auth.uid() = user_id`                                                        | ✅ PERMISSIVE |

## 🔴 PROBLEMA ENCONTRADO!

**Política #2 (DELETE) tem um problema:**

```sql
qual": "(EXISTS ( SELECT 1
   FROM auth.users
  WHERE ((auth.uid() = users.id) AND ((users.raw_user_meta_data ->> 'role'::text) = 'admin'::text))))"
```

Ela tenta fazer um **JOIN com `auth.users`**, mas em Supabase, o usuário autenticado pode não ter permissão para ler a tabela `auth.users`!

## ✅ SOLUÇÃO

Substituir a política DELETE por uma que **usa `has_role()` como a política #1**:

```sql
-- ❌ REMOVER a política antiga
DROP POLICY IF EXISTS "Allow admins to delete institutions" ON public.institutions;

-- ✅ CRIAR nova política que funciona
CREATE POLICY "admin_delete_institutions"
ON public.institutions
FOR DELETE
USING (
  has_role(auth.uid(), 'admin'::app_role)
);
```

## 🔧 Por que `has_role()` funciona?

- ✅ Não precisa acessar `auth.users`
- ✅ Usa o sistem de roles do Supabase
- ✅ Mais rápido e seguro
- ✅ Consistente com a política #1 (UPDATE)

## 📌 Próximos Passos

1. Execute no Supabase SQL Editor:

```sql
DROP POLICY IF EXISTS "Allow admins to delete institutions" ON public.institutions;

CREATE POLICY "admin_delete_institutions"
ON public.institutions
FOR DELETE
USING (
  has_role(auth.uid(), 'admin'::app_role)
);
```

2. Tente deletar uma instituição novamente
3. Deve funcionar! ✅

## 🧪 Se ainda não funcionar

Verifique:

1. Qual é o **user ID** do admin logado?

   ```sql
   SELECT * FROM auth.users WHERE raw_user_meta_data->>'role' = 'admin';
   ```

2. Teste o DELETE manualmente (como admin):

   ```sql
   DELETE FROM public.institutions
   WHERE id = 'uuid-da-instituicao';
   ```

3. Se falhar, o erro dirá exatamente o motivo
