# 🔍 Descobrir Valores Corretos de Lifestyle

Execute este SQL **PRIMEIRO** para ver quais valores reais existem:

```sql
-- Ver todos os valores únicos de lifestyle dos adotantes
SELECT DISTINCT lifestyle FROM adopters;

-- Ver todos os valores únicos de energy dos pets
SELECT DISTINCT energy FROM pets;
```

Copie e cole isso no SQL Editor do Supabase e clique RUN.

Você verá algo como:

```
lifestyle
───────────
very_active
active
sedentary
```

**Me avisa quais são os valores exatos que aparecerem!** 👆

Aí eu corrijo o SQL com os valores corretos.
