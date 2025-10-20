# 🤖 Como a IA Faz o Matching (GPT-4)

## 🎯 Resposta Rápida

A IA **NÃO decide quem combina**. Ela faz uma **análise descritiva** DEPOIS que o score já passou em 70%.

```
FLUXO REAL:
┌─────────────────────────────────────────────┐
│ 1️⃣ SCORE MATEMÁTICO (0-100%)                │
│    - Space × 0.25                           │
│    - Energy × 0.20                          │
│    - Personality × 0.25                     │
│    - Time × 0.20                            │
│    - Budget × 0.10                          │
└─────────────────────────────────────────────┘
           ↓
       ✅ ≥ 70%?
       │
       ├─ NÃO → Pet NÃO aparece (fim)
       │
       └─ SIM ↓
┌─────────────────────────────────────────────┐
│ 2️⃣ GPT-4 ANALYSIS (APENAS TEXTO)            │
│    - Análise comportamental                  │
│    - Dicas de cuidado                        │
│    - Desafios potenciais                     │
│    - Recomendações práticas                  │
└─────────────────────────────────────────────┘
           ↓
    Pet aparece com análise
```

---

## 📊 O que o Score Matemático Considera (70% threshold)

### 1️⃣ SPACE (25% do score)

**Fórmula:**

```
space_score = (espaço_disponível_m² / espaço_necessário_m²) × 100
```

**Espaço necessário por porte:**

```
Pequeno:  30m²
Médio:    60m²
Grande:   100m²
```

**Modificadores:**

```
- Se tem quintal: -30% do espaço necessário
- Se apartamento + raça não adaptável: score máximo 50%
- Senão: máximo 100%
```

**Exemplo:**

```
Adotante com: 120m² + Casa
Pet grande: 100m² necessário

score = (120 / 100) × 100 = 100% ✅
```

---

### 2️⃣ ENERGY (20% do score)

**Matriz de Compatibilidade:**

```
           Adotante Baixa  Adotante Média  Adotante Alta
Pet Baixa      100%           70%             40%
Pet Média       60%           100%             60%
Pet Alta        30%            70%            100%
```

**Bônus de Lifestyle (CRÍTICO!):**

```
Adotante Sedentário:
  + Pet Baixa:   +10 (total 110 → cap 100)
  + Pet Média:   +0  (total 70)
  + Pet Alta:    -10 (total 30)

Adotante Moderado:
  + Pet Baixa:   +5
  + Pet Média:   +10 (total 110 → cap 100)
  + Pet Alta:    +5

Adotante Ativo:
  + Pet Baixa:   +0
  + Pet Média:   +5
  + Pet Alta:    +10 (total 110 → cap 100)

Adotante Muito Ativo:
  + Pet Baixa:   -10 (total 20)
  + Pet Média:   +0
  + Pet Alta:    +15 (total 115 → cap 100) ✅
```

**Exemplo:**

```
Adotante: Muito Ativo, prefere "Alta"
Pet: Energia Alta

score = 100 + 15 = 100% ✅
(Perfeito match!)
```

---

### 3️⃣ PERSONALITY (25% do score)

**Fórmula:**

```
personality_score = (traços_comuns / total_traços_pet) × 100
```

**Bônus Temperamento:**

```
Se preferred_temperament do adotante = temperament do pet:
  +15 ao score final (máximo 100)
```

**Exemplo:**

```
Pet tem: [Amigável, Ativo, Brincalhão, Obediente] (4 traits)
Adotante prefere: [Amigável, Brincalhão, Sociável]

Comuns: [Amigável, Brincalhão] = 2
score = (2 / 4) × 100 = 50%

Se temperamento combina:
score = 50 + 15 = 65% ✅
```

---

### 4️⃣ TIME (20% do score)

**Horas necessárias por energia:**

```
Pet Baixa:   4h de tempo disponível
Pet Média:   6h de tempo disponível
Pet Alta:    8h de tempo disponível
```

**Fórmula:**

```
time_score = (24h - horas_ausente_por_dia / horas_necessárias) × 100
```

**Exemplo:**

```
Adotante: 1h ausente/dia
Pet Alta: 8h necessário

tempo_disponível = 24 - 1 = 23h
score = (23 / 8) × 100 = 100% ✅
```

---

### 5️⃣ BUDGET (10% do score)

**Orçamento necessário por porte:**

```
Pequeno:  R$ 200/mês
Médio:    R$ 400/mês
Grande:   R$ 600/mês
```

**Modificador:**

```
Se pet tem necessidades especiais: ×1.5 (50% mais caro)
```

**Fórmula:**

```
budget_score = (orçamento_adotante / orçamento_necessário) × 100
```

**Exemplo:**

```
Adotante: R$ 2.000/mês
Pet Grande: R$ 600 necessário

score = (2000 / 600) × 100 = 100% (capped) ✅
```

