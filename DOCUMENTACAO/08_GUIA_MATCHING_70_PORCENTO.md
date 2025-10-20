# 🎯 Guia: Criar Adotante + Pet com >70% Compatibilidade

## ✅ Confirmação do Sistema

**SIM, confirmado!** O matching é feito via IA (OpenAI GPT-4) + algoritmo numérico.

**Regra de visibilidade:**

- Pet só aparece para adotante se **compatibilidade ≥ 70%**
- Abaixo disso, não é mostrado

---

## 📊 Fórmula de Compatibilidade

```
Score = (Space × 0.25) + (Energy × 0.20) + (Personality × 0.25) + (Time × 0.20) + (Budget × 0.10)

Onde cada fator é 0-100
```

### Cada fator explica:

- **Space (25%)** - Espaço da casa vs espaço necessário do pet
- **Energy (20%)** - Energia do pet vs lifestyle do adotante
- **Personality (25%)** - Personalidade do pet vs preferências do adotante
- **Time (20%)** - Tempo disponível do adotante vs tempo necessário do pet
- **Budget (10%)** - Orçamento mensal do adotante vs custo do pet

---

## 🚀 Estratégia para Alcançar >70%

Para chegar a **70% ou mais**, você precisa de:

### Opção A: Score Perfeito (Recomendado)

```
Se todos os 5 fatores = 100%
Score = (100 × 0.25) + (100 × 0.20) + (100 × 0.25) + (100 × 0.20) + (100 × 0.10)
      = 25 + 20 + 25 + 20 + 10
      = 100%  ✅
```

### Opção B: Score Bom (Mais Realista)

```
Space: 100%  (você tem espaço suficiente)
Energy: 80%  (você gosta de moderado/ativo)
Personality: 90%  (personalidades compatíveis)
Time: 100%  (você tem tempo disponível)
Budget: 100%  (você tem orçamento)

Score = (100 × 0.25) + (80 × 0.20) + (90 × 0.25) + (100 × 0.20) + (100 × 0.10)
      = 25 + 16 + 22.5 + 20 + 10
      = 93.5%  ✅ (Excelente!)
```

### Opção C: Score Mínimo (Limite de 70%)

```
Space: 70%  (espaço apertado, mas ok)
Energy: 60%  (energia mediana)
Personality: 80%  (algumas preferências combina)
Time: 70%  (tempo justo)
Budget: 100%  (orçamento ok)

Score = (70 × 0.25) + (60 × 0.20) + (80 × 0.25) + (70 × 0.20) + (100 × 0.10)
      = 17.5 + 12 + 20 + 14 + 10
      = 73.5%  ✅ (Bom Match - mínimo)
```

---

## 🎯 Passo 1: Criar Adotante com Dados Ideais

### SQL para inserir adotante com HIGH SCORE

