# 🔧 Recomendações: Campos Faltando no Onboarding

## ⚠️ Achado: 3 Campos CRÍTICOS Faltando no Form

O usuário tem razão: **Nem todos os campos impactam o score**.

Mas alguns campos **DEVERIAM impactar** mas **estão faltando** no form onboarding!

---

## 🎯 Campos que FALTAM no AdopterOnboarding.tsx

### CAMPO 1: `preferred_temperament`

**Status:** ❌ CRÍTICO - Não aparece no form
**Impacto:** Adiciona +15 ao score de personalidade
**Localização:** Deveria estar no PASSO 5 (Preferências)
**Código Atual:**

```typescript
// No form, mas não salva preferred_temperament!
preferred_temperament: []; // Fica sempre vazio!
```

**O que deveria aparecer:**

```
PASSO 5 - Preferências
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

Temperamento Preferido do Pet:

☐ Calmo - Repousa/dorme bastante
☐ Brincalhão - Gosta de brincar
☐ Protetor - Protetor/alerta
☐ Independente - Não precisa estar junto
☐ Afetuoso - Busca carinho
☐ Sociável - Ama interagir

(Selecione um ou mais)
```

### CAMPO 2: `lifestyle`

**Status:** ❌ CRÍTICO - Não aparece no form
**Impacto:** Bônus/penalidade no score de energia (até +15 ou -10)
**Localização:** Deveria estar no PASSO 1 ou 2 (Moradia/Rotina)
**Código Atual:**

```typescript
// Hardcoded para todos os usuários!
lifestyle: "moderado" as const,
```

**O que deveria aparecer:**

```
PASSO 1 ou 2
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

Qual é seu Estilo de Vida?

◯ Sedentário - Pouco movimento, prefiro descanso
◯ Moderado - Atividades normais
◯ Ativo - Gosto de exercitar regularmente
◯ Muito Ativo - Pratico esportes, corridas, trilhas

Escolha um
```

**Por que importa:**

- Muito Ativo + Pet com Energia Alta = +15 bonus!
- Sedentário + Pet com Energia Alta = -10 penalidade!

### CAMPO 3: `experience_level`

**Status:** ❌ CRÍTICO - Não aparece no form
**Impacto:** Penalidade severa até -30 se inexperiente com raça avançada
**Localização:** Deveria estar no PASSO 3 (Cuidados)
**Código Atual:**

```typescript
// Hardcoded para todos os usuários!
experience_level: "basica" as const,
```

**O que deveria aparecer:**

```
PASSO 3 - Cuidados
━━━━━━━━━━━━━━━━━

Sua Experiência com Pets:

◯ Nenhuma - Nunca tive pet
◯ Básica - Tive pets simples
◯ Intermediária - Gerenciei treinamento
◯ Avançada - Tenho experiência com raças desafiadoras

Escolha um
```

**Por que importa:**

- Raça Avançada + Experiência "Nenhuma" = -30 penalidade!
- Penalidade reduz em -10 se experiência matches

---

## 📊 Impacto Atual (Sem os 3 Campos)

### Cenário Real Hoje:

**Dados Hardcoded:**

```
lifestyle = "moderado"  // Sempre!
experience_level = "basica"  // Sempre!
preferred_temperament = []  // Sempre vazio!
```

**Cenário 1: Usuário Muito Ativo + Raça Energia Alta**

```
Score que DEVERIA SER: 100% (muito-ativo + alta = +15 bônus)
Score REAL HOJE: 100% - 15 = 85% (perde 15% de bônus!)
```

**Cenário 2: Usuário com Avançada Experiência + Raça Avançada**

```
Score que DEVERIA SER: 100% (experiência matches = -10 redução penalidade)
Score REAL HOJE: 100% (nunca aplica o bônus)
```

**Cenário 3: Usuário Quer Pet Temperamento "Calmo"**

```
Score que DEVERIA SER: Pode ter +15 se temperamento combina
Score REAL HOJE: Nunca tem +15 (field vazio)
```

---

## ✅ RECOMENDAÇÃO: Adicionar os 3 Campos

### Solução Completa (1-2 horas de desenvolvimento):

**1. Editar `AdopterOnboarding.tsx`:**

```typescript
// Passo 1: Adicionar os 3 campos aos STEPS
const STEPS = [
  { id: 1, title: "Moradia", fields: ["homeType", "spaceM2"] },
  {
    id: 2,
    title: "Rotina & Orçamento",
    fields: [
      "hoursAwayPerDay",
      "budget",
      "hasKids",
      "hasElderly",
      "allergies",
      "lifestyle", // ✅ ADICIONAR
    ],
  },
  {
    id: 3,
    title: "Cuidados & Veterinário",
    fields: [
      "exerciseTimeAvailable",
      "barkingTolerance",
      "sheddingTolerance",
      "hasNearbyVet",
      "hasPetInsurance",
      "experienceLevel", // ✅ ADICIONAR
    ],
  },
  // ... resto
];
```

