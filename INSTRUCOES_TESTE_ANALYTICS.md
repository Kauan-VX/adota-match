# 🧪 Instruções de Teste - Analytics com API Real

## ✅ Checklist Pré-Teste

Antes de começar, verifique:

- [ ] Node.js instalado
- [ ] NPM funcionando
- [ ] Projeto clonado e dependências instaladas
- [ ] Arquivo `.env` configurado com Supabase
- [ ] Terminal aberto na pasta do projeto

---

## 🚀 Teste 1: Build

```bash
# Limpar build anterior (opcional)
rm -rf dist/

# Executar build
npm run build

# Resultado esperado:
# ✓ 3900+ modules transformed
# ✓ 0 errors
# ✓ ~1,449 kB (413 kB gzipped)
```

**Se erro aparecer:**

```bash
❌ Erro: Property 'good_with_other_pets' not found
```

Este é um erro PRE-EXISTENTE não relacionado a nossa mudança.

---

## 🌐 Teste 2: Dev Server

```bash
# Iniciar dev server
npm run dev

# Resultado esperado:
# ✓ Vite v5.4.19 ready
# ✓ Local: http://localhost:8081/
```

**Se porta 8081 estiver em uso:**

```bash
# Vite automaticamente tentará 8082, 8083, etc.
# Verifique a URL no output do terminal
```

---

## 📊 Teste 3: Dados de Teste

### Opção A: Usar dados existentes no banco

Se já existem dados nas tabelas `applications`, `pets`, `institutions`:

- ✅ Os valores real aparecerão automaticamente

### Opção B: Inserir dados de teste

```sql
-- No Supabase Console → SQL Editor

-- Copie TODO o conteúdo de:
INSERIR_DADOS_TESTE.sql

-- Cole e execute
-- Resultado esperado:
-- institutions: 1
-- pets: 4
-- applications: 5
```

---

## 👀 Teste 4: Verificar UI

### Passo 1: Abrir no Navegador

```
URL: http://localhost:8081/
(ajuste a porta se necessário)
```

### Passo 2: Fazer Login

- Email: Sua conta admin
- Senha: Sua senha

### Passo 3: Navegar para Overview

```
Menu → Admin → Overview (ou principal)
```

### Passo 4: Verificar Valores

Procure pelos valores na tela:

```
┌─────────────────────────────────────────┐
│                                         │
│        🐾 [NÚMERO AQUI]                │ ← Deve ser > 0
│     Total de Pets Adotados              │
│                                         │
└─────────────────────────────────────────┘
```

**Resultado esperado:**

- ✅ Com dados de teste: Mostra `3`
- ✅ Com muitos dados: Mostra número real
- ❌ Nunca mais mostra `12,543` (valor antigo)

---

## 🔍 Teste 5: Monitorar Console

### Abrir Developer Tools

```
Windows/Linux: F12
Mac: Cmd + Option + I
```

### Ir para aba Console

```
DevTools → Console (segunda aba)
```

### Procurar por logs [Analytics]

```
[Analytics] Iniciando fetch de métricas...
[Analytics] Aplicações encontradas: 5
[Analytics] Pets encontrados: 4
[Analytics] Instituições encontradas: 1
[Analytics] Métricas calculadas: { ... }
```

**Interpretação:**

| Log                    | Significado          |
| ---------------------- | -------------------- |
| ✅ Logs aparecem       | Hook está rodando    |
| ✅ Aplicações > 0      | Tabela tem dados     |
| ✅ Métricas calculadas | Cálculos funcionando |
| ❌ Sem logs            | Hook não foi chamado |
| ❌ "Aplicações: 0"     | Tabela vazia         |

---

## 🧪 Teste 6: Testar com Diferentes Dados

### Cenário A: Banco Vazio

```bash
# Antes de executar SQL de teste
npm run dev
# Ir para Admin → Overview
# Resultado esperado:
# 🐾 0
# Taxa de Sucesso: 0%
# Adoções (Mês): 0
```

### Cenário B: Com Dados de Teste

```bash
# Executar INSERIR_DADOS_TESTE.sql no Supabase
# npm run dev
# Ir para Admin → Overview
# Resultado esperado:
# 🐾 3 (3 adoções aprovadas)
# Taxa de Sucesso: 60% (3 de 5)
# Adoções (Mês): 1 (3 / 6 meses)
```