```sql
-- 1. Usuário auth
INSERT INTO auth.users (
  id,
  email,
  encrypted_password,
  email_confirmed_at,
  created_at,
  updated_at
) VALUES (
  gen_random_uuid(),
  'adopter.highscore@test.com',
  -- Use: bcryptjs hash de "Senha123!"
  '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcg7b3XeKeUxWdeS86E36P4/tvC2',
  NOW(),
  NOW(),
  NOW()
);

-- 2. Pegar UUID do usuário criado
SELECT id FROM auth.users WHERE email = 'adopter.highscore@test.com';

-- 3. Criar profile (substitua o UUID abaixo)
INSERT INTO profiles (
  user_id,
  email,
  full_name,
  phone,
  avatar_url,
  bio,
  address,
  city,
  state,
  zip_code,
  verified,
  status,
  created_at,
  updated_at
) VALUES (
  'UUID-DO-USUARIO',  -- Substitua com UUID real
  'adopter.highscore@test.com',
  'João Silva - Adotante Teste',
  '(11) 99999-9999',
  'https://via.placeholder.com/150?text=Adopter',
  'Sou apaixonado por animais e tenho estrutura perfeita para adotar',
  'Rua das Flores, 123',
  'São Paulo',
  'SP',
  '01234-567',
  true,
  'active',
  NOW(),
  NOW()
);

-- 4. Atribuir role de adotante
INSERT INTO user_roles (user_id, role)
VALUES ('UUID-DO-USUARIO', 'adopter'::app_role);

-- 5. Criar perfil de adotante (CAMPOS CRÍTICOS PARA SCORE 70%+)
INSERT INTO adopters (
  user_id,
  home_type,              -- 'apartamento', 'casa', 'sítio'
  space_m2,               -- Em m²
  has_yard,               -- true/false
  has_kids,               -- true/false
  has_other_pets,         -- true/false
  lifestyle,              -- 'sedentario', 'moderado', 'ativo', 'muito-ativo'
  hours_away_per_day,     -- 0-24 (quanto tempo sai de casa)
  budget,                 -- Em R$
  experience_level,       -- 'nenhuma', 'basica', 'intermediaria', 'avancada'
  preferred_energy,       -- Array: ['baixa'], ['media'], ['alta'], ['baixa', 'media']
  preferred_personality,  -- Array de strings: ['amigável', 'ativo', 'calmo']
  preferred_temperament,  -- Array: ['dócil', 'brincalhão', 'afetuoso']
  barking_tolerance,      -- 'baixa', 'media', 'alta'
  shedding_tolerance,     -- 'baixa', 'media', 'alta'
  exercise_time_available -- 0-24 (quanto tempo pode dedicar a exercício)
) VALUES (
  'UUID-DO-USUARIO',           -- Substitua
  'casa',                       -- Casa = mais espaço
  120,                          -- 120 m² = espaço bom
  true,                         -- Tem quintal
  false,                        -- Sem crianças = menos restrição
  false,                        -- Sem outros pets = sem conflito
  'ativo',                      -- Lifestyle ativo = bom pra pets com energia
  2,                            -- Sai 2h por dia = bastante tempo em casa
  1500,                         -- R$ 1500/mês = orçamento bom
  'avancada',                   -- Experiência avançada = sem penalidade
  ARRAY['media', 'alta']::text[],           -- Gosta de energia média ou alta
  ARRAY['amigável', 'ativo', 'brincalhão']::text[],  -- Personalidades
  ARRAY['dócil', 'afetuoso']::text[],       -- Temperamentos
  'alta',                       -- Tolerância alta a latidos
  'alta',                       -- Tolerância alta a pelos
  3                             -- 3 horas disponíveis para exercício
);
```

---

## 🐾 Passo 2: Criar Pet com Dados Compatíveis

### SQL para inserir pet que dará 70%+

```sql
-- 1. Primeiro, criar/confirmar instituição
-- (Ou use UUID de instituição existente)

-- 2. Criar a raça (se não existir)
INSERT INTO breeds (
  name,
  species,
  size_category,
  description,
  life_expectancy,
  temperament,
  common_health_issues,
  historical_purpose,
  good_with_children,
  good_with_other_dogs,
  apartment_friendly,
  recommended_experience,
  exercise_needs,
  grooming_needs,
  barking_level,
  shedding_level
) VALUES (
  'Labrador Retriever',
  'dog',
  'grande',
  'Raça amigável e ativa',
  '10-12 anos',
  'amigável, brincalhão, inteligente',
  'Displasia de quadril',
  'Cão de trabalho para busca aquática',
  true,                       -- Bom com crianças
  true,                       -- Bom com outros cães
  true,                       -- Pode viver em apartamento grande
  'basica',                   -- Experiência básica é suficiente
  'intenso',                  -- Precisa de exercício
  'medio',                    -- Grooming médio
  'medio',                    -- Late moderadamente
  'alto'                      -- Solta muito pelo
);

-- 3. Pegar ID da raça
SELECT id FROM breeds WHERE name = 'Labrador Retriever';

-- 4. Criar o pet (substitua IDs)
INSERT INTO pets (
  user_id,                    -- UUID da instituição
  name,
  species,
  breed_id,                   -- UUID da raça (do passo 3)
  size,
  age_years,
  age_months,
  color,
  weight_kg,
  gender,
  vaccination_status,
  neutered,
  microchip_id,
  medical_history,
  personality,                -- Array de traits
  description,
  status,
  requirements,
  adoption_fee,
  energy,                     -- CRÍTICO: 'baixa', 'media', 'alta'
  temperament,                -- CRÍTICO: 'dócil', 'brincalhão', etc
  adaptable_to_apartment,     -- true/false
  good_with_kids,            -- true/false
  good_with_other_pets,      -- true/false
  requires_experience,        -- true/false
  special_needs              -- 'nenhuma', 'fisica', 'emocional'
) VALUES (
  'UUID-DA-INSTITUICAO',  -- Substitua
  'Bob',                  -- Nome do pet
  'dog',
  'UUID-DA-RACA',         -- Substitua com UUID de Labrador
  'grande',               -- Size
  2,                      -- 2 anos
  6,                      -- 6 meses
  'Preto',
  32,                     -- 32 kg
  'M',                    -- Macho
  'complete',             -- Vacinado completo
  true,                   -- Castrado
  'CHIP12345',
  'Saudável, vem de lar que não pode cuidar',
  ARRAY['amigável', 'ativo', 'brincalhão', 'obediente']::text[],  -- Deve combinar com preferências do adotante
  'Bob é um Labrador super amigável, adora brincar e é perfeito para famílias ativas',
  'available',
  'Precisa de espaço e atividades físicas diárias',
  500,                    -- R$ 500 taxa de adoção
  'alta',                 -- CRÍTICO: Energy alta (combina com lifestyle ativo do adotante)
  'dócil',                -- CRÍTICO: Temperamento dócil (adotante quer isso)
  true,                   -- Adapta-se a apartamento grande
  true,                   -- Bom com crianças
  true,                   -- Bom com outros pets
  false,                  -- Não requer experiência avançada
  'nenhuma'               -- Sem necessidades especiais
);
```

