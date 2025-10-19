# 🔧 Solução: Erro "relation does not exist"

## 🔴 O Erro

```
ERROR:  42P01: relation "public.applications_id_seq" does not exist
```

## ✅ Causa

A tabela `applications` (e provavelmente `pets`) usa **UUID** como ID primário, não sequência SERIAL/BIGSERIAL.

### Diferenças

| Tipo      | Uso                          | Sequência       |
| --------- | ---------------------------- | --------------- |
| SERIAL    | IDs numéricos (1, 2, 3, ...) | Sim - `_id_seq` |
| BIGSERIAL | IDs numéricos grandes        | Sim - `_id_seq` |
| UUID      | IDs únicos (a1b2c3...)       | **Não existe!** |

---

## ✅ A Solução

O script foi corrigido. As linhas de sequência foram comentadas:

```sql
-- Resetar sequências de ID (apenas se usar serial/bigserial)
-- ALTER SEQUENCE public.applications_id_seq RESTART WITH 1;
-- ALTER SEQUENCE public.pets_id_seq RESTART WITH 1;
```

---

## 🚀 Script Corrigido

```sql
-- Limpar applications
DELETE FROM public.applications;

-- Limpar pets
DELETE FROM public.pets;

-- Pronto! (sem ALTER SEQUENCE)
```

---

## ✅ Execute Agora

No Supabase SQL Editor:

```sql
DELETE FROM public.applications;
DELETE FROM public.pets;

-- Verificar resultado
SELECT
  (SELECT COUNT(*) FROM public.pets) as total_pets,
  (SELECT COUNT(*) FROM public.applications) as total_applications;
```

**Resultado esperado:**

```
total_pets | total_applications
0          | 0
```

---

## 🎓 Por Que Isso Aconteceu?

Quando você usa UUID:

- ✅ Sem sequência automática
- ✅ IDs gerados aleatoriamente
- ✅ Não precisa resetar

Quando você usa SERIAL:

- ✅ Com sequência automática
- ✅ IDs incrementados (1, 2, 3, ...)
- ✅ Precisa resetar sequência

Seu projeto usa UUID, então **não precisa de ALTER SEQUENCE**.

---

## ✨ Tudo Limpo!

Se o DELETE funcionou sem erros:

- ✅ Banco de dados limpo
- ✅ Todos os pets deletados
- ✅ Todas as candidaturas deletadas
- ✅ Pronto para usar de novo!

---

**Status:** ✅ Corrigido  
**Data:** 19 de outubro de 2025
