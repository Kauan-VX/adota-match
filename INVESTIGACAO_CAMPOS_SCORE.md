# ⚠️ Corrigido: Quais Campos REALMENTE Impactam o Score

## Pergunta Original do Usuário:

> "Todos os campos do cadastro devem ser levados em consideração, todos, se não não faz sentido"

## ✅ RESPOSTA HONESTA:

**NÃO. Nem todos os campos impactam o score de 70%.**

Alguns campos são **informativos** apenas e não afetam o algoritmo de matching.

---

## 📊 Análise Completa dos Campos

### 1️⃣ CAMPOS QUE IMPACTAM DIRETAMENTE NO SCORE (Fórmula dos 5 Fatores)

Estes campos fazem parte da fórmula: `Score = (Space×0.25) + (Energy×0.20) + (Personality×0.25) + (Time×0.20) + (Budget×0.10)`

**Space (25%):**

- ✅ `home_type` (Apartamento/Casa/Sítio)
- ✅ `space_m2` (Tamanho em m²)
- ✅ `has_yard` (Tem quintal? - calculado automaticamente)

**Energy (20%):**

- ✅ `preferred_energy` (Checkboxes: Baixa/Média/Alta)
- ✅ `lifestyle` (Sedentário/Moderado/Ativo/Muito-ativo) ⚠️ NÃO pedido no form, hardcoded como "moderado"

**Personality (25%):**

- ✅ `preferred_personality` (Checkboxes múltiplos)
- ✅ `preferred_temperament` (Temperamento preferido - FALTA NO FORM!)

**Time (20%):**

- ✅ `hours_away_per_day` (Horas fora de casa)

**Budget (10%):**

- ✅ `budget` (Orçamento mensal)

---

### 2️⃣ CAMPOS QUE IMPACTAM COMO PENALIDADES/BÔNUS (Modificam o Score)

Estes campos **reduzem o score** se houver incompatibilidade:

**Penalidades Baseadas em Situação:**

- ✅ `has_kids` - Se true E pet não é bom com crianças: -20 a -25
- ✅ `has_other_pets` - Se true E pet não é bom com outros pets: -15 a -20

**Penalidades Baseadas em Tolerâncias (NOVOS CAMPOS):**

- ✅ `exercise_time_available` - Se < 1h E raça precisa intenso: -20
- ✅ `barking_tolerance` - Se baixa E raça late muito: -15
- ✅ `shedding_tolerance` - Se baixa E raça solta muito: -15

**Penalidades Baseadas em Ambiente:**

- ✅ `social_environment` - Se calmo E raça muito social: -5 (menor penalidade)

**Bônus:**

- ✅ `exercise_time_available` ≥ 2h + raça intensa: -10 (reduz penalidade)
- ✅ `shedding_tolerance` alta: -5 (reduz penalidade geral)

---

### 3️⃣ CAMPOS QUE NÃO IMPACTAM O SCORE (Informativos)

Estes campos **NÃO afetam** o algoritmo de matching:

**Dados Demográficos (não usados):**

- ❌ `has_elderly` (Tem idosos em casa?)
- ❌ `allergies` (Alguém tem alergia?)

**Dados de Infraestrutura (não usados):**

- ❌ `has_nearby_vet` (Veterinário próximo?)
- ❌ `has_pet_insurance` (Seguro de pet?)

**Dados Qualitativos (usados APENAS pela IA, não no score):**

- ❌ `adoption_reason` (Por que quer adotar?)

---

### 4️⃣ CAMPOS QUE FALTAM NO FORM MAS SÃO CRÍTICOS

**Campo OBRIGATÓRIO em `AdopterOnboarding` mas FALTANDO visualmente:**

```typescript
// No código:
preferred_temperament: []; // Faz parte do score (Personality +15)

// No form:
// NÃO TEM PASSO para selecionar temperamento preferido!
```

Este campo deveria estar no **PASSO 5 (Preferências)** mas está faltando!

---

## 📋 Tabela Completa e Honesta

