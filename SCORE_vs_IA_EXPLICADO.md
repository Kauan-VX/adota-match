# 📊 Score vs IA: Como Funciona o Matching

## ❓ Pergunta: adoption_reason e social_environment interferem no score de 70%?

### ✅ Resposta: NÃO!

Esses campos **NÃO interferem** no score numérico dos 70%, mas **SÃO usados pela IA** (OpenAI GPT-4).

---

## 🎯 Como Funciona o Matching (2 Etapas)

### Etapa 1️⃣: Score Numérico (Algoritmo Puro - 100% Determinístico)

**Responsável por:** Determinar se o pet aparece ou não (≥70%)

**Usa APENAS estes 5 fatores (nenhum mais):**

```
Score = (Space × 0.25) + (Energy × 0.20) + (Personality × 0.25) + (Time × 0.20) + (Budget × 0.10)
```

**Fatores que Impactam Score:**

- ✅ `home_type` (Casa/Apartamento/Sítio)
- ✅ `space_m2` (Tamanho em m²)
- ✅ `has_yard` (Tem quintal?)
- ✅ `lifestyle` (Sedentário/Moderado/Ativo/Muito-ativo)
- ✅ `hours_away_per_day` (Horas fora)
- ✅ `budget` (Orçamento mensal)
- ✅ `experience_level` (Nenhuma/Básica/Intermediária/Avançada)
- ✅ `preferred_energy` (Energia que prefere)
- ✅ `preferred_personality` (Personalidades que prefere)
- ✅ `preferred_temperament` (Temperamento que prefere)
- ✅ `has_kids` (Tem crianças?)
- ✅ `has_other_pets` (Tem outros pets?)
- ✅ `exercise_time_available` (Horas para exercício)
- ✅ `barking_tolerance` (Tolerância a latidos)
- ✅ `shedding_tolerance` (Tolerância a pelos)

**Fatores que NÃO Impactam Score:**

- ❌ `adoption_reason` (Por que quer adotar?)
- ❌ `social_environment` (Como é o ambiente social?)
- ❌ `has_nearby_vet` (Tem veterinário próximo?)
- ❌ `has_pet_insurance` (Tem seguro de pet?)

---

### Etapa 2️⃣: Análise IA (GPT-4 - Texto Qualitativo)

**Responsável por:** Gerar análise textual com contexto humano

**Usa TODOS os dados do adotante:**

- ✅ Dados do score (5 fatores)
- ✅ **adoption_reason** ⭐ (AGORA IMPORTANTE!)
- ✅ **social_environment** ⭐ (AGORA IMPORTANTE!)
- ✅ has_nearby_vet
- ✅ has_pet_insurance
- ✅ Tudo mais...

**Gera:** Análise de 3 parágrafos:

1. Pontos positivos
2. Desafios potenciais
3. Recomendações práticas

---

## 📋 Exemplo Prático

### Cenário: João + Pet Bob

**Dados do João:**

```
home_type: "casa"
space_m2: 120
lifestyle: "muito-ativo"
hours_away_per_day: 1
budget: 2000
experience_level: "avancada"
exercise_time_available: 4
barking_tolerance: "alta"
shedding_tolerance: "alta"
has_kids: false
has_other_pets: false
preferred_energy: ["alta"]
preferred_personality: ["amigável", "ativo"]
preferred_temperament: ["dócil"]

adoption_reason: "Busco companhia para corridas"
social_environment: "agitado"
has_nearby_vet: true
has_pet_insurance: true
```

**Cálculo do Score Numérico:**

```
Space:       100% (casa 120m² > 100m² necessário)
Energy:      100% (muito-ativo + alta = perfeito)
Personality: 100% (todas as traits combinam)
Time:        100% (1h ausência < 8h necessário)
Budget:      100% (R$ 2000 > R$ 600 necessário)

Score = (100×0.25) + (100×0.20) + (100×0.25) + (100×0.20) + (100×0.10)
Score = 25 + 20 + 25 + 20 + 10 = 100% ✅
```

**Resultado:** Pet Bob aparece (≥70%) ✅

**Análise IA (O que a IA escreve):**

