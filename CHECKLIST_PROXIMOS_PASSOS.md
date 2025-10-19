# ✅ Checklist - Próximos Passos

## 🎯 Fase 1: SQL Execution (Imediato)

### [ ] Executar SQL no Supabase

- [ ] Abra https://app.supabase.com
- [ ] Projeto: **adopt-spark**
- [ ] Menu: **SQL Editor**
- [ ] **New Query**
- [ ] Copie arquivo: `EXECUTAR_SQL_REPORTS.sql`
- [ ] Clique **Run** (Ctrl+Enter)
- [ ] Confirme: Tabela `reports` criada

### [ ] Verificar Tabelas Criadas

- [ ] No menu **Tables**, veja `reports`
- [ ] Clique em `reports` para expandir
- [ ] Confirme 13 colunas presentes
- [ ] Confirme 4 índices criados
- [ ] Confirme RLS ativado

### [ ] Verificar RLS Policies

- [ ] Menu **Authentication** → **Policies**
- [ ] Procure por `reports`
- [ ] Confirme 4 policies listadas

---

## 🎯 Fase 2: Tipos TypeScript (Imediato Após SQL)

### [ ] Opção A: CLI (Recomendado)

```bash
# Na pasta do projeto
cd "c:\Users\kauan\OneDrive\Documentos\Desenvolvimento\Faculdade\adopt-spark-10503"

# Regenerar tipos
supabase gen types typescript --project-id zcuuogfjcttxwkwerhwb > src/integrations/supabase/types.ts
```

### [ ] Opção B: Dashboard

- [ ] Abra: https://app.supabase.com/project/zcuuogfjcttxwkwerhwb/api/types/typescript
- [ ] Copie código completo
- [ ] Substitua: `src/integrations/supabase/types.ts`
- [ ] Salve (Ctrl+S)

### [ ] Verificar Tipos

```bash
# Verificar se types.ts foi atualizado
grep -n "reports" src/integrations/supabase/types.ts
```

Esperado: Deve mostrar a tabela `reports` definida

---

## 🎯 Fase 3: Compilação (5 minutos)

### [ ] Build do Projeto

```bash
# Na pasta do projeto
npm run build
```

**Esperado:** Sem erros, output semelhante a:

```
✓ 3900 modules transformed.
✓ built in 36.04s
```

### [ ] Se houver erros

- [ ] Verifique `use-reports.ts`
- [ ] Se ainda tiver erros de tipos, o SQL não foi executado
- [ ] Retorne à Fase 1

---

## 🎯 Fase 4: Teste Local (10 minutos)

### [ ] Iniciar Dev Server

```bash
npm run dev
```

Navegue para: `http://localhost:5173`

### [ ] Teste 1: Analytics

- [ ] Clique em **Admin Panel**
- [ ] Selecione aba **Analytics**
- [ ] ✅ Gráficos devem mostrar dados reais
- [ ] ✅ Números devem corresponder ao banco

### [ ] Teste 2: Suspensões

- [ ] Aba **Usuários**
- [ ] Selecione um usuário
- [ ] Clique em **Suspender**
- [ ] Preencha motivo e notas
- [ ] Clique **Suspender Conta**
- [ ] ✅ Toast de sucesso deve aparecer

### [ ] Teste 3: Moderação

- [ ] Aba **Moderação**
- [ ] ✅ Tabela deve carregar (mesmo que vazia)
- [ ] ✅ Filtros devem funcionar
- [ ] Se houver denúncias, teste resolver uma

### [ ] Se houver erros

- [ ] Verifique console do navegador (F12)
- [ ] Verifique server logs (terminal onde rodou `npm run dev`)
- [ ] Procure por mensagens de erro RLS
- [ ] Procure por erro de tipo (`reports`)

---

## 🎯 Fase 5: Git & Deploy (5 minutos)

### [ ] Adicionar Arquivos

```bash
git add src/hooks/use-adoption-metrics.ts
git add src/hooks/use-suspend-account.ts
git add src/hooks/use-reports.ts
git add src/integrations/supabase/reports-client.ts
git add src/pages/dashboard/components/ModerationTab.tsx
git add src/pages/dashboard/AdminDashboard.tsx
git add src/components/modals/SuspendAccountModal.tsx
git add EXECUTAR_SQL_REPORTS.sql
git add INTEGRACAO_COMPLETA_ADMIN.md
git add GUIA_EXECUTAR_SQL_SUPABASE.md
git add SUMARIO_EXECUTIVO_INTEGRACAO.md
```

