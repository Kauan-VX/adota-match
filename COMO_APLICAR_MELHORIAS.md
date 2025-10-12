# Como Aplicar as Melhorias

## Passo 1: Executar a Migration no Supabase

### Opção A: Via Supabase Dashboard

1. Acesse o [Supabase Dashboard](https://app.supabase.com)
2. Selecione seu projeto
3. Vá para **SQL Editor** no menu lateral
4. Clique em **New Query**
5. Copie e cole o conteúdo do arquivo `supabase/migrations/20251010_add_additional_questions_status.sql`
6. Clique em **Run** para executar

### Opção B: Via Supabase CLI

```bash
# Se você tem o Supabase CLI instalado
supabase db push
```

## Passo 2: Verificar se a Migration Foi Aplicada

Execute esta query no SQL Editor para verificar:

```sql
SELECT column_name, data_type
FROM information_schema.columns
WHERE table_name = 'applications'
AND column_name IN (
  'additional_questions_requested',
  'additional_questions_answered',
  'additional_questions_requested_at'
);
```

Você deve ver 3 linhas retornadas com as novas colunas.

## Passo 3: Testar o Sistema

### Testando como Instituição:

1. Faça login como instituição
2. Vá para "Candidaturas Recebidas"
3. Clique em "Solicitar Mais Info" em uma candidatura
4. Adicione algumas perguntas
5. Clique em "Enviar Perguntas"
6. Verifique se o badge "Aguardando informações" aparece

### Testando como Adotante:

1. Faça login como adotante (que tenha candidatura com perguntas)
2. Observe o contador de notificações na navbar
3. Vá para "Minhas Candidaturas"
4. Veja o badge "Perguntas pendentes"
5. Clique em "Responder"
6. Preencha as respostas
7. Clique em "Enviar Respostas"
8. Verifique se o badge muda para "Perguntas respondidas"

## Estrutura dos Dados

### Formato das Perguntas (JSONB)

```json
[
  {
    "id": "question_1",
    "question": "Você tem experiência com cães de grande porte?",
    "answer": ""
  },
  {
    "id": "question_2",
    "question": "Qual é sua disponibilidade para passear com o pet?",
    "answer": ""
  }
]
```

### Formato das Respostas (JSONB)

```json
[
  {
    "id": "question_1",
    "question": "Você tem experiência com cães de grande porte?",
    "answer": "Sim, já tive 2 cães de grande porte anteriormente."
  },
  {
    "id": "question_2",
    "question": "Qual é sua disponibilidade para passear com o pet?",
    "answer": "Posso passear 2 vezes ao dia, de manhã e à noite."
  }
]
```

## Troubleshooting

### Erro: "Column already exists"

Se você receber este erro, significa que a migration já foi aplicada. Você pode ignorar ou verificar se os campos existem:

```sql
SELECT * FROM information_schema.columns
WHERE table_name = 'applications';
```

### Notificações não aparecem

1. Verifique se o hook `useNotifications` está importado
2. Confirme que a tabela `notifications` tem permissões RLS corretas
3. Verifique o console do navegador para erros

### Badge não atualiza

1. Recarregue a página (F5)
2. Verifique se os campos foram salvos no banco:

```sql
SELECT
  id,
  additional_questions_requested,
  additional_questions_answered,
  additional_questions
FROM applications
WHERE additional_questions_requested = true;
```

## Recursos Adicionais

- [Documentação Supabase - Migrations](https://supabase.com/docs/guides/cli/local-development#database-migrations)
- [Documentação Supabase - JSONB](https://supabase.com/docs/guides/database/json)
- [Arquivo de melhorias detalhadas](./MELHORIAS_PERGUNTAS_ADICIONAIS.md)