```
"João é um candidato excepcional para o Bob. Como corredor muito ativo em ambiente urbano
agitado, suas necessidades de companhia para corridas combinam perfeitamente com a energia
alta do Bob. Com acesso a veterinário próximo e considerando contratar seguro, João está
bem preparado para os cuidados a longo prazo. A companhia para atividades físicas que João
busca é exatamente o que Bob precisa e oferece."
```

---

## 🔍 O Que Muda na Prática

### Score Numérico (Determinístico)

```
❌ adoption_reason = "Busco companhia"     → NÃO afeta score
❌ social_environment = "agitado"           → NÃO afeta score
❌ has_nearby_vet = true/false              → NÃO afeta score

✅ Score permanece 100% em ambos os casos!
```

### Análise IA (Contextual)

```
adoption_reason = "Busco companhia para corridas"
+ social_environment = "agitado"
+ has_nearby_vet = true
= Análise IA muito mais relevante e específica! 🎯
```

---

## ⚠️ Implicação para o Teste

### Para alcançar o score de 70%:

✅ **DEVE preencher corretamente:**

- Tipo de moradia
- Tamanho em m²
- Estilo de vida
- Horas fora de casa
- Orçamento
- Experiência
- Preferências de energia/personalidade
- Tolerâncias a latidos/pelos
- Tempo para exercício

### Para melhorar análise IA:

✅ **DEVE preencher também:**

- `adoption_reason` (Por que quer adotar?)
- `social_environment` (Como é ambiente social?)
- `has_nearby_vet` (Tem veterinário próximo?)
- `has_pet_insurance` (Tem seguro?)

---

## 📊 Tabela Comparativa

| Aspecto                          | Score Numérico | Análise IA     |
| -------------------------------- | -------------- | -------------- |
| **Controla visibilidade (≥70%)** | ✅ SIM         | ❌ NÃO         |
| **Usa adoption_reason**          | ❌ NÃO         | ✅ SIM         |
| **Usa social_environment**       | ❌ NÃO         | ✅ SIM         |
| **Usa dados de veterinário**     | ❌ NÃO         | ✅ SIM         |
| **Determinístico**               | ✅ SIM         | ❌ NÃO (GPT-4) |
| **Fórmula matemática**           | ✅ SIM         | ❌ NÃO         |
| **Gera texto**                   | ❌ NÃO         | ✅ SIM         |

---

## 🎯 Resumo Final

### ❓ Pergunta Original:

> "Faltou 'Como é o Ambiente Social?' e 'Por que você quer adotar um pet?' (isso interfere na escolha da IA?)"

### ✅ Resposta Completa:

1. **Score de 70% (Visibilidade):**

   - Depende APENAS de 5 fatores numéricos
   - `adoption_reason` e `social_environment` **NÃO interferem**
   - O pet aparece ou não com base no score de 70%

2. **Análise da IA (Texto):**

   - Depende de TODOS os dados, incluindo:
   - `adoption_reason` ✅
   - `social_environment` ✅
   - A IA gera análise mais contextualizada e relevante

3. **Recomendação:**
   - Preencha TODOS os campos
   - O score de 70% já vai funcionar
   - A análise IA será muito melhor

---

## 🔗 Referências no Código

### Score Numérico (linhas 46-236 do calculate-match/index.ts)

```typescript
function calculateNumericScore(pet, adopter, breed) {
  // Usa APENAS estes dados:
  // - adopter.space_m2
  // - adopter.lifestyle
  // - adopter.hours_away_per_day
  // - adopter.budget
  // - adopter.experience_level
  // - adopter.preferred_energy
  // - adopter.preferred_personality
  // - adopter.preferred_temperament
  // NÃO usa:
  // - adopter.adoption_reason
  // - adopter.social_environment
}
```

### Análise IA (linhas 368-430 do calculate-match/index.ts)

```typescript
const prompt = `
...
- Motivo da adoção: ${adopter.adoption_reason || "Não informado"}
- Ambiente social: ${adopter.social_environment || "moderado"}
- Acesso a veterinário: ${adopter.has_nearby_vet ? "Sim" : "Não"}
- Plano de saúde pet: ${adopter.has_pet_insurance ? "Sim/Pretende" : "Não"}
...
`;
```

---

**Última atualização:** 19 de outubro de 2025
**Status:** ✅ Documentado

---
