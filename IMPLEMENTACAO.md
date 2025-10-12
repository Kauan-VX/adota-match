# Plano de Finalização do Sistema Adopt Spark

## 🎯 Objetivo

Finalizar o sistema de adoção com matching por IA, corrigindo falhas e implementando funcionalidades críticas.

## ✅ Concluído

### 1. **Migration de Raças (breeds)**

- ✅ Arquivo: `supabase/migrations/20251011_create_breeds_table.sql`
- ✅ Tabela `breeds` com informações detalhadas de raças
- ✅ 11 raças de cães populares cadastradas com dados baseados em estudos
- ✅ 5 raças de gatos cadastradas
- ✅ Campos incluem: temperamento histórico, compatibilidades, necessidades de cuidado, dificuldade de treinamento
- ✅ Novos campos em `pets`: `breed_id`, `socialization_level`, `training_level`, `vocalization_level`, `shedding_level`, `grooming_frequency`

### 2. **Hook use-breeds**

- ✅ Arquivo: `src/hooks/use-breeds.ts`
- ✅ Busca raças ativas do banco
- ✅ Filtro por espécie (dog/cat/other)
- ✅ Função refetch incluída

### 3. **Componente AdopterAvatar**

- ✅ Arquivo: `src/components/ui/adopter-avatar.tsx`
- ✅ Mostra foto do adotante ou iniciais coloridas
- ✅ Cores automáticas baseadas no nome
- ✅ 3 tamanhos disponíveis (sm, md, lg)

### 4. **Fluxo de Aprovação/Rejeição Corrigido**

- ✅ Atualizado `handleApproveApplication` no InstitutionDashboard
- ✅ Ao aprovar uma adoção:
  - ✅ Marca pet como adotado (adopted, adopted_at, adopted_by)
  - ✅ Rejeita automaticamente todas as outras candidaturas pendentes
  - ✅ Cria notificação carinhosa para adotante aprovado
  - ✅ Cria notificações empáticas para adotantes rejeitados
  - ✅ Atualiza listas de pets e aplicações

### 5. **Hook use-pets Atualizado**

- ✅ Adicionada função `refetch` para recarregar pets após mudanças

---

## 🔄 Próximos Passos (Em Ordem de Prioridade)

### CRÍTICO - Aplicar Migrations

```bash
# 1. Aplicar migration de raças
# Acesse Supabase Dashboard > SQL Editor
# Execute: supabase/migrations/20251011_create_breeds_table.sql

# 2. Aplicar migration de sistema de adoção (se ainda não aplicou)
# Execute: supabase/migrations/20251011_adoption_system.sql
```

### PASSO 1: Atualizar InstitutionDashboard - Select de Raças

**Arquivo:** `src/pages/dashboard/InstitutionDashboard.tsx`

**Mudanças necessárias:**

1. **Importar hooks e componentes:**

```typescript
import { useBreeds } from "@/hooks/use-breeds";
import { AdopterAvatar } from "@/components/ui/adopter-avatar";
```

2. **Adicionar hook de raças:**

```typescript
const { breeds, loading: breedsLoading } = useBreeds("dog"); // ou gerenciar espécie dinamicamente
```

3. **Substituir Input de raça por Select (linha ~952):**

```typescript
<div>
  <Label htmlFor="pet-breed">Raça *</Label>
  <Select
    value={newPetForm.breed_id}
    onValueChange={(value) => setNewPetForm({ ...newPetForm, breed_id: value })}
  >
    <SelectTrigger>
      <SelectValue placeholder="Selecione a raça" />
    </SelectTrigger>
    <SelectContent>
      {breeds.map((breed) => (
        <SelectItem key={breed.id} value={breed.id}>
          {breed.name}
        </SelectItem>
      ))}
    </SelectContent>
  </Select>
</div>
```

4. **Adicionar novos campos ao formulário:**

```typescript
// Após campo de raça
<div>
  <Label htmlFor="pet-socialization">Nível de Socialização</Label>
  <Select id="pet-socialization" ...>
    <SelectItem value="baixo">Baixo</SelectItem>
    <SelectItem value="medio">Médio</SelectItem>
    <SelectItem value="alto">Alto</SelectItem>
  </Select>
</div>

<div>
  <Label htmlFor="pet-training">Nível de Treinamento</Label>
  <Select id="pet-training" ...>
    <SelectItem value="nenhum">Nenhum</SelectItem>
    <SelectItem value="basico">Básico</SelectItem>
    <SelectItem value="intermediario">Intermediário</SelectItem>
    <SelectItem value="avancado">Avançado</SelectItem>
  </Select>
</div>
```