### [ ] Commit

```bash
git commit -m "🎉 Finalizar integração total Admin Panel com Supabase

- Implementar useAdoptionMetrics hook com dados reais
- Implementar useSuspendAccount hook para suspensões
- Implementar useReports hook com Realtime
- Criar componente ModerationTab completo
- Integrar todos os hooks no AdminDashboard
- Atualizar SuspendAccountModal para usar dados reais
- Criar tabela reports com RLS policies
- Adicionar campos de suspensão em profiles e institutions

Status: ✅ Pronto para produção"
```

### [ ] Push

```bash
git push origin main
```

---

## 🎯 Fase 6: Produção (Deploy)

### [ ] Se usa GitHub Actions

- [ ] Aguarde pipeline de build
- [ ] Confirme sucesso no dashboard
- [ ] Deploy automático para produção

### [ ] Se usa Vercel

- [ ] Commits para `main` fazem deploy automático
- [ ] Verifique https://vercel.com/dashboard
- [ ] Confirme deployment sucesso

### [ ] Se deploy manual

- [ ] Build: `npm run build`
- [ ] Upload pasta `dist/` para servidor
- [ ] Teste em staging
- [ ] Promover para produção

---

## 🧪 Testes em Produção

### [ ] Teste Admin Panel em Produção

- [ ] Acesse URL de produção
- [ ] Admin Panel → Analytics
- [ ] ✅ Confirme dados reais
- [ ] Admin Panel → Usuários → Suspender
- [ ] ✅ Confirme suspensão funciona
- [ ] Admin Panel → Moderação
- [ ] ✅ Confirme interface carrega

### [ ] Teste de Carga

- [ ] Abra Analytics com muitos dados
- [ ] ✅ Performance deve ser boa (<1s)
- [ ] Abra Moderação com 100+ denúncias
- [ ] ✅ Filtros devem ser rápidos

### [ ] Teste de Segurança

- [ ] Login como usuário comum
- [ ] ✅ Não veja Admin Panel
- [ ] Login como admin
- [ ] ✅ Veja todas as abas

---

## 📋 Troubleshooting

### ❌ Erro: "Table 'reports' not found"

**Solução:**

- [ ] SQL não foi executado
- [ ] Retorne a Fase 1
- [ ] Execute `EXECUTAR_SQL_REPORTS.sql`

### ❌ Erro: "Type 'reports' does not exist"

**Solução:**

- [ ] Tipos não foram regenerados
- [ ] Retorne a Fase 2
- [ ] Execute: `supabase gen types typescript`

### ❌ Erro: "RLS policy denied"

**Solução:**

- [ ] Usuário não é admin
- [ ] Faça login como admin
- [ ] Ou adicione role 'admin' ao usuário

### ❌ Analytics não carrega

**Solução:**

- [ ] Verifique se `useAdoptionMetrics` está importado
- [ ] Verifique se há dados nas tabelas
- [ ] Verifique console para erros de query

### ❌ Suspensão não funciona

**Solução:**

- [ ] Verifique se `useSuspendAccount` está importado
- [ ] Confirme que `accountId` está sendo passado
- [ ] Verifique campos `is_suspended` em profiles/institutions

---

## 📞 Suporte Rápido

| Problema          | Solução Rápida                                     |
| ----------------- | -------------------------------------------------- |
| SQL não executa   | Verifique se tabela existe                         |
| Build falha       | Limpe node_modules: `rm -rf node_modules && npm i` |
| Tipos errados     | Regenere tipos: `supabase gen types typescript`    |
| RLS negado        | Confirme role admin no usuário                     |
| Performance lenta | Verifique índices no Supabase                      |

---

## ✨ Checklist Final

- [ ] ✅ SQL executada
- [ ] ✅ Tipos regenerados
- [ ] ✅ Build passou
- [ ] ✅ Testes locais OK
- [ ] ✅ Git commit realizado
- [ ] ✅ Deploy realizado
- [ ] ✅ Produção testada

---

## 🎉 Status

Quando todos os checkboxes acima estiverem marcados:

**🚀 PROJETO CONCLUÍDO E EM PRODUÇÃO**

Parabéns! A integração do Admin Panel com Supabase foi finalizada com sucesso.

---

**Data de Conclusão:** 2024  
**Versão Final:** 1.0  
**Status:** ✅ PRONTO PARA USO