| Campo                     | Aparece no Form? | Impacta Score? | Tipo                  | Impacto   |
| ------------------------- | ---------------- | -------------- | --------------------- | --------- |
| `home_type`               | ✅ PASSO 1       | ✅ SIM         | Fórmula (Space)       | 25%       |
| `space_m2`                | ✅ PASSO 1       | ✅ SIM         | Fórmula (Space)       | 25%       |
| `hours_away_per_day`      | ✅ PASSO 2       | ✅ SIM         | Fórmula (Time)        | 20%       |
| `budget`                  | ✅ PASSO 2       | ✅ SIM         | Fórmula (Budget)      | 10%       |
| `has_kids`                | ✅ PASSO 2       | ✅ SIM         | Penalidade            | -20 a -25 |
| `has_elderly`             | ✅ PASSO 2       | ❌ NÃO         | Informativo           | -         |
| `allergies`               | ✅ PASSO 2       | ❌ NÃO         | Informativo           | -         |
| `exercise_time_available` | ✅ PASSO 3       | ✅ SIM         | Penalidade            | -20 a -10 |
| `barking_tolerance`       | ✅ PASSO 3       | ✅ SIM         | Penalidade            | -15 a -8  |
| `shedding_tolerance`      | ✅ PASSO 3       | ✅ SIM         | Penalidade            | -15 a -8  |
| `has_nearby_vet`          | ✅ PASSO 3       | ❌ NÃO         | Informativo           | -         |
| `has_pet_insurance`       | ✅ PASSO 3       | ❌ NÃO         | Informativo           | -         |
| `adoption_reason`         | ✅ PASSO 4       | ❌ NÃO\*       | IA (GPT-4)            | -         |
| `social_environment`      | ✅ PASSO 4       | ✅ SIM         | Penalidade            | -10 a -5  |
| `preferred_energy`        | ✅ PASSO 5       | ✅ SIM         | Fórmula (Energy)      | 20%       |
| `preferred_personality`   | ✅ PASSO 5       | ✅ SIM         | Fórmula (Personality) | 25%       |
| `preferred_temperament`   | ❌ FALTA         | ✅ SIM\*       | Fórmula (Personality) | +15       |
| `lifestyle`               | ❌ FALTA         | ✅ SIM         | Fórmula (Energy)      | Bônus     |
| `experience_level`        | ❌ FALTA         | ✅ SIM         | Penalidade            | -30 a -10 |

**Legenda:**

- ✅ = Afeta score numérico (70%)
- ❌ = Não afeta score numérico
- ❌ NÃO\* = Não afeta score, mas usado pela IA
- ✅ SIM\* = Crítico mas faltando no form

---

## 🚨 PROBLEMAS ENCONTRADOS

### Problema 1: Campos FALTANDO no Form

**Campo:** `preferred_temperament`

- **Status:** Crítico para o score (Personality +15)
- **Localização:** Deveria estar no PASSO 5
- **Impacto:** Score pode estar errado se não preenchido

**Campo:** `lifestyle`

- **Status:** Crítico para o score (Energy bônus)
- **Localização:** Não está no form
- **Impacto:** Hardcoded como "moderado" para todos

**Campo:** `experience_level`

- **Status:** Crítico para penalidades (até -30)
- **Localização:** Não está no form
- **Impacto:** Hardcoded como "basica" para todos

### Problema 2: Campos Não Utilizados

**Campos que o usuário preenche mas o sistema ignora:**

- `has_elderly` (preenchido, nunca usado)
- `allergies` (preenchido, nunca usado)
- `has_nearby_vet` (preenchido, nunca usado)
- `has_pet_insurance` (preenchido, nunca usado)

---

## ✅ O QUE FAZER

### Curto Prazo (Fix Rápido)

Atualizar o form para incluir:

1. **PASSO 5:** Adicionar checkbox `preferred_temperament`

   ```
   Temperamento Preferido:
   ☐ Calmo
   ☐ Brincalhão
   ☐ Protetor
   ☐ Independente
   ☐ Afetuoso
   ☐ Sociável
   ```

2. **PASSO 1 ou 2:** Adicionar `lifestyle`

   ```
   Estilo de Vida:
   ☐ Sedentário
   ☐ Moderado
   ☐ Ativo
   ☐ Muito Ativo
   ```

3. **PASSO 3:** Adicionar `experience_level`
   ```
   Nível de Experiência com Pets:
   ☐ Nenhuma
   ☐ Básica
   ☐ Intermediária
   ☐ Avançada
   ```

### Longo Prazo (Melhorias)

1. **Remover campos não utilizados** ou implementar sua lógica
2. **Atualizar algoritmo** para usar `adoption_reason` no score (agora só IA)
3. **Documentar decisões** sobre cada campo

---

## 🎯 Resumo Final

| Aspecto                       | Realidade                    |
| ----------------------------- | ---------------------------- |
| **Total de campos**           | 20+                          |
| **Campos que impactam score** | ~14 ✅                       |
| **Campos informativos**       | ~4 ❌                        |
| **Campos faltando no form**   | 3 ⚠️                         |
| **Score é realmente justo?**  | Parcialmente (faltam campos) |

---

**Última atualização:** 19 de outubro de 2025
**Status:** ✅ Investigação Completa
**Recomendação:** Adicionar os 3 campos faltando ao form