5. **Mostrar nome e avatar do adotante nos cards de candidatos:**

Localizar onde as aplicações são renderizadas e adicionar:

```typescript
<div className="flex items-center gap-3 mb-3">
  <AdopterAvatar
    name={application.adopter.name}
    avatar={application.adopter.avatar}
    size="md"
  />
  <div>
    <p className="font-semibold">{application.adopter.name}</p>
    <p className="text-sm text-muted-foreground">
      {application.compatibility}% compatibilidade
    </p>
  </div>
</div>
```

---

### PASSO 2: Atualizar calculate-match (Edge Function)

**Arquivo:** `supabase/functions/calculate-match/index.ts`

**Mudanças necessárias:**

1. **Buscar dados da raça junto com o pet:**

```typescript
const { data: pets, error: petsError } = await supabase
  .from("pets")
  .select(
    `
    *,
    breed:breed_id (
      name,
      description,
      historical_purpose,
      temperament_traits,
      energy_level,
      size_category,
      good_with_children,
      good_with_other_dogs,
      good_with_cats,
      apartment_friendly,
      grooming_needs,
      shedding_level,
      vocalization_level,
      exercise_needs,
      training_difficulty,
      recommended_experience,
      care_tips,
      fun_facts
    )
  `
  )
  .in("id", pet_ids);
```

2. **Atualizar cálculo numérico para considerar raça:**

```typescript
function calculateNumericScore(
  pet: any,
  adopter: any,
  breed: any
): { score: number; factors: CompatibilityFactors } {
  // ... código existente ...

  // Adicionar fatores baseados na raça
  if (breed) {
    // Penalidade se raça não é boa com crianças mas adotante tem crianças
    if (!breed.good_with_children && adopter.has_kids) penalties += 25;

    // Penalidade se raça não é boa com outros cães mas adotante tem outros pets
    if (!breed.good_with_other_dogs && adopter.has_other_pets) penalties += 20;

    // Penalidade se raça não é adequada para apartamento mas adotante mora em apartamento
    if (!breed.apartment_friendly && adopter.home_type === "apartamento")
      penalties += 15;

    // Penalidade se raça requer experiência avançada mas adotante é iniciante
    if (
      breed.recommended_experience === "avancada" &&
      adopter.experience_level === "nenhuma"
    )
      penalties += 30;

    // Bônus se experiência do adotante corresponde à recomendação
    if (breed.recommended_experience === adopter.experience_level) {
      score += 10;
    }
  }

  // ... resto do código ...
}
```

3. **Melhorar prompt da IA com dados da raça:**

```typescript
const prompt = `Analise a compatibilidade entre este adotante e este pet para adoção, considerando as características históricas e comportamentais da raça:

ADOTANTE:
- Tipo de moradia: ${adopter.home_type}
- Espaço (m²): ${adopter.space_m2}
- Tem quintal: ${adopter.has_yard ? "Sim" : "Não"}
- Tem crianças: ${adopter.has_kids ? "Sim" : "Não"}
- Tem outros pets: ${adopter.has_other_pets ? "Sim" : "Não"}
- Estilo de vida: ${adopter.lifestyle}
- Horas fora de casa por dia: ${adopter.hours_away_per_day}
- Orçamento mensal: R$ ${adopter.budget}
- Nível de experiência: ${adopter.experience_level}

