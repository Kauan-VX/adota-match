# 🔧 Solução: Deletar Instituição no Admin

## 🔴 Problema Identificado

O botão de deletar instituição estava fazendo um **GET** ao invés de **DELETE** porque:

1. **RLS (Row Level Security)** está habilitado na tabela `institutions`
2. **Não existem políticas** que permitem DELETE para admins
3. Supabase bloqueia o DELETE quando não há permissão

## ✅ Solução - Execute no Supabase SQL Editor

Copie e execute o SQL abaixo no **Supabase > SQL Editor**:

```sql
-- Remover políticas antigas/conflitantes
DROP POLICY IF EXISTS "Admins can delete institutions" ON public.institutions;
DROP POLICY IF EXISTS "Allow delete for admins" ON public.institutions;
DROP POLICY IF EXISTS "delete_policy" ON public.institutions;

-- Criar política para permitir DELETE (soft delete - marcar como inativo)
CREATE POLICY "Allow admins to delete institutions"
ON public.institutions
FOR DELETE
USING (
  EXISTS (
    SELECT 1 FROM auth.users
    WHERE auth.uid() = id
    AND raw_user_meta_data->>'role' = 'admin'
  )
);

-- Ou se preferir apenas marcar como inativo (MELHOR OPÇÃO):
-- Adicionar coluna is_active se não existir
ALTER TABLE public.institutions
ADD COLUMN IF NOT EXISTS is_active BOOLEAN DEFAULT true;

-- Criar política para UPDATE (soft delete)
CREATE POLICY "Allow admins to update institutions"
ON public.institutions
FOR UPDATE
USING (
  EXISTS (
    SELECT 1 FROM auth.users
    WHERE auth.uid() = id
    AND raw_user_meta_data->>'role' = 'admin'
  )
)
WITH CHECK (true);
```

## 🎯 Alternativa Recomendada: Soft Delete

Em vez de deletar permanentemente (o que pode quebrar referências), recomendo fazer **soft delete**:

```sql
-- Modificar a função para atualizar is_active ao invés de deletar
-- No código TypeScript, mudar de:
.delete()
-- Para:
.update({ is_active: false })
```

## 📝 Próximas Etapas

1. ✅ Execute o SQL acima no Supabase
2. ✅ Tente deletar uma instituição novamente
3. ✅ Verifique o console do navegador (F12) para ver logs de erro
4. ✅ Se ainda não funcionar, nos avise com o erro exato

## 🔍 Debug

Se ainda não funcionar:

1. Abra DevTools (F12)
2. Vá para **Console**
3. Tente deletar novamente
4. Compartilhe o erro exato que aparecer

## 🛡️ Segurança

A política de DELETE agora:

- ✅ Verifica se é um admin autenticado
- ✅ Verifica se o `role` é `'admin'` nos metadados do usuário
- ✅ Só permite DELETE se ambas as condições forem true
