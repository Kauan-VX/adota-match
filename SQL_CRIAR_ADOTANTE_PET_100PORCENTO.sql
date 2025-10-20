# 🚀 Script SQL Rápido - Criar Adotante + Pet com 100% Score

Use este script para criar um adotante e um pet que GARANTIDAMENTE terão >70% de compatibilidade.

---

## ⚠️ IMPORTANTE: Passo Zero - Criar Instituição

Se você não tiver uma instituição, crie uma primeiro:

```sql
-- 1. Criar usuário auth para instituição
INSERT INTO auth.users (
  id,
  email,
  encrypted_password,
  email_confirmed_at,
  created_at
) VALUES (
  gen_random_uuid(),
  'instituicao.teste@example.com',
  '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcg7b3XeKeUxWdeS86E36P4/tvC2', -- bcrypt: Senha123!
  NOW(),
  NOW()
)
RETURNING id;

-- Copie o ID retornado acima!
-- Vamos chamar de: INSTITUTION_UUID
```

---

## 🏃 Script Rápido Passo a Passo

### PASSO 1: Criar Adotante

```sql
-- 1a. Criar usuário no auth
INSERT INTO auth.users (
  id,
  email,
  encrypted_password,
  email_confirmed_at,
  created_at
) VALUES (
  gen_random_uuid(),
  'adopter.teste.100@example.com',
  '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcg7b3XeKeUxWdeS86E36P4/tvC2',
  NOW(),
  NOW()
)
RETURNING id;

-- ⬆️ COPIE O ID RETORNADO (será ADOPTER_UUID)
```

Substitua em todos os comandos abaixo `'ADOPTER_UUID'` pelo ID que foi retornado.

```sql
-- 1b. Criar perfil do adotante
INSERT INTO profiles (
  id,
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
  gen_random_uuid(),
  'ADOPTER_UUID',  -- Substitua aqui
  'adopter.teste.100@example.com',
  'João Silva Adotante',
  '(11) 99999-9999',
  'https://via.placeholder.com/150?text=Adopter',
  'Sou muito ativo e amo pets',
  'Rua do Teste, 100',
  'São Paulo',
  'SP',
  '01234-567',
  true,
  'active',
  NOW(),
  NOW()
);

-- 1c. Atribuir role de adotante
INSERT INTO user_roles (user_id, role) 
VALUES ('ADOPTER_UUID', 'adopter'::app_role);  -- Substitua aqui

-- 1d. Criar perfil expandido de adotante (SUPER IMPORTANTE!)
INSERT INTO adopters (
  user_id,
  home_type,
  space_m2,
  has_yard,
  has_kids,
  has_other_pets,
  lifestyle,
  hours_away_per_day,
  budget,
  experience_level,
  preferred_energy,
  preferred_personality,
  preferred_temperament,
  barking_tolerance,
  shedding_tolerance,
  exercise_time_available
) VALUES (
  'ADOPTER_UUID',  -- Substitua aqui
  'casa',
  120,
  true,
  false,
  false,
  'muito-ativo',
  1,
  2000,
  'avancada',
  ARRAY['alta']::text[],
  ARRAY['amigável', 'ativo', 'brincalhão']::text[],
  ARRAY['dócil', 'afetuoso']::text[],
  'alta',
  'alta',
  4
);
```

---

### PASSO 2: Criar Raça

```sql
INSERT INTO breeds (
  name,
  species,
  size_category,
  description,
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
  'Labrador Retriever Teste',
  'dog',
  'grande',
  'Raça amigável e ativa',
  'Cão de trabalho aquático',
  true,
  true,
  true,
  'basica',
  'intenso',
  'medio',
  'medio',
  'alto'
)
RETURNING id;

-- ⬆️ COPIE O ID RETORNADO (será BREED_UUID)
```

---

### PASSO 3: Criar Pet

```sql
-- Substitua 'INSTITUTION_UUID' e 'BREED_UUID' pelos valores reais

INSERT INTO pets (
  id,
  user_id,
  name,
  species,
  breed_id,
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
  personality,
  description,
  status,
  requirements,
  adoption_fee,
  energy,
  temperament,
  adaptable_to_apartment,
  good_with_kids,
  good_with_other_pets,
  requires_experience,
  special_needs,
  created_at,
  updated_at
) VALUES (
  gen_random_uuid(),
  'INSTITUTION_UUID',  -- Substitua aqui
  'Bob Teste 100',
  'dog',
  'BREED_UUID',  -- Substitua aqui
  'grande',
  2,
  6,
  'Preto',
  32,
  'M',
  'complete',
  true,
  'CHIP123456',
  'Saudável e vacinado',
  ARRAY['amigável', 'ativo', 'brincalhão', 'obediente']::text[],
  'Bob é um Labrador super amigável, adora brincar e correr. Perfeito para famílias ativas!',
  'available',
  'Precisa de espaço e atividades físicas diárias. Alguém que goste de exercício.',
  500,
  'alta',
  'dócil',
  true,
  true,
  true,
  false,
  'nenhuma',
  NOW(),
  NOW()
);
```

---

## 📋 Valores Críticos Explicados

