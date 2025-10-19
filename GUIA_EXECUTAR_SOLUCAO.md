# 🚀 Guia: Como executar a solução

## Passo 1: Abra o Supabase Console

1. Acesse: https://app.supabase.com
2. Selecione seu projeto
3. Vá para **SQL Editor**

## Passo 2: Copie e execute este SQL

```sql
INSERT INTO public.user_roles (user_id, role)
VALUES ('9150d7ac-6c25-4e36-b56c-4475488ccddd', 'adopter'::app_role)
ON CONFLICT (user_id) DO UPDATE
SET role = 'adopter'::app_role;
```

## Passo 3: Verifique se funcionou

Execute isto para confirmar:

```sql
SELECT * FROM public.user_roles
WHERE user_id = '9150d7ac-6c25-4e36-b56c-4475488ccddd';
```

**Resultado esperado:**

```
user_id: 9150d7ac-6c25-4e36-b56c-4475488ccddd
role: adopter
```

## Passo 4: Recarregue o Admin Dashboard

1. Volte para o seu app
2. **Recarregue a página** (F5 ou Cmd+R)
3. Vá para a aba **"Adotantes"**

## ✅ Resultado final

Você deve ver:

- **Nome:** Kauan Vieira Xavier
- **Email:** kauanvieiraxavierdev@gmail.com
- **Role:** adopter ✅

---

## 📋 Arquivo rápido

Abra o arquivo `EXECUTE_AGORA.sql` para copiar o script completo com verificações.
