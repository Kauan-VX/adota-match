# 🤖 Sistema de Raças com IA - Documentação

## Visão Geral

O sistema agora utiliza **Inteligência Artificial (OpenAI GPT-4o-mini)** para gerar automaticamente todas as informações científicas de raças quando um admin cadastra uma nova raça.

## Como Funciona

### 1️⃣ Admin Informa Apenas 2 Campos

- **Nome da Raça**: Ex: "Labrador Retriever", "Persa", "Vira-lata"
- **Espécie**: Cão 🐕 / Gato 🐈 / Outro 🐾

### 2️⃣ IA Processa e Gera Automaticamente

A Edge Function `complete-breed-info` é chamada e a IA (GPT-4o-mini) analisa e retorna:

#### 📊 Características Físicas

- `size_category`: Porte (pequeno/médio/grande)
- `weight_min` / `weight_max`: Faixa de peso em kg
- `lifespan_min` / `lifespan_max`: Expectativa de vida em anos

#### 🧬 Temperamento e Comportamento

- `temperament_traits`: 5 traços comportamentais principais
- `energy_level`: Nível de energia (baixo/médio/alto)
- `training_difficulty`: Dificuldade de treinamento (fácil/médio/difícil)
- `barking_level`: Nível de vocalização (baixo/médio/alto)

#### 👨‍👩‍👧 Compatibilidade

- `good_with_children`: Bom com crianças (boolean)
- `good_with_other_pets`: Bom com outros pets (boolean)
- `apartment_friendly`: Ideal para apartamento (boolean)

#### 🛁 Cuidados

- `exercise_needs`: Necessidade de exercícios (mínimo/moderado/intenso)
- `grooming_needs`: Necessidade de tosa (baixo/médio/alto)
- `health_considerations`: Principais preocupações de saúde
- `care_tips`: Dicas práticas de cuidado (150-250 caracteres)

#### 🌍 Origem e História

- `origin_country`: País de origem
- `historical_purpose`: Propósito histórico da raça (100-200 caracteres)
- `fun_facts`: Curiosidades interessantes (100-150 caracteres)
- `recognition_status`: Status de reconhecimento (reconhecida/emergente/experimental)
- `recommended_experience`: Experiência recomendada (iniciante/intermediário/avançada)

### 3️⃣ Dados Inseridos no Banco

A raça é criada com **25 campos completos** preenchidos cientificamente pela IA!

## Arquitetura Técnica

```
Admin Cadastra Raça (Nome + Espécie)
         ↓
AdminDashboard.handleSaveBreed()
         ↓
Supabase Edge Function: complete-breed-info
         ↓
OpenAI API (GPT-4o-mini)
    - Prompt especializado em raças
    - Temperature: 0.3 (respostas precisas)
    - Max tokens: 1000
         ↓
Retorna JSON com 23 campos científicos
         ↓
Inserido na tabela `breeds`
         ↓
Disponível no select de raças (InstitutionDashboard)
         ↓
Usado no Match AI (calculate-match function)
```

## Exemplo de Uso

### Input do Admin

```json
{
  "name": "Golden Retriever",
  "species": "dog"
}
```

### Output da IA (Exemplo)

```json
{
  "name": "Golden Retriever",
  "species": "dog",
  "size_category": "grande",
  "historical_purpose": "Criado na Escócia no século XIX para recuperar aves aquáticas durante caçadas, combinando habilidades de natação e boca macia.",
  "temperament_traits": [
    "amigável",
    "inteligente",
    "leal",
    "dócil",
    "brincalhão"
  ],
  "energy_level": "alto",
  "exercise_needs": "intenso",
  "grooming_needs": "medio",
  "training_difficulty": "facil",
  "good_with_children": true,
  "good_with_other_pets": true,
  "apartment_friendly": false,
  "barking_level": "medio",
  "health_considerations": "Propenso a displasia de quadril, problemas cardíacos e câncer. Exames regulares são essenciais.",
  "lifespan_min": 10,
  "lifespan_max": 12,
  "weight_min": 25,
  "weight_max": 34,
  "origin_country": "Escócia",
  "recognition_status": "reconhecida",
  "recommended_experience": "iniciante",
  "care_tips": "Precisa de pelo menos 1h de exercício diário, incluindo natação. Escovação 3x por semana para evitar nós. Ama atividades com a família.",
  "fun_facts": "São excelentes cães terapêuticos e de resgate aquático. O filme 'Air Bud' popularizou a raça nos anos 90.",
  "is_active": true
}
```

## Modelo de IA Utilizado

**OpenAI GPT-4o-mini**

- ✅ Modelo otimizado para tarefas específicas
- ✅ Baixo custo (~60-80% mais barato que GPT-4)
- ✅ Rápido (~500ms de resposta)
- ✅ Preciso com temperature 0.3
- ✅ JSON mode para respostas estruturadas

### Por que GPT-4o-mini?

1. **Precisão**: Informações baseadas em estudos veterinários
2. **Custo-benefício**: Ideal para scale (muitas raças)
3. **Velocidade**: Experiência fluida para o admin
4. **Confiabilidade**: Modelo estável e bem testado

## Interface Admin

### Modal Criação (Simplificado)