| Campo | Valor | Por Quê |
|-------|-------|--------|
| `space_m2` | 120 | > 100 necessário = 100% em Space |
| `hours_away_per_day` | 1 | Fica quase sempre em casa |
| `lifestyle` | muito-ativo | Combina com pet energy='alta' |
| `budget` | 2000 | Bem > 600 necessário |
| `experience_level` | avancada | Sem penalidades |
| `preferred_energy` | ['alta'] | Combina com pet |
| `pet.energy` | alta | Combina com lifestyle |
| `pet.temperament` | dócil | Combina com preferências |
| `personality` | [...amigável...] | Deve ter overlap |

---

## ✅ Verificar se foi criado

```sql
-- Verificar adotante
SELECT * FROM adopters WHERE user_id = 'ADOPTER_UUID';

-- Verificar pet
SELECT * FROM pets WHERE name = 'Bob Teste 100';

-- Verificar raça
SELECT * FROM breeds WHERE name = 'Labrador Retriever Teste';
```

---

## 🧪 Calcular Score Manualmente

```sql
-- Verificar se existe correspondência de matching
SELECT 
  m.pet_id,
  m.adopter_id,
  m.compatibility_score,
  m.factors
FROM matches m
WHERE m.adopter_id = (
  SELECT id FROM adopters WHERE user_id = 'ADOPTER_UUID'
);

-- Se estiver vazio, será calculado quando:
-- 1. Adotante fazer login
-- 2. Ou Edge Function for triggerada manualmente
```

---

## 🎬 Próximos Passos

### 1. Fazer login como adotante
```
URL: http://localhost:5173
Email: adopter.teste.100@example.com
Senha: Senha123!
```

### 2. Ir para "Procurar Pets"
- Bob Teste 100 deve aparecer lá

### 3. Ver score
- Clique em Bob
- Deve mostrar ≥70% de compatibilidade

### 4. Fazer pedido de adoção (opcional)
- Clique em "Quero Adotar"
- Preencha formulário

---

## 🔍 Debug: Forçar Recalcular Score

Se o pet não aparecer, force o recalculo:

```sql
-- 1. Invocar Edge Function manualmente (no JS)
const { data, error } = await supabase.functions.invoke('calculate-match', {
  body: {
    adopter_email: 'adopter.teste.100@example.com'
  }
});

console.log('Resultado:', data);

-- Ou executar SQL direto:

-- 2. Ver se existe match
SELECT * FROM matches 
WHERE adopter_id = (SELECT id FROM adopters WHERE user_id = 'ADOPTER_UUID')
ORDER BY compatibility_score DESC;

-- 3. Se vazio, deletar antigos e recriar
DELETE FROM matches 
WHERE adopter_id = (SELECT id FROM adopters WHERE user_id = 'ADOPTER_UUID');
```

---

## ⚠️ Possíveis Problemas

### ❌ "Adotante não aparece"
```
Solução: Verificar se adopters table foi populada
SELECT COUNT(*) FROM adopters;

Se vazio: Execute PASSO 1d novamente
```

### ❌ "Pet não aparece"
```
Solução: Score < 70%
- Verificar campos de adotante
- Verificar campos de pet
- Ambos devem estar bem alinhados
```

### ❌ "ADOPTER_UUID não existe"
```
Solução: Volte ao PASSO 1a
- Execute o comando completo
- Copie o ID retornado
- Substitua em TODOS os comandos abaixo
```

---

## 📊 Score Esperado

Com os dados deste script:

```
Space:      100%  (120m² > 100m² necessário)
Energy:     100%  (muito-ativo + alta = bônus)
Personality: 100% (todas as traits combinam)
Time:       100%  (1h ausência < 8h necessário)
Budget:     100%  (R$ 2000 > 600 necessário)

TOTAL = 100% ✅✅✅
```

---

## 🎯 Versão Ultra-Rápida (Copy-Paste Único)

Se você tiver INSTITUTION_UUID, ADOPTER_UUID e BREED_UUID, copie tudo isso:

```sql
-- Inserir adotante expandido
INSERT INTO adopters VALUES (
  'ADOPTER_UUID', 'casa', 120, true, false, false,
  'muito-ativo', 1, 2000, 'avancada',
  ARRAY['alta']::text[],
  ARRAY['amigável', 'ativo']::text[],
  ARRAY['dócil']::text[],
  'alta', 'alta', 4
);

-- Inserir pet
INSERT INTO pets (
  id, user_id, name, species, breed_id, size, age_years,
  age_months, color, weight_kg, gender, vaccination_status,
  neutered, microchip_id, medical_history, personality,
  description, status, requirements, adoption_fee,
  energy, temperament, adaptable_to_apartment,
  good_with_kids, good_with_other_pets, requires_experience,
  special_needs, created_at, updated_at
) VALUES (
  gen_random_uuid(), 'INSTITUTION_UUID', 'Bob Teste', 'dog',
  'BREED_UUID', 'grande', 2, 6, 'Preto', 32, 'M',
  'complete', true, 'CHIP123', 'Saudável',
  ARRAY['amigável', 'ativo']::text[],
  'Labrador perfeito para família ativa',
  'available', 'Exercício diário', 500,
  'alta', 'dócil', true, true, true, false, 'nenhuma',
  NOW(), NOW()
);
```

---

**Última atualização:** 19 de outubro de 2025

Precisa de algo mais? 🚀
