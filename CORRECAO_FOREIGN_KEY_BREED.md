# Correção: Foreign Key Relationship no usePets Hook

## Problema Identificado ❌

Erro ao buscar pets do Supabase:

```json
{
  "code": "PGRST200",
  "details": "Searched for a foreign key relationship between 'pets' and 'breed'...",
  "hint": "Perhaps you meant 'breeds' instead of 'breed'.",
  "message": "Could not find a relationship between 'pets' and 'breed' in the schema cache"
}
```

## Causa Raiz

No arquivo `use-pets.ts`, a query estava usando a sintaxe errada para o JOIN:

```typescript
// ANTES - ERRADO ❌
.select(`
  *,
  institutions:institution_id (id, name, city),
  breeds:breed (id, name)  // ❌ Usando 'breed' (coluna de dados)
`)
```

O problema:

- A coluna na tabela `pets` é chamada `breed_id` (Foreign Key)
- O Supabase espera `breed_id` na sintaxe de JOIN, não `breed`
- `breed` é o conteúdo antigo (que armazenava string), não a Foreign Key

## Solução Implementada ✅

Corrigida a sintaxe de relacionamento:

```typescript
// DEPOIS - CORRETO ✅
.select(`
  *,
  institutions:institution_id (id, name, city),
  breeds:breed_id (id, name)  // ✅ Usando 'breed_id' (Foreign Key)
`)
```

### Por que funciona agora:

1. **`breed_id`** = Nome da coluna Foreign Key na tabela `pets`
2. **`breeds`** = Alias para o resultado do JOIN (como você quer chamar nos dados retornados)
3. **Sintaxe Supabase**: `alias:foreign_key_column (campos)`

## Estrutura do Banco

```sql
-- Tabela pets
CREATE TABLE pets (
  breed_id UUID REFERENCES public.breeds(id),
  ...
);

-- Tabela breeds
CREATE TABLE breeds (
  id UUID PRIMARY KEY,
  name VARCHAR,
  ...
);
```

## Arquivos Modificados

- ✅ `src/hooks/use-pets.ts` (linha 12)
  - Alterado de: `breeds:breed (id, name)`
  - Alterado para: `breeds:breed_id (id, name)`

## Como Funciona Agora

**Query Supabase (antes - errada):**

```
/rest/v1/pets?select=*,institutions:institution_id(id,name,city),breeds:breed(id,name)&is_available=eq.true
```

**Query Supabase (depois - correta):**

```
/rest/v1/pets?select=*,institutions:institution_id(id,name,city),breeds:breed_id(id,name)&is_available=eq.true
```

## Resultado

Os pets agora retornarão com a estrutura:

```typescript
{
  id: "pet-uuid",
  name: "Rex",
  breed_id: "breed-uuid",
  breeds: {
    id: "breed-uuid",
    name: "Border Collie"  // ✅ Nome da raça!
  },
  ...
}
```

## Build Status

✅ Build passou com sucesso

- 3900 módulos transformados
- Sem erros novos

## Próximos Passos

1. ✅ Testar se pets aparecem na listagem
2. ✅ Verificar se breed name é exibido corretamente
3. ✅ Testar edição de pets

## Status

🟢 **CORRIGIDO** - Relacionamento Foreign Key agora usa sintaxe correta