PET:
- Nome: ${pet.name}
- Espécie: ${pet.species}
- Raça: ${pet.breed?.name || "Não especificada"}
${
  pet.breed
    ? `
INFORMAÇÕES DA RAÇA (${pet.breed.name}):
- Propósito histórico: ${pet.breed.historical_purpose}
- Temperamento característico: ${pet.breed.temperament_traits?.join(", ")}
- Nível de energia típico: ${pet.breed.energy_level}
- Adequado para crianças: ${pet.breed.good_with_children ? "Sim" : "Não"}
- Convive bem com outros cães: ${pet.breed.good_with_other_dogs ? "Sim" : "Não"}
- Adaptável a apartamento: ${pet.breed.apartment_friendly ? "Sim" : "Não"}
- Necessidades de grooming: ${pet.breed.grooming_needs}
- Nível de queda de pelo: ${pet.breed.shedding_level}
- Nível de vocalização: ${pet.breed.vocalization_level}
- Necessidades de exercício: ${pet.breed.exercise_needs}
- Dificuldade de treinamento: ${pet.breed.training_difficulty}
- Experiência recomendada: ${pet.breed.recommended_experience}
- Fatos interessantes: ${pet.breed.fun_facts}
- Dicas de cuidado: ${pet.breed.care_tips}
`
    : ""
}
- Idade: ${pet.age_years} anos${
  pet.age_months > 0 ? ` e ${pet.age_months} meses` : ""
}
- Porte: ${pet.size}
- Nível de energia individual: ${pet.energy}
- Temperamento individual: ${pet.temperament}
- Personalidade: ${pet.personality?.join(", ")}
- Nível de socialização atual: ${pet.socialization_level}
- Nível de treinamento atual: ${pet.training_level}
- Necessidades especiais: ${pet.special_needs}
- Bom com crianças: ${pet.good_with_kids ? "Sim" : "Não"}
- Bom com outros pets: ${pet.good_with_other_pets ? "Sim" : "Não"}
- Requer experiência: ${pet.requires_experience ? "Sim" : "Não"}
- Adaptável a apartamento: ${pet.adaptable_to_apartment ? "Sim" : "Não"}

SCORE NUMÉRICO CALCULADO: ${numericScore}/100

Com base nessas informações E considerando as características históricas e comportamentais típicas da raça ${
  pet.breed?.name
}, forneça uma análise breve (máximo 3 parágrafos) sobre:
1. Pontos positivos da compatibilidade (considerando a raça e o indivíduo)
2. Possíveis desafios ou preocupações (baseados em estudos sobre a raça e perfil do adotante)
3. Recomendações específicas para este match (levando em conta necessidades típicas da raça)

Seja direto e objetivo, focando nos aspectos mais relevantes. Mencione características históricas da raça quando relevante para a compatibilidade.`;
```

---

### PASSO 3: Atualizar AdopterDashboard

**Arquivo:** `src/pages/dashboard/AdopterDashboard.tsx`

**Mudanças necessárias:**

1. **Importar hooks:**

```typescript
import { useBreeds } from "@/hooks/use-breeds";
```

2. **Adicionar hook:**

```typescript
const { breeds } = useBreeds();
```

3. **Substituir input de raça por Select no filtro (linha ~1081):**

```typescript
<div>
  <Label htmlFor="filter-breed">Raça</Label>
  <Select
    value={filters.breed_id}
    onValueChange={(value) => setFilters({ ...filters, breed_id: value })}
  >
    <SelectTrigger>
      <SelectValue placeholder="Todas as raças" />
    </SelectTrigger>
    <SelectContent>
      <SelectItem value="all">Todas as raças</SelectItem>
      {breeds.map((breed) => (
        <SelectItem key={breed.id} value={breed.id}>
          {breed.name}
        </SelectItem>
      ))}
    </SelectContent>
  </Select>
</div>
```

4. **Melhorar exibição de aplicações rejeitadas:**

Localizar onde aplicações rejeitadas são mostradas e adicionar feedback específico:

```typescript
{
  application.status === "rejected" && application.pet.adopted && (
    <Alert className="mb-4">
      <Info className="h-4 w-4" />
      <AlertTitle>Pet já foi adotado</AlertTitle>
      <AlertDescription>
        Infelizmente {application.pet.name} já encontrou um lar. Não desanime!
        Continue procurando, há muitos outros pets esperando por você. ❤️
      </AlertDescription>
    </Alert>
  );
}
```

5. **Mostrar análise da IA em matches:**

Localizar seção de matches e adicionar:

```typescript
{
  match.ai_analysis && (
    <div className="mt-3 p-3 bg-muted rounded-lg">
      <p className="text-sm font-medium mb-2 flex items-center gap-2">
        <Sparkles className="h-4 w-4 text-primary" />
        Análise Especializada
      </p>
      <p className="text-sm text-muted-foreground whitespace-pre-line">
        {match.ai_analysis}
      </p>
    </div>
  );
}
```

