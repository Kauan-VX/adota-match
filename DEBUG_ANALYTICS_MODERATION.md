# 🔍 Guia de Debug - Analytics e Moderation

## Status Atual ✅

Todas as correções foram aplicadas:

### 1. ✅ Erro "supabaseKey is required"

- **Arquivo:** `reports-client.ts`
- **Solução:** Alterado para usar credenciais hardcoded (como em `client.ts`)
- **Status:** CORRIGIDO

### 2. ✅ Erro "[object Object]" na Moderation

- **Arquivo:** `ModerationTab.tsx` linha 148-151
- **Solução:** Adicionado type checking e JSON.stringify para erro
- **Status:** CORRIGIDO

### 3. 🔄 Analytics mostrando dados zerados

- **Arquivo:** `use-adoption-metrics.ts`
- **Solução Aplicada:**
  - Adicionados logs `[Analytics]` em pontos estratégicos
  - Adicionados dados de fallback estruturados quando erro ocorre
- **Status:** DEBUGGING EM PROGRESSO

---

## 📋 Próximos Passos - Por Ordem de Prioridade

### PASSO 1: Verificar Dados no Banco

**Objetivo:** Confirmar se existem dados nas tabelas para o hook usar

**Ação:**

1. Abra o Supabase: https://app.supabase.com/
2. Vá para: `zcuuogfjcttxwkwerhwb` → SQL Editor
3. Execute o arquivo: `INSERIR_DADOS_TESTE.sql`
   - Isso vai inserir 1 instituição, 4 pets e 5 aplicações de teste
4. Verifique se foi bem-sucedido

**Resultado esperado:**

```
institutions: 1
pets: 4
applications: 5
```

---

### PASSO 2: Testar Analytics com Dados

**Objetivo:** Verificar se o hook agora busca e exibe dados reais

**Ação:**

1. Abra o navegador: http://localhost:8081/
2. Faça login com sua conta
3. Vá para aba "Analytics" (Admin → Analytics)
4. Abra o DevTools: **F12**
5. Vá para aba **Console**
6. Procure por mensagens com prefixo `[Analytics]`

**Resultado esperado:**

```
[Analytics] Iniciando fetch de métricas...
[Analytics] Aplicações encontradas: 5
[Analytics] Pets encontrados: 4
[Analytics] Instituições encontradas: 1
[Analytics] Métricas calculadas: { ... }
```

**Se ver erro:**

```
[Analytics] Erro ao buscar applications: {...}
```

- Verifique RLS policies no Supabase
- Verifique se user_id está correto nas tabelas

---

### PASSO 3: Executar SQL para Reports

**Objetivo:** Criar a tabela de denúncias (reports) para Moderation

**Ação:**

1. Supabase → SQL Editor
2. Copie o conteúdo de: `EXECUTAR_SQL_REPORTS.sql`
3. Cole no editor e execute
4. Você verá:
   - CREATE TABLE reports
   - CREATE RLS POLICIES
   - CREATE FUNCTIONS

**Resultado esperado:**

- ✅ Sucesso: Nenhum erro

**Depois disso:**

- Regenere tipos TypeScript:

```bash
supabase gen types typescript --project-id zcuuogfjcttxwkwerhwb > src/integrations/supabase/types.ts
```

---

### PASSO 4: Testar Moderation Tab

**Objetivo:** Verificar se a aba de moderação carrega denúncias

**Ação:**

1. Abra o navegador: http://localhost:8081/
2. Vá para aba "Moderation"
3. Deve mostrar lista vazia (ou com denúncias se houver dados)
4. Abra DevTools → Console
5. Procure por erros

**Resultado esperado:**

- Se tabela criada com sucesso: Lista vazia ou "Nenhuma denúncia"
- Se erro: Mensagem clara do erro (não mais [object Object])

---

## 🛠️ Troubleshooting

### Problema: Analytics ainda mostrando zeros

**Checklist:**

