# 🚀 Guia de Deploy Final - Sistema Adopt Spark

## Status Atual: ✅ Código 100% Pronto

Todas as implementações estão **completas**. Só falta aplicar no banco de dados!

---

## 📋 Checklist de Deploy (6 Passos)

### 1️⃣ Aplicar Migration de Raças ✨ [CORRIGIDA]

**Arquivo**: `supabase/migrations/20251011_create_breeds_table.sql`

**O que faz:**

- Cria tabela `breeds` com 25 campos científicos
- Insere 16 raças pré-cadastradas (11 cães + 5 gatos)
- Adiciona campos `breed_id`, `socialization_level`, etc. na tabela `pets`
- Cria índices para performance

**⚠️ Correções aplicadas:**

- ✅ Todos os índices agora usam `IF NOT EXISTS`
- ✅ Constraint UNIQUE em `(name, species)`
- ✅ INSERT usa `ON CONFLICT DO NOTHING` (evita duplicação)

**Como executar:**

```sql
-- 1. Acesse: Supabase Dashboard > SQL Editor
-- 2. Copie TODO o conteúdo do arquivo 20251011_create_breeds_table.sql
-- 3. Cole e clique em "RUN"
-- 4. Aguarde confirmação de sucesso
```

**Resultado esperado:**

```
Success. No rows returned
```

---

### 2️⃣ Aplicar Migration de Adoção

**Arquivo**: `supabase/migrations/20251011_adoption_system.sql`

**O que faz:**

- Adiciona campos `adopted`, `adopted_at`, `adopted_by` na tabela `pets`
- Cria função `auto_reject_other_applications()` (trigger automático)
- Quando aprovação acontece:
  - ✅ Pet marcado como adotado
  - ✅ Outras candidaturas rejeitadas automaticamente
  - ✅ Pet fica indisponível

**Como executar:**

```sql
-- 1. Supabase Dashboard > SQL Editor
-- 2. Copie TODO o conteúdo do arquivo 20251011_adoption_system.sql
-- 3. Cole e clique em "RUN"
```

---

### 3️⃣ Deploy da Edge Function de IA 🤖

**Arquivo**: `supabase/functions/complete-breed-info/index.ts`

**O que faz:**

- Recebe: `{ breedName: "Labrador", species: "dog" }`
- Chama OpenAI GPT-4o-mini
- Retorna: **25 campos científicos** sobre a raça

**Como fazer deploy:**

#### Opção A: Via CLI (Recomendado)

```bash
# 1. Instalar Supabase CLI (se ainda não tiver)
npm install -g supabase

# 2. Login no Supabase
supabase login

# 3. Link com seu projeto
supabase link --project-ref SEU_PROJECT_ID

# 4. Deploy da função
cd supabase
supabase functions deploy complete-breed-info --no-verify-jwt

# 5. Verificar deploy
supabase functions list
```

#### Opção B: Via Dashboard

```
1. Compacte a pasta: supabase/functions/complete-breed-info/
2. Acesse: Dashboard > Edge Functions > Upload Function
3. Faça upload do .zip
4. Configure: --no-verify-jwt
```

**⚠️ Importante:**

- A flag `--no-verify-jwt` permite chamadas do frontend sem token JWT
- Alternativa: Configurar autenticação se preferir mais segurança

---

### 4️⃣ Configurar API Key da OpenAI 🔑

**Onde obter a chave:**

1. Acesse: https://platform.openai.com/api-keys
2. Crie uma nova API key
3. Copie a chave (começa com `sk-...`)

**Como configurar no Supabase:**

```
1. Supabase Dashboard
2. Project Settings (ícone de engrenagem)
3. Edge Functions > Secrets
4. Add new secret:
   - Name: OPENAI_API_KEY
   - Value: sk-proj-...
5. Save
```

**💰 Custos estimados:**

- Por raça criada: ~$0.0006 USD
- 1000 raças: ~$0.60 USD
- **Extremamente econômico!**

---

### 5️⃣ Testar Geração de Raça com IA 🧪

**Passo a passo:**

1. **Login como Admin**

   ```
   Email: admin@teste.com
   Senha: (sua senha de admin)
   ```

2. **Acessar aba "Raças"**

   - Clicar em "Nova Raça"

3. **Preencher apenas 2 campos:**

   - Nome: `Golden Retriever`
   - Espécie: `🐕 Cão`

4. **Clicar "✨ Criar com IA"**

   - Ver toast: "🤖 IA Trabalhando..."
   - Aguardar 2-3 segundos
   - Ver spinner animado

5. **Verificar resultado:**

   - Toast: "✨ Raça criada com IA!"
   - Raça aparece na tabela com:
     - ✅ Porte: Grande
     - ✅ Energia: Alta
     - ✅ Bom com crianças: Sim
     - ✅ Apartamento: Não

6. **Clicar no ícone de edição (👁️)**
   - Verificar que TODOS os 25 campos foram preenchidos:
     - Propósito histórico
     - Temperamento (5 traços)
     - Peso, expectativa de vida
     - Dicas de cuidado
     - Curiosidades

**✅ Teste passou se:**

- IA gerou informações em 2-3 segundos
- Todos os campos estão preenchidos com dados relevantes
- Informações fazem sentido para a raça

---

### 6️⃣ Testar Sistema Completo de Adoção