---

## 🚨 Penalidades (Reduzem o score final)

**Aplicadas DEPOIS de calcular os 5 fatores:**

### Penalidade 1: Crianças

```
Se adotante tem crianças E pet não é bom com crianças:
  -20 a -25 pontos
```

### Penalidade 2: Outros Pets

```
Se adotante tem outros pets E pet não é compatível:
  -15 a -20 pontos
```

### Penalidade 3: Exercício

```
Se tempo_disponível < 1.5h/dia E pet precisa exercício intenso:
  -20 pontos
```

### Penalidade 4: Latidos

```
Se adopter.barking_tolerance = baixa E pet vocalization_level = alta:
  -15 pontos
```

### Penalidade 5: Queda de Pelo

```
Se adopter.shedding_tolerance = baixa E pet shedding_level = alta:
  -15 pontos
```

### Penalidade 6: Ambiente Social

```
Se social_environment = agitado E pet.breed.temperament = tímido:
  -10 pontos
```

---

## 🤖 O que GPT-4 Faz (DEPOIS do 70%+)

### Quando entra a IA?

**APENAS se score ≥ 70%**

A IA recebe este prompt:

```
Você é um especialista em comportamento animal.
Analise esta compatibilidade considerando:

1. CARACTERÍSTICAS DA RAÇA (se disponível)
   - Propósito histórico
   - Temperamento característico
   - Nível de energia típico
   - Adequado para crianças
   - Convive com outros cães
   - Adaptável a apartamento
   - Grooming necessário
   - Queda de pelo
   - Vocalização
   - Exercício necessário
   - Dificuldade de treinamento
   - Experiência recomendada

2. DADOS DO ADOTANTE (completo)
   - Moradia, espaço, quintal
   - Tem crianças/idosos
   - Tem outros pets
   - Estilo de vida
   - Horas ausente/dia
   - Orçamento
   - Experiência com pets
   - Tempo para exercícios
   - Tolerância a latidos
   - Tolerância a pelos
   - Motivo da adoção
   - Ambiente social
   - Acesso veterinário
   - Plano de saúde

3. DADOS DO PET
   - Nome, raça, idade
   - Porte, energia, temperamento
   - Personalidade, necessidades especiais
   - Socialização, treinamento

SCORE: X/100

Forneça análise breve (3 parágrafos):
1. Pontos positivos
2. Desafios potenciais
3. Recomendações práticas
```

### O que a IA NÃO faz:

```
❌ Bloquear adoção (score já passou)
❌ Mudar score (é só análise)
❌ Fazer matching final (score fez isso)
❌ Decidir "não é compatível" (score decide)
```

### O que a IA FAZ:

```
✅ Análise comportamental profunda
✅ Contextualizar características da raça
✅ Alertar sobre desafios
✅ Dar dicas práticas de cuidado
✅ Informar sobre necessidades específicas
✅ Personalizar baseado em indivíduo
```

---

## 📋 Dados Enviados ao GPT-4

**Adotante completo:**

```javascript
{
  home_type: "casa",
  space_m2: 120,
  has_yard: true,
  has_kids: false,
  has_other_pets: false,
  lifestyle: "muito-ativo",
  hours_away_per_day: 1,
  budget: 2000,
  experience_level: "basica",
  exercise_time_available: 4,
  barking_tolerance: "alta",
  shedding_tolerance: "alta",
  adoption_reason: "Busco companhia para corridas",
  social_environment: "agitado",
  has_nearby_vet: true,
  has_pet_insurance: true
}
```

**Pet completo (com info da raça):**

```javascript
{
  name: "Bob",
  age_years: 2,
  size: "grande",
  energy: "alta",
  temperament: "dócil",
  personality: ["amigável", "ativo", "brincalhão"],
  special_needs: "nenhuma",
  socialization_level: "Avaliar",
  training_level: "Avaliar",
  breed: {
    name: "Labrador Retriever",
    historical_purpose: "Cão de caça aquático",
    temperament_traits: ["amigável", "obediente", "ativo"],
    energy_level: "Alta",
    good_with_children: true,
    good_with_other_dogs: true,
    apartment_friendly: false,
    grooming_needs: "Escovação semanal",
    shedding_level: "Alta",
    vocalization_level: "Moderada",
    exercise_needs: "2+ horas/dia",
    training_difficulty: "Fácil",
    recommended_experience: "Básica"
  }
}
```

---

## 🎯 Exemplo Completo: João + Bob

### PASSO 1: Score Matemático (Sem IA)