### Cenário C: Simular Carregamento

```bash
# Abra DevTools
# Ir para Network tab
# Throttle: Slow 3G
# Recarregue a página
# Resultado esperado:
# Ver "..." aparecer nos valores por 2-3 segundos
```

---

## ✨ Teste 7: Verificar Loading State

### Abrir DevTools com Slow Network

```
DevTools → Network → Throttle → Slow 3G
```

### Recarregar Página

```
F5 ou Ctrl+R
```

### Observar Tela

```
Sequência esperada:
1. Primeiro: 🐾 ...
2. Depois 2s: 🐾 3
```

**Se não vir "...":**

- Pode ser que dados já estejam em cache
- Limpar cache: DevTools → Storage → Clear site data

---

## 🎯 Teste 8: Verificar Formatação

### Locale PT-BR

Se houver mais de 999 adoções:

```
Esperado: 1.234 (com ponto separador)
Não deve ser: 1234 (sem formatação)
```

Verificar em:

```
🐾 [NÚMERO COM PONTO SE > 999]
```

---

## 🚨 Teste 9: Detectar Problemas

### Problema: "Aplicações: 0" no Console

```
❌ [Analytics] Aplicações encontradas: 0

Causa: Tabela vazia ou sem permissão
Solução: Execute INSERIR_DADOS_TESTE.sql
```

### Problema: Valores ainda mostram "12,543"

```
❌ Vendo 12,543 em vez de valor real

Causa: Cache, ou mudança não foi ao ar
Solução:
1. Hard reload: Ctrl+Shift+R
2. Limpar cache: DevTools → Storage → Clear
3. Fechar e abrir navegador
```

### Problema: Valores mostram "0"

```
❌ Vendo 0 em vez de valor real

Causa: Tabela está realmente vazia
Solução: Execute INSERIR_DADOS_TESTE.sql
```

### Problema: Erro no Console

```
❌ Erro: "Cannot read property 'totalAdoptions' of undefined"

Causa: Hook não carregou dados
Solução:
1. Verificar conexão Supabase
2. Verificar RLS policies
3. Verificar se tabelas existem
```

---

## 📋 Checklist de Testes

### Fase 1: Build & Server

- [ ] `npm run build` passa sem erros
- [ ] `npm run dev` inicia sem erros
- [ ] Dev server rodando em http://localhost:8081/

### Fase 2: Login & Navegação

- [ ] Consegue fazer login
- [ ] Admin panel carrega
- [ ] Consegue navegar para Overview

### Fase 3: Valores Dinâmicos

- [ ] Valor 12,543 NÃO aparece mais
- [ ] Valores dinâmicos aparecem (variáveis)
- [ ] Com dados de teste: mostra 3, 60%, 1, etc

### Fase 4: Loading States

- [ ] Mostra "..." enquanto carrega
- [ ] Após 1-2s mostra valores reais
- [ ] Sem erro quando tabela vazia

### Fase 5: Console Logs

- [ ] Logs [Analytics] aparecem
- [ ] Contagens de registros aparecem
- [ ] Sem erros no console

### Fase 6: Diferentes Cenários

- [ ] Banco vazio: mostra 0
- [ ] Dados de teste: mostra 3
- [ ] Formatação: números > 999 mostram com separador

---

## 🎉 Sucesso!

Se todos os testes passarem:

```
✅ Build OK
✅ Dev Server OK
✅ UI mostra valores reais
✅ Loading states funcionam
✅ Console sem erros
✅ Dados dinâmicos funcionando

PRONTO PARA COMMIT E DEPLOY! 🚀
```

---

## 📝 Próximos Passos

1. **Se tudo passou:**

   ```bash
   git add src/pages/dashboard/AdminDashboard.tsx
   git commit -m "🔧 Fix: Replace hardcoded analytics values with real API data"
   git push
   ```

2. **Se algo falhou:**
   - Verifique o Teste correspondente acima
   - Leia a seção "Detectar Problemas"
   - Reporte o erro com logs do console

---

**Versão:** 1.0  
**Data:** 19 de outubro de 2025  
**Tempo esperado:** ~15 minutos de testes  
**Status:** ✅ Pronto para testar
