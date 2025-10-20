# 🔍 Debug Completo: Fluxo de Respostas a Perguntas Adicionais

## Objetivo

Rastrear onde as respostas estão sendo perdidas no fluxo: Adotante → DB → Instituição

---

## 📍 Passo 1: Adotante Responde (AdopterDashboard.tsx)

**Abra F12 → Console e procure por:**

```
✅ "Respostas salvas com sucesso no DB!"
📝 "Respostas enviadas:" [Array com perguntas e respostas]
✅ "Refetch concluído. Applications:" [Array de applications]
```

### O que significa cada log:

- ✅ Primeira mensagem = Respostas foram salvas no Supabase
- 📝 Segunda mensagem = Formato das respostas (deve ter `question` e `answer`)
- ✅ Terceira mensagem = Hook refetch completou

### Se não aparecer:

```
❌ "Erro ao enviar respostas:"
```

= Problema ao salvar no DB (check permissões RLS)

---

## 📍 Passo 2: Hook Busca os Dados (use-applications.ts)

**Quando a instituição abre o painel, abra F12 → Console:**

```
📊 "Raw applications data:" [Array bruto do DB]
🔍 "Verificar additional_questions:" [Array com detalhes]
  └─ {
      id: "app-id",
      additional_questions_answered: true/false,
      additional_questions_count: X,
      additional_questions_sample: { question, answer }
    }
```

### O que verificar:

- `additional_questions_answered` deve ser **true** após responder
- `additional_questions_count` deve ser > 0 (quantidade de perguntas)
- `additional_questions_sample` deve ter `{ question, answer }` (não vazio)

### Se tiver problemas:

```
❌ additional_questions_count: 0
   = Respostas não foram salvas no DB

❌ additional_questions_sample: undefined
   = Array está vazio ou nulo

❌ additional_questions_answered: false
   = Flag não foi atualizado
```

---

## 📍 Passo 3: Instituição Abre as Respostas

**Quando instituição clica em "Ver Respostas", abra F12:**

```
Network Tab:
  GET /rest/v1/applications?... → 200 OK
  └─ Response contém additional_questions: [...]
```

**Console Tab:**

```
✅ "Refetch concluído" ou "🔄 Iniciando refetch"
```

---

## 🔬 Teste Completo de Debug

### Passo 1: Adotante responde

1. Abra F12 (Developer Tools)
2. Vá para "Console"
3. Responda as perguntas e clique "Enviar"
4. Procure pelos logs:
   ```
   ✅ "Respostas salvas com sucesso no DB!"
   📝 "Respostas enviadas:"
   ```
5. Copie o array de respostas (clique nele para expandir)

### Passo 2: Verificar o que foi salvo

Abra o painel da instituição em outra aba:

1. F12 → Console
2. Procure por:
   ```
   📊 "Raw applications data:"
   ```
3. Expanda e procure pela candidatura
4. Verifique:
   - `additional_questions` tem o array?
   - Está com as respostas preenchidas?

### Passo 3: Verificar o que é exibido

1. Clique "Ver Respostas" no card
2. Modal abre
3. Procure no Console por logs do componente
4. Verifique se `selectedApplicationForAnswers` tem `additional_questions`

---

## 🚨 Checklist de Problemas

### Problema 1: Modal mostra "Ainda não respondida"

**Causas possíveis:**

```
1. Respostas não foram salvas
   └─ Solução: Ver Passo 1 do teste

2. Hook não está trazendo additional_questions
   └─ Solução: Ver Passo 2 do teste

3. Dados estão em cache
   └─ Solução: Fazer refetch ao abrir modal
```

### Problema 2: Console tem erros

**Erros comuns:**

```
❌ "ReferenceError: refetchApplications is not defined"
   → Deve estar desestruturado do hook

❌ "Cannot read property 'additional_questions' of undefined"
   → Aplicação não está sendo encontrada

❌ "Error fetching applications"
   → Problema na query do Supabase
```

### Problema 3: Refetch não atualiza

**Verificar:**

```
1. refetch() está async?
2. Está sendo await?
3. Hook retorna Promise?
```

---

## 📊 Estrutura de Dados Esperada

### Quando salva no DB (AdopterDashboard.tsx):

```typescript
{
  additional_questions: [
    {
      id: "q1",
      question: "Pergunta 1?",
      answer: "Resposta do adotante"
    },
    {
      id: "q2",
      question: "Pergunta 2?",
      answer: "Outra resposta"
    }
  ],
  additional_questions_answered: true
}
```

### Quando recupera do hook:

```typescript
{
  additional_questions: [...], // Mesmo array acima
  additional_questions_answered: true,
  additional_questions_requested: true
}
```

### Quando exibe no modal:

```typescript
modal.map((question) => (
  <div>
    <p>{question.question}</p>
    <p>{question.answer}</p> // ← Deve ter valor aqui
  </div>
));
```

---

## 🔧 Se Tudo Falhar

1. **Limpar cache do navegador:**

   - Ctrl+Shift+Del → Limpar tudo

2. **Verificar no Supabase diretamente:**

   - Abra Supabase
   - Vá para `applications` table
   - Procure pela candidatura
   - Verifique coluna `additional_questions`
   - Deve conter JSON com respostas

3. **Verificar RLS policies:**

   - Se houver erro de permissão
   - Check se `applications` table RLS permite SELECT/UPDATE

4. **Testar query manualmente:**
   - Abra browser console
   - Execute:
   ```javascript
   supabase
     .from("applications")
     .select("id, additional_questions, additional_questions_answered")
     .limit(1)
     .then((r) => console.log(r));
   ```

---

## 📝 Exemplo de Output Esperado

### Console do Adotante (após responder):

```
✅ Respostas salvas com sucesso no DB!
📝 Respostas enviadas: [
  { id: "q1", question: "Boa noite...", answer: "Sim, consigo cuidar bem" },
  { id: "q2", question: "Outra dúvida...", answer: "Tenho experiência com cães" }
]
🔄 Iniciando refetch das candidaturas...
✅ Refetch concluído. Applications: [...]
```

### Console da Instituição (ao abrir modal):

```
📊 Raw applications data: [...]
🔍 Verificar additional_questions: [
  {
    id: "app-123",
    additional_questions_answered: true,
    additional_questions_count: 2,
    additional_questions_sample: {
      id: "q1",
      question: "...",
      answer: "Sim, consigo cuidar bem"
    }
  }
]
```

### Modal deve exibir:

```
1. Pergunta:
   Boa noite, tudo bem? Ficamos felizes...

   Resposta:
   Sim, consigo cuidar bem

2. Pergunta:
   Outra dúvida seria em relação a atividades...

   Resposta:
   Tenho experiência com cães
```

---

## ✅ Quando Funcionar

Todos esses pontos devem estar completos:

- [ ] Adotante clica "Responder"
- [ ] Modal abre com perguntas
- [ ] Preenche as respostas
- [ ] Clica "Enviar"
- [ ] Console mostra: "✅ Respostas salvas com sucesso"
- [ ] Console mostra: "📝 Respostas enviadas:" com array
- [ ] Card atualiza para "Perguntas respondidas"
- [ ] Instituição recebe notificação
- [ ] Instituição clica notificação
- [ ] Console mostra: "🔍 Verificar additional_questions:"
- [ ] Modal da instituição abre
- [ ] Mostra pergunta com resposta preenchida
- [ ] ✅ NÃO mostra "Ainda não respondida"