- [ ] Você executou `INSERIR_DADOS_TESTE.sql`?
- [ ] Você vê `[Analytics]` logs no console?
- [ ] Se não vê os logs, há erro de JavaScript?
- [ ] A tabela `applications` realmente tem dados?

**Solução:**

1. Verifique no Supabase Table Editor:
   - Table: `applications`
   - Deve ter 5+ registros de teste
2. Se estiver vazio, execute `INSERIR_DADOS_TESTE.sql` novamente
3. Recarregue a página (F5 ou Ctrl+R)

---

### Problema: [object Object] ainda aparece

**Checklist:**

- [ ] Você fez refresh completo (Ctrl+Shift+R)?
- [ ] Cache está limpo?

**Solução:**

1. Limpar cache:
   - DevTools → Storage → Clear site data → Clear all
2. Hard reload: **Ctrl+Shift+R**
3. Tente novamente

---

### Problema: Logs [Analytics] não aparecem

**Checklist:**

- [ ] DevTools está aberto na aba Console?
- [ ] Você está logado na aplicação?
- [ ] Você clicou na aba Analytics?

**Solução:**

1. Verifique se não há erro na página
2. Tente: `console.log("teste")` no console para confirmar que está funcionando
3. Recarregue a página e monitore o console desde o início

---

## 📊 Dados de Teste Inseridos

Se você executou `INSERIR_DADOS_TESTE.sql`:

### Instituição

- ID: `inst-test-001`
- Nome: "Instituto de Proteção Animal - Teste"
- Cidade: São Paulo, SP

### Pets (4)

1. **Rex** - Cachorro Labrador, 3 anos, Grande
2. **Luna** - Cachorra Poodle, 2 anos, Pequena
3. **Miau** - Gata Persa, 1 ano, Média
4. **Bolt** - Cachorro Pastor Alemão, 4 anos, Grande

### Aplicações de Adoção (5)

- 3 aprovadas (6, 5 e 2 meses atrás)
- 1 pendente (3 meses atrás)
- 1 rejeitada (1 mês atrás)

---

## 🚀 Resumo da Implementação

### Arquivos Criados/Alterados

**Hooks (Novos):**

- ✅ `src/hooks/use-adoption-metrics.ts` - Com debugging logs e fallback data
- ✅ `src/hooks/use-suspend-account.ts`
- ✅ `src/hooks/use-reports.ts`

**Clients (Novos):**

- ✅ `src/integrations/reports-client.ts` - CORRIGIDO com credenciais hardcoded

**Componentes (Alterados):**

- ✅ `src/components/admin/AdminDashboard.tsx` - Integrado hooks
- ✅ `src/components/admin/SuspendAccountModal.tsx` - Integrado hook
- ✅ `src/components/admin/ModerationTab.tsx` - NOVO com error handling

**SQL (Novos):**

- ✅ `INSERIR_DADOS_TESTE.sql` - Dados para teste
- ✅ `EXECUTAR_SQL_REPORTS.sql` - Já existente, pronto para usar

---

## ✅ Checklist Final

- [ ] Build: `npm run build` (0 errors)
- [ ] Dev server: `npm run dev` (running)
- [ ] Dados inseridos: `INSERIR_DADOS_TESTE.sql` (executado)
- [ ] Console: `[Analytics]` logs aparecem
- [ ] Analytics: Mostra dados reais (não zeros)
- [ ] Moderation: Carrega sem erro [object Object]
- [ ] Reports table: `EXECUTAR_SQL_REPORTS.sql` (executado)
- [ ] Tipos regenerados: `supabase gen types...` (executado)

---

## 📞 Próximas Etapas

1. **Agora:** Execute `INSERIR_DADOS_TESTE.sql` no Supabase
2. **Depois:** Verifique console para logs `[Analytics]`
3. **Depois:** Execute `EXECUTAR_SQL_REPORTS.sql` para criar reports table
4. **Depois:** Regenere tipos TypeScript
5. **Depois:** Teste todas as funcionalidades
6. **Finally:** Commit e push do código

---

**Status Geral:** 🟡 Em Debug (aguardando dados no banco)
