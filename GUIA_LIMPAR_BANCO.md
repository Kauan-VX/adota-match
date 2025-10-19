# 🧹 Guia: Limpar Banco de Dados - Pets e Applications

## ⚠️ AVISO IMPORTANTE

Este procedimento **DELETA PERMANENTEMENTE** todos os pets e candidaturas do banco!

- ❌ Não pode ser desfeito (a menos que tenha backup)
- ❌ Todos os registros serão perdidos
- ✅ Use apenas se tiver certeza!

---

## 🎯 O Que Será Deletado

### Tabela: `pets`

- ✂️ Todos os pets registrados
- ✂️ Todas as fotos/URLs associadas
- ✂️ Histórico completo

### Tabela: `applications`

- ✂️ Todas as candidaturas de adoção
- ✂️ Todos os status (pending, approved, rejected)
- ✂️ Histórico completo

### Não Será Deletado

- ✅ Instituições (institutions)
- ✅ Usuários (auth.users)
- ✅ Perfiles (profiles)
- ✅ Denúncias/Reports (se houver)

---

## 📋 Passo-a-Passo

### Passo 1: Backup (OPCIONAL MAS RECOMENDADO)

Se quer manter os dados, faça backup primeiro:

```bash
# Na sua máquina local
supabase db pull --linked

# Isso cria um arquivo SQL de backup
```

---

### Passo 2: Abrir Supabase Console

1. Acesse: https://app.supabase.com/
2. Selecione seu projeto: `zcuuogfjcttxwkwerhwb`
3. Menu lateral → **SQL Editor**
4. Clique em **New Query** (ou crie uma nova aba)

---

### Passo 3: Copiar e Colar o Script

**Arquivo:** `LIMPAR_BANCO_PETS_APPLICATIONS.sql`

```sql
-- Delete applications (candidaturas)
DELETE FROM public.applications;

-- Delete pets
DELETE FROM public.pets;

-- Reset sequences (IDs)
ALTER SEQUENCE public.applications_id_seq RESTART WITH 1;
ALTER SEQUENCE public.pets_id_seq RESTART WITH 1;

-- Verify
SELECT
  (SELECT COUNT(*) FROM public.pets) as total_pets,
  (SELECT COUNT(*) FROM public.applications) as total_applications;
```

---

### Passo 4: Executar

No SQL Editor do Supabase:

1. Cole o script
2. Clique em **Run** (ou Ctrl+Enter)
3. Espere completar

**Resultado esperado:**

```
total_pets | total_applications
0          | 0
```

---

## ✅ Verificações Após Limpeza

### Verificar se deletou tudo

```sql
-- Pets restantes
SELECT COUNT(*) FROM public.pets;
-- Resultado: 0

-- Applications restantes
SELECT COUNT(*) FROM public.applications;
-- Resultado: 0
```

### Verificar status das tabelas

```sql
-- Ver estrutura mantida
SELECT
  tablename,
  (SELECT COUNT(*) FROM public.pets) as pets,
  (SELECT COUNT(*) FROM public.applications) as applications
FROM pg_tables
WHERE schemaname = 'public'
  AND (tablename = 'pets' OR tablename = 'applications');
```

---

## 🚀 O Que Fazer Depois

### Opção A: Inserir Dados de Teste

Após limpar, você pode inserir novos dados de teste:

```sql
-- Arquivo: INSERIR_DADOS_TESTE.sql
-- Execute para popular com dados de teste
```

### Opção B: Deixar Vazio

Se quer deixar o banco vazio:

- ✅ Pronto! Banco limpo.
- ✅ App mostrará "Nenhum pet" / "Sem candidaturas"

### Opção C: Inserir Dados Reais Manualmente

Adicione pets via UI da aplicação (se implementado)

---

## 🔍 Troubleshooting

### Problema: "Permission denied" ao deletar

```
Causa: RLS (Row Level Security) está ativo
Solução: Desabilitar RLS antes de deletar

-- No SQL Editor do Supabase:
ALTER TABLE public.applications DISABLE ROW LEVEL SECURITY;
ALTER TABLE public.pets DISABLE ROW LEVEL SECURITY;

-- Agora execute o DELETE
DELETE FROM public.applications;
DELETE FROM public.pets;

-- Reabilitar RLS após
ALTER TABLE public.applications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.pets ENABLE ROW LEVEL SECURITY;
```

### Problema: "Sequence does not exist"

```
Causa: Tabelas usam UUID em vez de SERIAL
Solução: Remova as linhas de ALTER SEQUENCE
```

### Problema: Não consigo acessar SQL Editor

```
Solução:
1. Verifique se está logado em app.supabase.com
2. Selecione o projeto correto
3. Menu lateral → SQL Editor
4. Se ainda não funcionar, reinicie o navegador
```

---

## 📊 Comparação: Antes vs Depois

### ANTES (com dados)

```sql
SELECT COUNT(*) FROM public.pets;
-- 4 (Rex, Luna, Miau, Bolt)

SELECT COUNT(*) FROM public.applications;
-- 5 (candidaturas)
```

### DEPOIS (limpo)

```sql
SELECT COUNT(*) FROM public.pets;
-- 0

SELECT COUNT(*) FROM public.applications;
-- 0
```

---

## ⚡ Quick Clean (Uma Linha)

Se quer fazer tudo de uma vez:

```sql
DELETE FROM public.applications; DELETE FROM public.pets; SELECT COUNT(*) FROM public.pets, COUNT(*) FROM public.applications;
```

---

## 🔐 Segurança

### Recomendações

- ✅ Fazer backup antes (supabase db pull --linked)
- ✅ Testar em environment de desenvolvimento primeiro
- ✅ Nunca rodar em PRODUCTION sem estar 100% certo
- ✅ Se há dúvida, pedir confirmação a outro dev

### Precauções

- ⚠️ Este script NÃO PDE ser desfeito com Ctrl+Z
- ⚠️ Certifique-se de que NÃO há dados importantes
- ⚠️ Se é PRODUCTION, FAÇA BACKUP PRIMEIRO

---

## 📝 Confirmação

Você está seguro de que quer executar?

Sim? Então:

1. ✅ Faça backup (se quiser ser seguro)
2. ✅ Copie o script
3. ✅ Cole no Supabase SQL Editor
4. ✅ Execute
5. ✅ VeriFique o resultado

Pronto! Banco limpo! 🎉

---

**Versão:** 1.0  
**Data:** 19 de outubro de 2025  
**Status:** ✅ Pronto para executar