---

## 📊 Cálculo Esperado de Score

Com dados acima (Adotante + Pet Labrador):

```
Space:      100%  (casa 120m² > 100m² necessário, tem quintal)
Energy:     100%  (lifestyle muito-ativo + pet alta = bônus +15)
Personality: 100% (todas as preferências combinam)
Time:       100%  (2h ausência < 8h necessário)
Budget:     100%  (R$ 1500 > R$ 600 necessário para pet grande)

Score = (100 × 0.25) + (100 × 0.20) + (100 × 0.25) + (100 × 0.20) + (100 × 0.10)
      = 25 + 20 + 25 + 20 + 10
      = 100%  ✅✅✅ (PERFEITO!)

Além disso: Análise via IA (GPT-4) será EXCELENTE
```

---

## ⚠️ Erros Comuns que REDUZEM Score

### ❌ Erro 1: Espaço Insuficiente

```
Se adopter.space_m2 = 30m² e pet precisa de 100m²:
factors.space = (30 / 100) × 100 = 30%  ❌

SOLUÇÃO: Use home_type='casa' com space_m2=120+
```

### ❌ Erro 2: Energia Incompatível

```
Se pet.energy='alta' e adopter.lifestyle='sedentário':
factors.energy base = 30%
+ lifestyleBonus = -10
= 20%  ❌

SOLUÇÃO: Use lifestyle='ativo' ou 'muito-ativo'
```

### ❌ Erro 3: Tempo Insuficiente

```
Se adopter.hours_away_per_day=10 e pet.energy='alta' (precisa 8h):
availableTime = 24 - 10 = 14h
factors.time = (14 / 8) × 100 = 100%  ✅

Mas se hours_away_per_day=20:
availableTime = 24 - 20 = 4h
factors.time = (4 / 8) × 100 = 50%  ❌

SOLUÇÃO: Use hours_away_per_day ≤ 2
```

### ❌ Erro 4: Orçamento Baixo

```
Se adopter.budget=200 e pet requer 600 (grande):
factors.budget = (200 / 600) × 100 = 33%  ❌

SOLUÇÃO: Use budget ≥ 1500 para ter margem
```

### ❌ Erro 5: Incompatibilidade Crítica (Penalidade)

```
Se breed.good_with_children=false E adopter.has_kids=true:
penalties += 25

Se breed.apartment_friendly=false E adopter.home_type='apartamento':
penalties += 15

SOLUÇÃO: Sempre usar good_with_children=true e dados alinhados
```

---

## ✅ Checklist de Criação

### Adotante:

- ✅ Email único: `adopter.highscore@test.com`
- ✅ Senha forte: `Senha123!`
- ✅ home_type: `'casa'` (melhor que apartamento)
- ✅ space_m2: `120+` (grande)
- ✅ has_yard: `true` (tem quintal)
- ✅ lifestyle: `'ativo'` ou `'muito-ativo'`
- ✅ hours_away_per_day: `0-2` (sempre em casa)
- ✅ budget: `1500+` (bem financiado)
- ✅ experience_level: `'avancada'` (sem penalidade)
- ✅ preferred_personality: Inclua `['amigável', 'ativo']`
- ✅ exercise_time_available: `3+` (tem tempo)

