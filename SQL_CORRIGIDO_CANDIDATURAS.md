# ✅ SQL Corrigido para Atualizar Candidaturas

Execute este SQL no **Supabase SQL Editor**:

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
          WHEN ad.lifestyle = 'muito-ativo' AND p.energy IN ('alta') THEN 100
          WHEN ad.lifestyle IN ('muito-ativo', 'ativo') AND p.energy IN ('media') THEN 75
          WHEN ad.lifestyle = 'sedentario' AND p.energy IN ('baixa') THEN 100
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

## 🚀 **Como executar:**

1. **Vá para:** https://supabase.com/dashboard
2. **Selecione seu projeto**
3. **Clique em "SQL Editor"** (menu esquerdo)
4. **Clique em "New query"**
5. **Cole o SQL acima** (Ctrl+V)
6. **Clique em "RUN"** ou pressione **Ctrl+Enter**
7. **Aguarde** a execução
8. **Você verá:** `"X rows updated"` ✅

---

## ✅ **Depois:**

- Recarregue o navegador (F5)
- Vá para "Minhas Candidaturas"
- **Score DEVE estar correto agora!** 🎉

---

**Valores corrigidos:**

- ✅ `lifestyle`: `sedentario`, `moderado`, `ativo`, `muito-ativo`
- ✅ `energy`: `baixa`, `alta`
