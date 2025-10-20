# 🐛 Corrigido: Score 0% em Candidaturas

## 🚨 O Problema

Quando um adotante se candidatava a um pet:

- ✅ Na seção **"Pets Compatíveis"**: Score mostrava **75%** (correto)
- ❌ Após clicar **"Candidatar-se"**:
  - Em **"Minhas Candidaturas"**: Score **0%**
  - No **painel da instituição**: Score **0%** com "Match Baixo"

---

## 🔍 Root Cause Identificado

### Fluxo Anterior (Bugado):

1. **Frontend** calcula score com `calculateCompatibility()`

   ```tsx
   const matches = pets.map((pet) => ({
     pet: transformedPet,
     ...calculateCompatibility(transformedPet, transformedAdopter), // Score = 75
   }));
   ```

2. **Usuário clica "Candidatar-se"**

   ```tsx
   const { error } = await supabase.from("applications").insert({
     pet_id: petId,
     adopter_id: adopter.id,
     status: "pending",
     motivation: "Gostaria de adotar este pet!",
     // ❌ AQUI: compatibility_score NÃO ERA ENVIADO!
     created_at: new Date().toISOString(),
   });
   ```

3. **Banco de dados** recebe:

   ```sql
   INSERT INTO applications (pet_id, adopter_id, status, compatibility_score)
   VALUES (uuid1, uuid2, 'pending', NULL);  -- ❌ NULL!
   ```

4. **Frontend exibe** a candidatura:
   - Busca `applications.compatibility_score`
   - Encontra: `NULL` → Mostra como **0%** ❌

---

## ✅ Solução Aplicada

### Antes:

```tsx
const handleApplyForPet = async (petId: string) => {
  // ...
  const { error } = await supabase.from("applications").insert({
    pet_id: petId,
    adopter_id: adopter.id,
    status: "pending",
    motivation: "Gostaria de adotar este pet!",
    created_at: new Date().toISOString(),
    // ❌ Sem compatibility_score
  });
  // ...
};
```

### Depois:

```tsx
const handleApplyForPet = async (petId: string) => {
  // ...

  // ✅ NOVO: Buscar o score do match que já foi calculado
  const matchData = matches.find((m) => m.pet.id === petId);
  const compatibilityScore = matchData?.score || 0;

  const { error } = await supabase.from("applications").insert({
    pet_id: petId,
    adopter_id: adopter.id,
    status: "pending",
    motivation: "Gostaria de adotar este pet!",
    compatibility_score: Math.round(compatibilityScore), // ✅ AGORA ENVIA!
    created_at: new Date().toISOString(),
  });
  // ...
};
```

---

## 🔄 Fluxo Corrigido

1. **Frontend** calcula score: **75%** ✅
2. **Usuário clica "Candidatar-se"**
3. **Frontend busca** o score do `matches` array
4. **Frontend envia** o score para o banco:
   ```sql
   INSERT INTO applications (pet_id, adopter_id, status, compatibility_score)
   VALUES (uuid1, uuid2, 'pending', 75);  -- ✅ Score salvo!
   ```
5. **Frontend exibe** corretamente:
   - Em "Minhas Candidaturas": **75%** ✅
   - No painel da instituição: **75%** ✅

---

## 📋 Mudanças Realizadas

**Arquivo:** `src/pages/dashboard/AdopterDashboard.tsx`

**Função:** `handleApplyForPet()` (linha ~428)

**O que foi adicionado:**

```tsx
// ✅ Nova linha: Buscar score do match já calculado
const matchData = matches.find((m) => m.pet.id === petId);
const compatibilityScore = matchData?.score || 0;

// ✅ Novo campo na insert
compatibility_score: Math.round(compatibilityScore),
```

**Build Status:** ✅ Passou (17.52s)

---

## 🧪 Como Testar

1. **Crie um adotante** com dados para ter ~75% score
2. **Vá para "Pets Compatíveis"**
3. **Veja um pet com 75%** exibindo corretamente
4. **Clique "Candidatar-se"**
5. **Vá para "Minhas Candidaturas"**
6. **✅ Score DEVE estar em 75%** (não mais 0%)
7. **Verifique no painel da instituição:**
   - "Candidaturas Recebidas"
   - **✅ Score DEVE estar em 75%**
   - **✅ Badge DEVE mostrar "Match Bom"** (não mais "Match Baixo")

---

## 💡 Por Que Não era Testemunhado Antes?

Provavelmente porque:

1. Não havia petso com score entre 70-99%
2. Todos os testes usavam score 100%
3. A diferença entre 0% e 100% era óbvia, mas 0% vs 75% pode ter passado despercebido

---

## 🎯 Impacto

- ✅ **Score correto** em todas as telas
- ✅ **Badge de compatibilidade** correto
- ✅ **Decisão da instituição** baseada em score real
- ✅ **UX** melhorada: usuário vê o mesmo score em todos os lugares

---

**Data:** 19 de outubro de 2025
**Build:** ✅ Passando
**Teste:** Pronto para testar!