### Pet:

- ✅ energy: `'alta'` (match com adotante ativo)
- ✅ temperament: `'dócil'` ou similar
- ✅ personality: Array DEVE incluir preferências do adotante
- ✅ size: `'medio'` ou `'grande'` (pets maiores = mais recompensadores)
- ✅ good_with_kids: `true`
- ✅ good_with_other_pets: `true`
- ✅ adaptable_to_apartment: `true`
- ✅ requires_experience: `false`
- ✅ special_needs: `'nenhuma'`

---

## 🧪 Teste de Score

Após criar ambos, execute:

```typescript
// src/lib/test-score.ts

import { supabase } from "@/integrations/supabase/client";

export async function testMatchScore() {
  // 1. Invocar Edge Function
  const { data, error } = await supabase.functions.invoke("calculate-match", {
    body: {
      adopter_email: "adopter.highscore@test.com",
    },
  });

  if (error) {
    console.error("Erro:", error);
    return;
  }

  console.log("=== RESULTADO DO MATCHING ===");
  console.log(JSON.stringify(data, null, 2));

  // Verificar if score >= 70
  data.matches.forEach((match: any) => {
    console.log(`
      Pet: ${match.pet_name}
      Score: ${match.compatibility_score}%
      Status: ${
        match.compatibility_score >= 70 ? "✅ VISÍVEL" : "❌ NÃO VISÍVEL"
      }
    `);
  });
}
```

---

## 🎬 Fluxo Completo de Teste

```bash
# 1. Criar adotante e pet com SQL acima
# (no Supabase Dashboard → SQL Editor)

# 2. Dev server rodando
npm run dev

# 3. Adotante faz login em http://localhost:5173
# Email: adopter.highscore@test.com
# Senha: Senha123!

# 4. Ir para "Procurar Pets"
# 👉 DEVE VER O PET "Bob" aqui! (se score >= 70%)

# 5. Abrir DevTools (F12) e rodar teste
# call testMatchScore() direto no console
```

---

## 📝 Dados SQL Prontos para Copiar/Colar

### Rápido (Mínimo 70%):

```sql
-- Adotante
INSERT INTO adopters (...) VALUES (
  'USER-ID',
  'casa', 120, true, false, false,
  'ativo', 2, 1500, 'avancada',
  ARRAY['alta']::text[],
  ARRAY['amigável']::text[],
  ARRAY['dócil']::text[],
  'alta', 'alta', 3
);

-- Pet
INSERT INTO pets (...) VALUES (
  'INSTITUTION-ID',
  'Bob', 'dog', 'BREED-ID',
  'grande', 2, 6, 'Preto', 32, 'M',
  'complete', true, 'CHIP1',
  'Saudável',
  ARRAY['amigável', 'ativo']::text[],
  'Labrador amigável',
  'available', 'Exercício diário',
  500, 'alta', 'dócil',
  true, true, true, false, 'nenhuma'
);
```

---

## 🤖 Bonus: Entender a IA

Quando score >= 70%, a IA (GPT-4) faz:

```
1. Analisa o perfil do adotante + dados históricos da raça
2. Gera análise com:
   - ✅ Pontos positivos
   - ⚠️ Desafios potenciais
   - 💡 Recomendações práticas
```

**Exemplo de output:**

```
Pontos Positivos:
Bob é um Labrador amigável que combina perfeitamente com seu estilo de vida ativo.
Você tem espaço suficiente e experiência para cuidar bem.

Desafios:
Labradores soltam bastante pelo - você precisa de aspirador potente.

Recomendações:
Invista em grooming mensal e escove 3x por semana.
```

---

## ❓ Dúvidas?

**P: Qual é o mínimo de score?**
R: 70% para aparecer no app. Abaixo disso, pet fica invisível.

**P: Score pode ser negativo?**
R: Não, mínimo é 0% (com penalidades severas).

**P: A IA interfere no score?**
R: Não! Score é 100% matemático. IA vem DEPOIS, como análise.

**P: Posso testar sem IA?**
R: Sim! Score numérico funciona mesmo sem OpenAI key. A IA é bônus.

---

**Última atualização:** 19 de outubro de 2025