```
┌─────────────────────────────────────┐
│  🤖 Nova Raça com IA               │
├─────────────────────────────────────┤
│                                     │
│  Nome da Raça *                     │
│  [Labrador Retriever          ]     │
│                                     │
│  Espécie *                          │
│  [🐕 Cão                      ▼]    │
│                                     │
│  ┌──────────────────────────────┐  │
│  │ ✨ Informações geradas por IA│  │
│  │ • Características físicas    │  │
│  │ • Temperamento               │  │
│  │ • Compatibilidade            │  │
│  │ • Cuidados                   │  │
│  │ • Origem                     │  │
│  └──────────────────────────────┘  │
│                                     │
│          [Cancelar] [✨ Criar com IA]│
└─────────────────────────────────────┘
```

### Modal Edição (Completo)

Mostra **todos os 25 campos** para edição manual caso necessário.

## Estados da Criação

1. **Digitando**: Admin preenche nome + espécie
2. **Clique "Criar com IA"**: Toast "🤖 IA Trabalhando..."
3. **Processando**: Spinner animado + "IA Analisando..."
4. **Sucesso**: Toast "✨ Raça criada com IA!" + Tabela atualizada
5. **Erro**: Toast com mensagem do erro + Sugestão

## Tratamento de Erros

### Possíveis Erros

- ❌ Nome vazio
- ❌ OpenAI API indisponível
- ❌ JSON inválido retornado pela IA
- ❌ Campo obrigatório ausente
- ❌ Erro ao inserir no banco

### Mensagens Amigáveis

```typescript
// Nome vazio
"Nome da raça é obrigatório";

// Erro API
"Erro ao gerar informações com IA - Tente novamente";

// Erro banco
"Erro ao salvar raça - Verifique sua conexão";
```

## Raças Especiais

### SRD / Vira-lata

A IA é instruída a gerar informações **genéricas mas positivas**:

```json
{
  "name": "SRD (Sem Raça Definida)",
  "species": "dog",
  "temperament_traits": ["adaptável", "resiliente", "único", "inteligente", "leal"],
  "historical_purpose": "Cães de origem mista, resultado de cruzamentos naturais. Cada SRD é único em aparência e personalidade.",
  "care_tips": "Avalie individualmente cada pet. SRDs tendem a ser saudáveis e adaptáveis, mas necessidades variam.",
  ...
}
```

## Performance

### Métricas Esperadas

- ⏱️ **Tempo de resposta**: 1-3 segundos
- 💰 **Custo por raça**: ~$0.001 USD
- ✅ **Taxa de sucesso**: >95%
- 🔄 **Retry automático**: Implementar em v2

### Otimizações Futuras

1. Cache de raças comuns
2. Validação de duplicatas antes de chamar IA
3. Batch processing para múltiplas raças
4. Fallback para dados genéricos se IA falhar

## Segurança

### Validação de Input

```typescript
// Frontend
if (!breedForm.name.trim()) {
  toast.error("Nome obrigatório");
  return;
}

// Edge Function
if (!breedName || !species) {
  throw new Error("Nome e espécie são obrigatórios");
}
```

### Sanitização

- ✅ Nome da raça: limitado a 100 caracteres
- ✅ JSON parsing com try-catch
- ✅ Validação de campos obrigatórios
- ✅ Tipo checking em todos os campos

## Logs e Debug

### Edge Function Logs

```
🐾 Completando informações para: Labrador Retriever (dog)
📝 Resposta da IA: { "size_category": "grande", ... }
✅ Dados completos gerados: {...}
```

### Frontend Toasts

```
🤖 IA Trabalhando...
  Gerando informações científicas para Labrador Retriever...

✨ Raça criada com IA!
  Labrador Retriever cadastrada com informações completas
```

## Integração com Match System

As informações geradas pela IA são **imediatamente utilizadas** no sistema de match:

```typescript
// calculate-match/index.ts
const breedInfo = `
INFORMAÇÕES DA RAÇA (${breed.name}):
- Propósito histórico: ${breed.historical_purpose}
- Temperamento característico: ${breed.temperament_traits.join(", ")}
- Nível de energia: ${breed.energy_level}
- Experiência recomendada: ${breed.recommended_experience}
...
`;
```

## Próximos Passos

1. ✅ Deploy da Edge Function `complete-breed-info`
2. ✅ Testar criação de raça no Admin
3. ✅ Validar qualidade das respostas da IA
4. 📋 Implementar retry automático
5. 📋 Criar dashboard de analytics de raças
6. 📋 Permitir edição fina de campos após criação

## Variáveis de Ambiente Necessárias

```bash
# Supabase Dashboard > Settings > Edge Functions > Secrets
OPENAI_API_KEY=sk-...
```

## Custos Estimados

### GPT-4o-mini Pricing

- **Input**: $0.150 / 1M tokens
- **Output**: $0.600 / 1M tokens

### Por Raça (Estimativa)

- Input: ~500 tokens × $0.150/1M = $0.000075
- Output: ~800 tokens × $0.600/1M = $0.000480
- **Total**: ~$0.0006 por raça

### 1000 Raças

- **Custo total**: ~$0.60 USD
- **Extremamente econômico!**

---

**Criado em**: 11/10/2025  
**Versão**: 1.0  
**Modelo IA**: OpenAI GPT-4o-mini  
**Status**: ✅ Implementado e testável