**2. Remover hardcodes no `onSubmit`:**

```typescript
// ANTES:
experience_level: "basica" as const,  // ❌ HARDCODED
lifestyle: "moderado" as const,       // ❌ HARDCODED

// DEPOIS:
experience_level: data.experienceLevel,  // ✅ DO FORM
lifestyle: data.lifestyle,               // ✅ DO FORM
```

**3. Atualizar `AdopterOnboarding` form fields:**

```typescript
// Para lifestyle (adicionar no PASSO 2):
<FormField
  control={form.control}
  name="lifestyle"
  render={({ field }) => (
    <FormItem>
      <FormLabel>Seu Estilo de Vida</FormLabel>
      <Select
        onValueChange={field.onChange}
        value={field.value}
      >
        <FormControl>
          <SelectTrigger>
            <SelectValue placeholder="Selecione" />
          </SelectTrigger>
        </FormControl>
        <SelectContent>
          <SelectItem value="sedentario">
            Sedentário - Pouco movimento
          </SelectItem>
          <SelectItem value="moderado">
            Moderado - Atividades normais
          </SelectItem>
          <SelectItem value="ativo">
            Ativo - Exercícios regulares
          </SelectItem>
          <SelectItem value="muito-ativo">
            Muito Ativo - Esportes/trilhas
          </SelectItem>
        </SelectContent>
      </Select>
    </FormItem>
  )}
/>

// Para experienceLevel (adicionar no PASSO 3):
<FormField
  control={form.control}
  name="experienceLevel"
  render={({ field }) => (
    <FormItem>
      <FormLabel>Experiência com Pets</FormLabel>
      <Select
        onValueChange={field.onChange}
        value={field.value}
      >
        <FormControl>
          <SelectTrigger>
            <SelectValue placeholder="Selecione" />
          </SelectTrigger>
        </FormControl>
        <SelectContent>
          <SelectItem value="nenhuma">
            Nenhuma - Nunca tive
          </SelectItem>
          <SelectItem value="basica">
            Básica - Pets simples
          </SelectItem>
          <SelectItem value="intermediaria">
            Intermediária - Com treinamento
          </SelectItem>
          <SelectItem value="avancada">
            Avançada - Raças desafiadoras
          </SelectItem>
        </SelectContent>
      </Select>
    </FormItem>
  )}
/>

// Para temperament (adicionar no PASSO 5):
<FormField
  control={form.control}
  name="preferences.temperament"
  render={() => (
    <FormItem>
      <FormLabel>Temperamento Preferido</FormLabel>
      <div className="grid grid-cols-2 gap-3">
        {(["calmo", "brincalhao", "protetor", "independente", "afetuoso", "sociavel"] as const).map(
          (temp) => (
            <FormField
              key={temp}
              control={form.control}
              name="preferences.temperament"
              render={({ field }) => (
                <FormItem className="flex items-center space-x-2">
                  <Checkbox
                    checked={field.value?.includes(temp)}
                    onCheckedChange={(checked) => {
                      const current = field.value || [];
                      field.onChange(
                        checked
                          ? [...current, temp]
                          : current.filter(v => v !== temp)
                      );
                    }}
                  />
                  <label className="capitalize">{temp}</label>
                </FormItem>
              )}
            />
          )
        )}
      </div>
    </FormItem>
  )}
/>
```

---

## 🎯 Benefícios Após Implementação

| Métrica                            | Antes   | Depois   |
| ---------------------------------- | ------- | -------- |
| Campos que impactam score          | ~14/20  | 17/20 ✅ |
| Score é justo?                     | Parcial | Sim ✅   |
| Usuários controlar estilo de vida? | ❌ Não  | ✅ Sim   |
| Usuários indicar experiência?      | ❌ Não  | ✅ Sim   |
| Scores acurados?                   | ~85%    | ~100% ✅ |

---

## 📋 Checklist de Implementação

- [ ] Adicionar `lifestyle` ao PASSO 2
- [ ] Adicionar `experienceLevel` ao PASSO 3
- [ ] Adicionar `preferred_temperament` ao PASSO 5
- [ ] Remover hardcodes no `onSubmit`
- [ ] Atualizar schema de validação Zod
- [ ] Testar com dados reais
- [ ] Verificar se scores aumentam/diminuem corretamente
- [ ] Atualizar documentação

---

## 🚀 Impacto Esperado

**Antes da implementação:**

```
Usuário muito-ativo, avançado, quer pet calmo:
Score = 85% (perde bônus e temperament)
Resultado: Pode não ver pets ideais
```

**Depois da implementação:**

```
Mesmo usuário:
Score = 100% (obtém +15 lifestyle + temperament combinam)
Resultado: Vê os pets ideais!
```

---

**Recomendação:** Implementar ASAP para garantir scores precisos ✅

---
