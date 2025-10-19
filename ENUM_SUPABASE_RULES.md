# 📋 Regras de ENUM no Supabase - Tabela PETS

## Problema Encontrado

O campo `temperament` estava rejeitando o valor `"dominante"` com o erro:

```
"code": "22P02",
"message": "invalid input value for enum pet_temperament: \"dominante\""
```

Isso ocorre porque os campos da tabela `pets` usam tipos `ENUM` que só aceitam valores específicos predefinidos no banco de dados.

---

## ✅ Valores Válidos por Campo

### 1. **temperament** (pet_temperament)

**Arquivo:** `supabase/migrations/20251002122935_bc7c4a29-adaa-41ac-b7c9-ee328d188866.sql` (linha 5)

```sql
CREATE TYPE public.pet_temperament AS ENUM ('calmo', 'brincalhao', 'protetor', 'independente', 'sociavel');
```

**Valores aceitos:**

- ✅ `calmo` (não `dócil`)
- ✅ `brincalhao` (não `brincalhão`)
- ✅ `protetor` (não `dominante`, `alerta`)
- ✅ `independente`
- ✅ `sociavel` (não `sociável`)

**Quando enviar:**

- O campo `temperament` na inserção de pet DEVE ser um desses valores
- Exemplo correto: `"temperament": "calmo"`
- Exemplo errado: `"temperament": "dominante"` ❌

---

### 2. **size** (pet_size)

**Arquivo:** `supabase/migrations/20251002122935_bc7c4a29-adaa-41ac-b7c9-ee328d188866.sql` (linha 3)

```sql
CREATE TYPE public.pet_size AS ENUM ('pequeno', 'medio', 'grande');
```

**Valores aceitos:**

- ✅ `pequeno`
- ✅ `medio` (não `médio`)
- ✅ `grande`

**Status no formulário:** ✅ Já correto

---

### 3. **energy** (pet_energy)

**Arquivo:** `supabase/migrations/20251002122935_bc7c4a29-adaa-41ac-b7c9-ee328d188866.sql` (linha 4)

```sql
CREATE TYPE public.pet_energy AS ENUM ('baixa', 'media', 'alta');
```

**Valores aceitos:**

- ✅ `baixa`
- ✅ `media` (não `média`)
- ✅ `alta`

**Status no formulário:** ✅ Já correto

---

## 🔧 Correção Aplicada

### Frontend (InstitutionDashboard.tsx)

**Antes (ERRADO):**

```typescript
<SelectItem value="docil">Dócil</SelectItem>
<SelectItem value="timido">Tímido</SelectItem>
<SelectItem value="alerta">Alerta</SelectItem>
<SelectItem value="dominante">Dominante</SelectItem>
<SelectItem value="submisso">Submisso</SelectItem>
```

**Depois (CORRETO):**

```typescript
<SelectItem value="calmo">Calmo</SelectItem>
<SelectItem value="brincalhao">Brincalhão</SelectItem>
<SelectItem value="protetor">Protetor</SelectItem>
<SelectItem value="independente">Independente</SelectItem>
<SelectItem value="sociavel">Sociável</SelectItem>
```

---

## 📝 Teste Anterior que Falhou

O payload que foi enviado:

```json
{
  "temperament": "dominante" // ❌ INVÁLIDO
}
```

Erro retornado:

```json
{
  "code": "22P02",
  "message": "invalid input value for enum pet_temperament: \"dominante\""
}
```

**Por que falhou:** O ENUM `pet_temperament` não possui `"dominante"` na sua lista de valores válidos.

---

## ✅ Teste Correto Agora

Com a correção aplicada, o payload será:

```json
{
  "temperament": "calmo" // ✅ VÁLIDO
}
```

E será aceito sem erros! ✅

---

## 🎯 Resumo para Desenvolvedores

Quando trabalhar com a tabela `pets`:

| Campo         | Tipo            | Valores Válidos                                               | Notas          |
| ------------- | --------------- | ------------------------------------------------------------- | -------------- |
| `size`        | pet_size        | `pequeno`, `medio`, `grande`                                  | Sem acentuação |
| `energy`      | pet_energy      | `baixa`, `media`, `alta`                                      | Sem acentuação |
| `temperament` | pet_temperament | `calmo`, `brincalhao`, `protetor`, `independente`, `sociavel` | Sem acentuação |

**Dica:** Use sempre os valores **exatamente como definidos** (sem acentuação, sem espaços).

---

**Data:** 19 de outubro de 2025
**Status:** ✅ CORRIGIDO - Formulário atualizado com valores corretos