#### A) Testar Select de Raças (Instituição)

1. **Login como Instituição**
2. **Dashboard > Cadastrar Novo Pet**
3. **Verificar campo "Raça":**

   - É um dropdown? ✅
   - Mostra as raças cadastradas? ✅
   - Tem "Golden Retriever" (se criou no passo 5)? ✅

4. **Criar um pet:**

   - Nome: `Thor`
   - Espécie: Cão
   - Raça: `Golden Retriever` (selecionar)
   - Preencher outros campos
   - Salvar

5. **Verificar:**
   - Pet criado com sucesso? ✅
   - Campo `breed_id` preenchido no banco? ✅

#### B) Testar Match com IA

1. **Login como Adotante**
2. **Ver pets disponíveis**
3. **Clicar em "Thor"**
4. **Verificar análise de match:**

   - Menciona características da raça? ✅
   - Exemplo: _"Golden Retrievers são conhecidos por seu temperamento gentil e amigável..."_
   - Score de compatibilidade aparece? ✅

5. **Aplicar para adoção**

#### C) Testar Aprovação e Auto-Rejeição

**Cenário:** 2 adotantes aplicam para o mesmo pet

1. **Criar 2 candidaturas para "Thor":**

   - Adotante A: Aplicar
   - Adotante B: Aplicar

2. **Login como Instituição**
3. **Dashboard > Candidaturas**
4. **Aprovar candidatura do Adotante A**

5. **Verificar automações:**

   - ✅ Pet "Thor" marcado como adotado
   - ✅ Pet "Thor" não aparece mais em disponíveis
   - ✅ Candidatura de Adotante B automaticamente rejeitada

6. **Verificar notificações:**

   **Login como Adotante A:**

   - Notificação: _"🎉 Parabéns! Sua adoção de Thor foi aprovada!"_

   **Login como Adotante B:**

   - Notificação: _"Infelizmente Thor já encontrou um lar. Não desanime! Temos outros pets incríveis esperando por você. ❤️"_

**✅ Teste passou se:**

- Aprovação marca pet como adotado
- Outras candidaturas rejeitadas automaticamente
- Notificações enviadas para ambos (aprovado e rejeitados)
- Mensagem empática para rejeitados

---

## 🐛 Troubleshooting

### Erro: "relation idx_breeds_species already exists"

**Solução:** ✅ JÁ CORRIGIDO! Use a versão atualizada do arquivo com `IF NOT EXISTS`

### Erro ao criar raça: "Erro ao gerar informações com IA"

**Causas possíveis:**

1. OPENAI_API_KEY não configurada → Ver passo 4
2. Edge function não deployada → Ver passo 3
3. Chave OpenAI inválida → Verificar em platform.openai.com

### Raça criada mas campos vazios

**Causa:** Edge function não está sendo chamada
**Debug:**

```javascript
// Abrir console do navegador (F12)
// Ver se aparece erro na chamada:
supabase.functions.invoke('complete-breed-info', ...)
```

### Select de raças não aparece

**Causa:** Migration não aplicada
**Solução:** Executar passo 1

### Auto-rejeição não funciona

**Causa:** Trigger não criado
**Solução:** Executar passo 2

---

## 📊 Validação Final

Execute esta query no SQL Editor para verificar tudo:

```sql
-- 1. Verificar tabela breeds existe e tem raças
SELECT COUNT(*) as total_racas FROM public.breeds;
-- Esperado: 16 (ou mais se criou com IA)

-- 2. Verificar campos em pets
SELECT column_name
FROM information_schema.columns
WHERE table_name = 'pets'
  AND column_name IN ('breed_id', 'adopted', 'adopted_at', 'adopted_by');
-- Esperado: 4 linhas

-- 3. Verificar trigger existe
SELECT tgname
FROM pg_trigger
WHERE tgname = 'trigger_auto_reject_applications';
-- Esperado: 1 linha

-- 4. Verificar edge function (via dashboard)
-- Dashboard > Edge Functions > Ver se "complete-breed-info" está listada
```

---

## ✅ Sistema 100% Funcional Quando:

- [ ] 16+ raças cadastradas no banco
- [ ] Edge function `complete-breed-info` deployada
- [ ] OPENAI_API_KEY configurada
- [ ] Criar raça via IA funciona (2-3 segundos)
- [ ] Select de raças aparece no cadastro de pet
- [ ] Match menciona características da raça
- [ ] Aprovação auto-rejeita outras candidaturas
- [ ] Notificações enviadas corretamente

---

## 📞 Suporte

**Documentação completa:**

- `IMPLEMENTACAO.md` - Detalhes técnicos
- `RESUMO_FINAL.md` - Visão geral do sistema
- `RACAS_COM_IA.md` - Sistema de IA em detalhes
- `GUIA_RAPIDO.md` - Este arquivo

**Arquivos de código:**

- Backend IA: `supabase/functions/complete-breed-info/index.ts`
- Frontend CRUD: `src/pages/dashboard/AdminDashboard.tsx`
- Hook raças: `src/hooks/use-breeds.ts`
- Match IA: `supabase/functions/calculate-match/index.ts`

---

**Criado em:** 11/10/2025  
**Versão:** 2.0 (com IA)  
**Status:** ✅ Pronto para produção  
**Próximo passo:** Executar migrations! 🚀
