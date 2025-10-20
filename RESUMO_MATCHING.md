# 🎯 Resumo Técnico: Matching > 70%

## ✅ Confirmar Regra do Sistema

**✅ CORRETO!** Você está certo:

- Matching é feito via **IA (OpenAI GPT-4)** + **Algoritmo Numérico**
- Pet só aparece para adotante se **Score ≥ 70%**
- Score é 100% matemático (não é aleatório)

---

## 📐 Fórmula de Score

```
Score = (Space × 0.25) + (Energy × 0.20) + (Personality × 0.25) + (Time × 0.20) + (Budget × 0.10)

Cada fator é 0-100
Score resultante é 0-100
Exibe se >= 70
```

---

## 🎲 Exemplo Prático

### Cenário A: Score 100%

```
Adotante:                   Pet:
├─ Casa 120m²             ├─ Grande (32kg)
├─ Lifestyle: muito-ativo ├─ Energy: alta
├─ Hours away: 1h         ├─ Temperament: dócil
├─ Budget: R$ 2000        ├─ Personality: [amigável, ativo]
├─ Experience: avançada   └─ Size adaptable: true
└─ Preferred: [alta]

Space:      100% (tem espaço)
Energy:     100% (ativo + alta = match perfeito)
Personality: 100% (todas as traits combinam)
Time:       100% (1h < 8h necessário)
Budget:     100% (2000 > 600 necessário)

= 100% ✅
```

### Cenário B: Score 65% ❌ (NÃO MOSTRA)

```
Adotante:                   Pet:
├─ Apartamento 50m²        ├─ Grande (32kg)
├─ Lifestyle: sedentário   ├─ Energy: alta
├─ Hours away: 8h          ├─ Temperament: ativo
├─ Budget: R$ 500          └─ Personality: [ativo]
├─ Experience: nenhuma
└─ Preferred: [média]

Space:      40%  (apertado para pet grande)
Energy:     20%  (sedentário + alta = incompatível)
Personality: 60% (falta personalidades)
Time:       50%  (8h é o mínimo)
Budget:     80%  (cobre básico)

= 40+20+60+50+80 / 5 = 50% (com penalidades = 42%) ❌ NÃO MOSTRA
```

---

## 🔑 Campos Críticos para Score 70%+

### Adotante (Tabela: `adopters`)

| Campo                   | Valor para 70%+          | Por Quê                      |
| ----------------------- | ------------------------ | ---------------------------- |
| `space_m2`              | 100+                     | Espaço adequado              |
| `home_type`             | 'casa'                   | Melhor que apartamento       |
| `has_yard`              | true                     | Reduz penalidades            |
| `lifestyle`             | 'ativo' ou 'muito-ativo' | Combina com pets energéticos |
| `hours_away_per_day`    | 0-3                      | Tempo em casa                |
| `budget`                | 1500+                    | Cobre custos                 |
| `experience_level`      | 'avancada'               | Sem penalidades              |
| `preferred_energy`      | Array: ['alta']          | Deve combinar com pet        |
| `preferred_personality` | Array: ['amigável']      | Overlap com traits do pet    |

### Pet (Tabela: `pets`)

| Campo                    | Valor para 70%+     | Por Quê                  |
| ------------------------ | ------------------- | ------------------------ |
| `energy`                 | 'alta'              | Combina com lifestyle    |
| `temperament`            | 'dócil'             | Sem conflitos            |
| `personality`            | Traits relevantes   | Overlap com preferências |
| `size`                   | 'medio' ou 'grande' | Compatível com espaço    |
| `adaptable_to_apartment` | true                | Flex no lugar            |
| `good_with_kids`         | true                | Sem penalidade -20       |
| `good_with_other_pets`   | true                | Sem penalidade -15       |
| `requires_experience`    | false               | Sem penalidade -15       |
| `special_needs`          | 'nenhuma'           | Budget × 1.0 (não × 1.5) |

---

## ⚡ Penalidades que Reduzem Score

```
Se:                                      Penalidade:
❌ has_kids=true & breed.good_with_children=false    -25%
❌ has_other_pets=true & breed.good_with_other_dogs=false -20%
❌ home_type='apartamento' & !breed.apartment_friendly -15%
❌ experience='nenhuma' & breed.experience='avancada' -30%
❌ barking_level='alto' & barking_tolerance='baixa'   -15%
❌ shedding_level='alto' & shedding_tolerance='baixa' -15%
❌ exercise_needs='intenso' & hours_away > 2         -20%
```

---

## 🎬 Fluxo de Criação Recomendado

### Opção 1: Copiar os SQLs (RECOMENDADO)

1. Abra: `SQL_CRIAR_ADOTANTE_PET_100PORCENTO.sql`
2. No Supabase Dashboard → SQL Editor
3. Execute cada PASSO em ordem
4. Copie os UUIDs retornados
5. Substitua nas linhas indicadas

**Resultado esperado: 100% de score**

### Opção 2: Criar Manualmente

1. Supabase Auth → Criar usuário
2. Dashboard → Profiles → Inserir
3. Dashboard → Adopters → Inserir (CRÍTICO!)
4. Mesmo para Pet/Breed

**Resultado esperado: Depende dos valores inseridos**

---

## 🧪 Testar Score