```
ADOTANTE: João
- Casa 120m² com quintal
- 1h ausente/dia
- R$ 2.000/mês
- Muito ativo
- 4h exercício/dia
- Sem crianças/pets
- Tolerância alta para latidos e pelos
- Prefere: energia alta, personalidades variadas

PET: Bob (Labrador)
- Tamanho: Grande
- Energia: Alta
- Temperamento: Dócil
- Personalidade: [Amigável, Ativo, Brincalhão, Obediente]
- Necessidades: Nenhuma

CÁLCULO:
1. SPACE: (120 / 100 × 0.7) × 100 = 100%
2. ENERGY: 100 (alta×alta) + 15 (muito-ativo×alta) = 100% (capped)
3. PERSONALITY: (2/4) × 100 = 50% + 15 (temperament) = 65%
4. TIME: (23 / 8) × 100 = 100%
5. BUDGET: (2000 / 600) × 100 = 100% (capped)

Penalidades: 0 (todas combinam bem)

SCORE FINAL = (100×0.25) + (100×0.20) + (65×0.25) + (100×0.20) + (100×0.10)
            = 25 + 20 + 16.25 + 20 + 10
            = 91.25% ✅ (> 70% PASSA)
```

### PASSO 2: IA (GPT-4) entra

**Análise da IA:**

> **Pontos Positivos:**
> João é um ótimo candidato para Bob! Seu estilo de vida muito ativo combina perfeitamente com a energia natural do Labrador. A casa espaçosa com quintal oferece espaço para o desenvolvimento saudável do pet. João tem tempo disponível (4h de exercício) bem além do mínimo necessário para um Labrador, e sua tolerância elevada a latidos e pelos o torna preparado para as características naturais da raça.
>
> **Desafios Potenciais:**
> Labradores são cães sociais que se desenvolvem melhor com interação frequente. Apesar de João ter apenas 1h ausente/dia, se esse padrão mudar significativamente, Bob poderia desenvolver comportamentos de separação. Além disso, a queda de pelo de um Labrador é caracteristicamente alta - será necessário investimento em escovação semanal.
>
> **Recomendações Práticas:**
> Mantenha a rotina de exercício consistente - corridas com Bob serão ideais! Invista em escova de dermatite para gerenciar a queda. Considere treino básico de obediência nos primeiros meses. Com o vet próximo e plano de saúde, João está bem preparado para fornecer cuidados preventivos regulares.

---

## ⚡ Resumo: Quem Decide?

```
┌─────────────────────────────────────────────────┐
│ QUEM DECIDE SE APARECE?                          │
│                                                  │
│ ✅ Score Matemático (70%)                        │
│ └─ Baseado em: espaço, energia, personalidade,  │
│    tempo, orçamento                              │
│                                                  │
│ QUEM CONTEXTUALIZA?                              │
│                                                  │
│ ✅ GPT-4 (Análise)                              │
│ └─ Baseado em: raça, indivíduo, dicas           │
│    práticas, desafios                            │
└─────────────────────────────────────────────────┘

IA NÃO FILTRA (não bloqueia ninguém ≥70%)
IA APENAS EXPLICA (por que é bom match)
```

---

## 🔍 Verificar o Score Real

**Console Browser (F12):**

```javascript
// Para pegar score bruto
const { data } = await supabase.functions.invoke("calculate-match", {
  body: { adopter_id: "SEU_ID", pet_ids: ["PET_ID_1", "PET_ID_2"] },
});

console.log("Matches completo:", data.matches);
console.log("Score de Bob:", data.matches[0]?.compatibility_score);
console.log("Análise IA:", data.matches[0]?.ia_analysis);
```

---

## 📌 Fluxo Completo Visual

```
┌──────────────────────────────┐
│ Adotante clica em "Ver Pets" │
└──────────────┬───────────────┘
               │
               ↓
┌──────────────────────────────────────────┐
│ Backend calcula score matemático         │
│ (sem passar em 70% = não aparece)        │
└──────────────┬───────────────────────────┘
               │
        ✅ Passou 70%?
        │
        ├─ NÃO → Fim (pet não aparece)
        │
        └─ SIM ↓
┌──────────────────────────────────────────┐
│ Backend chama GPT-4                      │
│ (análise comportamental)                  │
└──────────────┬───────────────────────────┘
               │
               ↓
┌──────────────────────────────────────────┐
│ Salvações e retorna:                     │
│ - Score (91%)                            │
│ - Análise IA (3 parágrafos)             │
│ - Info do pet                            │
│ - Foto                                   │
└──────────────┬───────────────────────────┘
               │
               ↓
┌──────────────────────────────────────────┐
│ Frontend exibe card com:                 │
│ - Nome: Bob                              │
│ - Score: 91%                             │
│ - Análise IA                             │
│ - Botão "Quero Adotar"                   │
└──────────────────────────────────────────┘
```

---

**Última atualização:** 19 de outubro de 2025

Entendido? A IA é para contextualizar, não para decidir! 🤖✅
