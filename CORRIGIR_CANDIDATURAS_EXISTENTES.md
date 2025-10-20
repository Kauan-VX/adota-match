# 🔧 Corrigir Candidaturas Existentes com Score 0%

## 🚨 O Problema

As candidaturas criadas **ANTES** da correção têm `compatibility_score = NULL` ou `0`.

Você precisa recalcular os scores dessas candidaturas para que apareçam com o valor correto.

---

## ✅ Solução: Recalcular Scores

### Opção 1: Recalcular Automaticamente via SQL (RECOMENDADO)

Execute este SQL no **SQL Editor do Supabase**:

```sql
-- Atualizar todas as candidaturas com score = 0 ou NULL
-- Recalculando com base nos dados do adotante e do pet

WITH candidatura_scores AS (
  SELECT
    a.id,
    a.adopter_id,
    a.pet_id,
    -- Calcular score usando a mesma fórmula do frontend
    ROUND(
      (
        -- Space (25%)
        CASE
          WHEN ad.space_m2 >= 100 THEN 100
          WHEN ad.space_m2 >= 50 THEN 75
          WHEN ad.space_m2 >= 30 THEN 50
          ELSE 25
        END * 0.25
      ) +
      (
        -- Energy (20%)
        CASE
          WHEN ad.lifestyle = 'muito_ativo' AND p.energy IN ('alta', 'alta_energia', 'high') THEN 100
          WHEN ad.lifestyle IN ('muito_ativo', 'ativo') AND p.energy IN ('media', 'media_energia', 'medium') THEN 75
          WHEN ad.lifestyle = 'sedentario' AND p.energy IN ('baixa', 'baixa_energia', 'low') THEN 100
          ELSE 50
        END * 0.20
      ) +
      (
        -- Personality (25%)
        CASE
          WHEN ad.preferred_personality && p.personality THEN 100
          WHEN array_length(ad.preferred_personality, 1) > 0 THEN 50
          ELSE 25
        END * 0.25
      ) +
      (
        -- Time (20%)
        CASE
          WHEN ad.hours_away_per_day <= 4 THEN 100
          WHEN ad.hours_away_per_day <= 8 THEN 75
          ELSE 50
        END * 0.20
      ) +
      (
        -- Budget (10%)
        CASE
          WHEN ad.budget >= 1500 THEN 100
          WHEN ad.budget >= 800 THEN 75
          ELSE 50
        END * 0.10
      )
    )::INTEGER AS calculated_score
  FROM applications a
  INNER JOIN adopters ad ON a.adopter_id = ad.id
  INNER JOIN pets p ON a.pet_id = p.id
  WHERE a.compatibility_score IS NULL OR a.compatibility_score = 0
)
UPDATE applications
SET compatibility_score = candidatura_scores.calculated_score
FROM candidatura_scores
WHERE applications.id = candidatura_scores.id
AND (applications.compatibility_score IS NULL OR applications.compatibility_score = 0);
```

---

### Opção 2: Limpar e Recandidatar (Se houver poucas candidaturas)

Se houver **poucas candidaturas**, você pode:

1. **Deletar as candidaturas antigas** (com score 0):

```sql
DELETE FROM applications
WHERE compatibility_score IS NULL OR compatibility_score = 0;
```

2. **Adotantes se candidatam de novo** com a correção aplicada

---

### Opção 3: Deletar Tudo e Começar do Zero

Se quiser um banco completamente limpo:

```sql
-- CUIDADO: Isso deleta TODAS as candidaturas!
DELETE FROM applications;

-- Depois, adotantes se candidatam de novo com a fix aplicada
```

---

## 🎯 Como Executar no Supabase

1. **Vá para** [https://supabase.com/dashboard](https://supabase.com/dashboard)
2. **Selecione seu projeto**
3. **Clique em "SQL Editor"** (menu esquerdo)
4. **Clique em "New query"**
5. **Cole o SQL** acima (Opção 1 é melhor)
6. **Clique em "RUN"** (ou Ctrl+Enter)
7. **Aguarde** a execução
8. **Verá:** "X rows updated"

---

## 📊 Resultado Esperado

**Antes:**

- Candidaturas com `compatibility_score = NULL` ou `0`
- Exibindo como "0%" em todas as telas

**Depois:**

- Candidaturas com `compatibility_score` = valor correto (ex: 75)
- Exibindo como "75%" em todas as telas
- Badge correto: "Match Bom" (não mais "Match Baixo")

---

## ✅ Depois da Execução

1. **Recarregue o navegador** (F5)
2. **Limpe cache** (Ctrl+Shift+Delete)
3. **Vá para "Minhas Candidaturas"**
4. **Score DEVE estar correto** ✅
5. **Verifique no painel da instituição** → "Candidaturas Recebidas"
6. **Score DEVE estar correto** ✅

---

## 🆘 Se der erro

Se o SQL der erro:

- Pode ser que os nomes das colunas sejam ligeiramente diferentes
- Verifique a estrutura exata com:

```sql
SELECT * FROM applications LIMIT 1;
SELECT * FROM adopters LIMIT 1;
SELECT * FROM pets LIMIT 1;
```

Depois me avisa quais são as colunas exatas!

---

**Qual opção você prefere? 👆**

---

**Data:** 19 de outubro de 2025
