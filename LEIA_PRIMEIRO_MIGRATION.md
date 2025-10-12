# 🚀 GUIA RÁPIDO - Executar Migration

## ⚠️ ERRO ATUAL

```
"Could not find the 'additional_questions_answered' column of 'applications' in the schema cache"
```

Isso significa que a migration ainda **NÃO foi executada** no banco de dados.

---

## ✅ SOLUÇÃO - Siga estes passos:

### 1️⃣ Abra o Supabase Dashboard

- Acesse: https://app.supabase.com
- Faça login
- Selecione o projeto: **adopt-spark-10503**

### 2️⃣ Vá para o SQL Editor

- No menu lateral esquerdo, clique em **"SQL Editor"**
- Ou acesse direto: https://app.supabase.com/project/zcuuogfjcttxwkwerhwb/sql

### 3️⃣ Execute a Migration

1. Clique em **"+ New query"** (botão verde no canto superior direito)
2. Copie TODO o conteúdo do arquivo `EXECUTE_ESTA_MIGRATION.sql`
3. Cole no editor SQL
4. Clique em **"Run"** (ou pressione Ctrl+Enter / Cmd+Enter)

### 4️⃣ Verifique o Resultado

Você deve ver uma mensagem de sucesso:

```
Success. No rows returned
```

E então role para baixo e execute a query de verificação que está no final do arquivo.
Você deve ver **3 linhas** retornadas mostrando as novas colunas.

---

## 🔄 Depois de Executar a Migration

### Teste a Funcionalidade:

#### Como Instituição:

1. Faça login no sistema
2. Vá para "Candidaturas Recebidas"
3. Clique em "Solicitar Mais Info"
4. Adicione perguntas
5. Clique em "Enviar Perguntas"
6. ✅ Agora deve funcionar sem erro!

#### Como Adotante:

1. Você verá notificação no sino (navbar)
2. Badge "Perguntas pendentes" aparecerá
3. Clique em "Responder"
4. Preencha e envie
5. ✅ Badge muda para "Perguntas respondidas"

---

## 🆘 Problemas?

### Se ainda aparecer erro após executar:

1. **Limpe o cache do navegador** (Ctrl+Shift+Delete)
2. **Faça logout e login novamente**
3. **Recarregue a página** (F5)

### Para verificar se foi aplicado via SQL:

```sql
SELECT
  id,
  additional_questions_requested,
  additional_questions_answered,
  additional_questions_requested_at
FROM applications
LIMIT 5;
```

Se aparecer erro "column does not exist", a migration não foi executada.

---

## 📞 Script Curl Atualizado

Depois de aplicar a migration, o curl que você tentou executar deve funcionar:

```bash
curl "https://zcuuogfjcttxwkwerhwb.supabase.co/rest/v1/applications?id=eq.42169713-7951-438d-a1db-9cf156d8ea67" \
  -X PATCH \
  -H "apikey: SEU_APIKEY" \
  -H "authorization: Bearer SEU_TOKEN" \
  -H "content-type: application/json" \
  --data-raw '{
    "additional_questions": [{
      "id": "question_1",
      "question": "teste",
      "answer": ""
    }],
    "additional_questions_requested": true,
    "additional_questions_answered": false,
    "additional_questions_requested_at": "2025-10-10T22:55:29.734Z",
    "updated_at": "2025-10-10T22:55:29.734Z"
  }'
```

---

## ✨ Resumo

1. ✅ Abra Supabase Dashboard
2. ✅ Vá para SQL Editor
3. ✅ Execute `EXECUTE_ESTA_MIGRATION.sql`
4. ✅ Verifique se retornou sucesso
5. ✅ Teste no sistema
6. ✅ Pronto! 🎉