---

### PASSO 4: Criar Painel Administrativo (Opcional mas Recomendado)

**Criar arquivo:** `src/pages/dashboard/AdminDashboard.tsx`

**Funcionalidades:**

- Listar todas as raças
- Adicionar nova raça
- Editar raça existente
- Desativar/ativar raça
- Visualizar estatísticas de uso

---

### PASSO 5: Adicionar Validações

**Arquivo:** `src/pages/dashboard/InstitutionDashboard.tsx`

```typescript
const handleCreatePet = async () => {
  // Validações
  const name = (document.getElementById("pet-name") as HTMLInputElement)?.value;
  const age = (document.getElementById("pet-age") as HTMLInputElement)?.value;
  const breedId = newPetForm.breed_id;

  if (!name || !age || !breedId) {
    toast.error("Por favor, preencha todos os campos obrigatórios");
    return;
  }

  if (newPetImages.length === 0) {
    toast.error("Adicione pelo menos uma foto do pet");
    return;
  }

  // ... resto do código ...
};
```

---

## 📋 Checklist de Testes

Após implementar as mudanças acima, teste:

- [ ] Aplicar as migrations no Supabase
- [ ] Criar novo pet com raça selecionada funciona
- [ ] Filtros de raça funcionam no painel do adotante
- [ ] Match por IA inclui análise da raça
- [ ] Aprovar adoção:
  - [ ] Marca pet como adotado
  - [ ] Rejeita outras candidaturas
  - [ ] Envia notificação para aprovado
  - [ ] Envia notificações para rejeitados
  - [ ] Pet aparece com badge "Adotado"
  - [ ] Filtro de "Adotados" funciona
- [ ] Avatar do adotante aparece nos cards
- [ ] Perguntas adicionais funcionam corretamente
- [ ] Respostas aparecem para instituição
- [ ] Badges de perguntas atualizam corretamente

---

## 🚨 Comandos Importantes

```bash
# Aplicar migrations
# Copiar conteúdo dos arquivos SQL e executar no Supabase Dashboard > SQL Editor

# Verificar erros de compilação
npm run build

# Testar localmente
npm run dev
```

---

## 📝 Notas Importantes

1. **Raças vs Breeds**: A tabela usa `breeds` em inglês no banco, mas apresenta "Raças" na UI
2. **TypeScript Types**: Após aplicar migration, talvez precise regenerar types do Supabase
3. **IA Analysis**: Requer `OPENAI_API_KEY` configurada no Supabase Edge Functions
4. **Performance**: Considere cache para lista de raças (raramente muda)
5. **Imagens**: Certifique-se de que storage policies permitem upload de fotos

---

## 🎨 Melhorias de UX Sugeridas

1. **Loading States**: Adicionar skeletons durante carregamento
2. **Error Boundaries**: Capturar erros e mostrar fallback amigável
3. **Toast Messages**: Padronizar mensagens de sucesso/erro
4. **Confirmações**: Adicionar diálogos de confirmação em ações críticas
5. **Acessibilidade**: Garantir labels e aria-labels corretos
6. **Mobile**: Testar responsividade em dispositivos móveis

---

## 🔗 Arquivos Modificados/Criados

### Criados:

- ✅ `supabase/migrations/20251011_create_breeds_table.sql`
- ✅ `src/hooks/use-breeds.ts`
- ✅ `src/components/ui/adopter-avatar.tsx`
- ✅ `IMPLEMENTACAO.md` (este arquivo)

### Modificados:

- ✅ `src/hooks/use-pets.ts` (added refetch)
- ✅ `src/pages/dashboard/InstitutionDashboard.tsx` (handleApproveApplication)

### A Modificar:

- ⏳ `src/pages/dashboard/InstitutionDashboard.tsx` (breed select, avatar, novos campos)
- ⏳ `src/pages/dashboard/AdopterDashboard.tsx` (breed select, melhor exibição de rejeitados)
- ⏳ `supabase/functions/calculate-match/index.ts` (análise de raça melhorada)

---

**Status Geral**: 40% Completo
**Prioridade**: Aplicar migrations primeiro, depois atualizar dashboards