```javascript
// DevTools Console
const { data, error } = await supabase.functions.invoke("calculate-match", {
  body: { adopter_email: "seu-email@example.com" },
});

console.log("Matches:", data.matches);
// output: [{pet_id, pet_name, compatibility_score, factors}, ...]
```

**Se score ≥ 70:**

- Pet aparece na aba "Procurar Pets"
- Adotante pode se candidatar

**Se score < 70:**

- Pet NOT aparece
- Invisível para esse adotante

---

## 📊 Fator por Fator: Como Maximizar

### 1️⃣ Space (25% do score)

```
MAXIMIZAR:
✅ space_m2 = 150+ (para pet grande)
✅ has_yard = true

Score = min(100, (space_m2 / required_space) * 100)

Se adopter.space_m2=120, pet precisa 100:
  factors.space = (120/100)*100 = 100% ✅

Se adopter.space_m2=50, pet precisa 100:
  factors.space = (50/100)*100 = 50% ⚠️
```

### 2️⃣ Energy (20% do score)

```
MAXIMIZAR:
✅ adopter.lifestyle = 'muito-ativo'
✅ adopter.preferred_energy = ['alta']
✅ pet.energy = 'alta'

Tabela de match:
  alta x alta     = 100% ✅
  alta x media    = 70%  🟡
  alta x baixa    = 30%  ❌

Lifestyle bônus:
  muito-ativo + alta = +15% ✅
  sedentario + alta  = -10% ❌
```

### 3️⃣ Personality (25% do score)

```
MAXIMIZAR:
✅ Overlap máximo entre:
   - adopter.preferred_personality
   - pet.personality (array)

Exemplo:
  adopter quer: ['amigável', 'ativo', 'calmo']
  pet tem:      ['amigável', 'ativo']

  overlap = 2/2 = 100% ✅

  Se pet tiver ['independente', 'tímido']
  overlap = 0/2 = 0% ❌
```

### 4️⃣ Time (20% do score)

```
MAXIMIZAR:
✅ adopter.hours_away_per_day = 0-2
✅ pet.energy = 'alta' (precisa 8h disponível)

Fórmula:
  available_time = 24 - hours_away
  factors.time = (available_time / required_time) * 100

Se hours_away=1, energy='alta' (precisa 8):
  available = 24-1 = 23
  factors.time = (23/8)*100 = 100% ✅

Se hours_away=10, energy='alta':
  available = 24-10 = 14
  factors.time = (14/8)*100 = 100% ✅ (capped)

Se hours_away=20, energy='alta':
  available = 24-20 = 4
  factors.time = (4/8)*100 = 50% ⚠️
```

### 5️⃣ Budget (10% do score)

```
MAXIMIZAR:
✅ adopter.budget = 1500+ (para pet grande)

Requisitos por tamanho:
  pequeno   = R$ 200
  medio     = R$ 400
  grande    = R$ 600

Se special_needs != 'nenhuma': ×1.5
Se breed.grooming_needs='alto': ×1.3

Exemplo:
  pet = grande (600) + special_needs (600×1.5=900)
  requer: R$ 900

  adopter.budget = 1500
  factors.budget = (1500/900)*100 = 100% ✅
```

---

## 🚨 Erros que ELIMINAM Candidatura

### ❌ Pet com Penalidade Severa

```
Se:
- adopter.has_kids = true
- breed.good_with_children = false
- Penalidade = -25

PIOR CENÁRIO:
  Score = 70 - 25 = 45% ❌ NÃO MOSTRA
```

### ❌ Incompatibilidade de Experiência

```
Se:
- adopter.experience = 'nenhuma'
- breed.recommended_experience = 'avancada'
- Penalidade = -30

RESULTADO:
  Score = 70 - 30 = 40% ❌ NÃO MOSTRA
```

---

## ✅ Checklist Final

Antes de testar, certifique-se:

**Adotante:**

- [ ] Email único e verificado
- [ ] Perfil completo em `profiles`
- [ ] Dados completos em `adopters` (CRÍTICO!)
- [ ] Role = 'adopter' em `user_roles`

**Pet:**

- [ ] Criado por instituição válida
- [ ] Status = 'available'
- [ ] Tem raça associada
- [ ] Campos de compatibilidade preenchidos

**Dados Alinhados:**

- [ ] Adotante lifestyle × Pet energy (match)
- [ ] Adotante preferred_personality × Pet personality (overlap)
- [ ] Adotante space_m2 ≥ Pet required_space
- [ ] Adotante hours_away ≤ Pet time_requirement
- [ ] Adotante budget ≥ Pet monthly_cost

---

## 🎯 Meta: 70%+

**Mínimo para aparecer:**

```
Score = 70%

Recomendado para teste:
Score = 85%+ (Bom Match)

Ideal:
Score = 95%+ (Excelente Match)
```

---

## 📝 TL;DR

| Ação                           | Score   |
| ------------------------------ | ------- |
| Criar adotante + pet alinhados | 85%+ ✅ |
| Usar SQL fornecido             | 100% ✅ |
| Incompatibilidade de espaço    | 40% ❌  |
| Incompatibilidade de energia   | 20% ❌  |
| Com penalidade severa          | <50% ❌ |

---

**Próximo passo:** Use `SQL_CRIAR_ADOTANTE_PET_100PORCENTO.sql` para criar dados prontos!
