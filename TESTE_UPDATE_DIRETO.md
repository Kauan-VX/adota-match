# 🧪 Teste Manual: Atualizar Respostas Diretamente

## Problema Identificado

As respostas estão sendo **enviadas corretamente** mas chegam **vazias no banco**.

```
Enviado: { "answer": "fff" }
No DB:   { "answer": "" }
```

---

## 🔬 Teste 1: Verificar Permissão RLS

Execute no console do navegador:

```javascript
// Teste simples de UPDATE
const { data, error } = await supabase
  .from("applications")
  .update({
    additional_questions: [
      {
        id: "question_1",
        answer: "TESTE DIRETO",
        question: "Pergunta teste",
      },
    ],
    additional_questions_answered: true,
  })
  .eq("id", "308b376b-b06c-456a-b27d-a4ff21162bad");

console.log("Error:", error);
console.log("Data:", data);
```

Se houver erro de RLS, você verá algo como:

```
Error: {
  code: "PGRST: ...",
  message: "new row violates row level security policy..."
}
```

---

## 🔬 Teste 2: Verificar a Coluna

Execute no Supabase SQL Editor:

```sql
-- Ver estrutura exata da coluna
SELECT column_name, data_type, is_nullable
FROM information_schema.columns
WHERE table_name = 'applications'
AND column_name LIKE '%additional%';

-- Ver o valor atual
SELECT id, additional_questions, additional_questions_answered
FROM applications
WHERE id = '308b376b-b06c-456a-b27d-a4ff21162bad';
```

---

## 🔬 Teste 3: Fazer UPDATE via SQL

Diretamente no Supabase SQL Editor:

```sql
UPDATE applications
SET additional_questions = '[
  {
    "id": "question_1",
    "answer": "fff",
    "question": "Boa noite..."
  },
  {
    "id": "question_2",
    "answer": "dddd",
    "question": "Outra dúvida..."
  }
]'::jsonb,
    additional_questions_answered = true
WHERE id = '308b376b-b06c-456a-b27d-a4ff21162bad';

-- Verificar resultado
SELECT additional_questions, additional_questions_answered
FROM applications
WHERE id = '308b376b-b06c-456a-b27d-a4ff21162bad';
```

Se o SQL direto funciona mas o JavaScript não, significa que há um problema:

- RLS bloqueando UPDATE via API
- Tipo de dados não está sendo convertido corretamente
- Trigger está resetando os valores

---

## 📝 O Que Fazer Depois

Se Teste 1 falhar: **Problema de RLS**
→ Verifique as policies na tabela `applications`

Se Teste 2 mostrar tipo errado: **Problema de Schema**
→ Verifique se coluna é realmente JSONB

Se Teste 3 funcionar mas JS não: **Problema de RLS ou Transformação**
→ Adicione bypass temporário ou revise policies

---

## 🆘 Comandos SQL para Revisar RLS

```sql
-- Ver se RLS está ativo
SELECT tablename, rowsecurity
FROM pg_tables
WHERE tablename = 'applications';

-- Ver policies ativas
SELECT * FROM pg_policies
WHERE tablename = 'applications';

-- Ver detalhes das policies
SELECT schemaname, tablename, policyname, permissive, roles, qual, with_check
FROM pg_policies
WHERE tablename = 'applications';
```

Se as policies estão muito restritivas, pode estar bloqueando UPDATE de JSONB.

---

## 🚀 Próxima Ação

1. Execute Teste 1 no console
2. Verifique se tem erro de RLS
3. Se tiver, mande resultado aqui
4. Se não, execute Teste 2 e 3
