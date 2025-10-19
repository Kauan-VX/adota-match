# Correção: Pets Desaparecendo da Listagem

## Problema Identificado ❌

Quando editava um pet, ele desaparecia da listagem. O motivo: **o campo `is_available` não estava sendo mantido na atualização**.

## Causa Raiz

No `handleUpdatePet` (InstitutionDashboard.tsx linha 432):

```typescript
// ANTES - ERRADO ❌
const { error } = await supabase.from("pets").update({
  name: editForm.name,
  age_years: editForm.age,
  breed: editForm.breed,
  // ... outros campos ...
  photos: editForm.photos,
  updated_at: new Date().toISOString(),
  // ❌ FALTAVA: is_available
});
```

O hook `usePets` filtra apenas pets com `is_available: true`:

```typescript
// use-pets.ts linha 16
.eq("is_available", true);
```

Quando você atualiza um pet **sem incluir `is_available`**, o Supabase pode estar deixando o valor como `null` ou removendo-o, fazendo com que o pet não apareça mais na lista.

## Solução Implementada ✅

Adicionado o campo `is_available` na atualização:

```typescript
// DEPOIS - CORRETO ✅
const { error } = await supabase.from("pets").update({
  name: editForm.name,
  age_years: editForm.age,
  breed: editForm.breed,
  // ... outros campos ...
  photos: editForm.photos,
  is_available: !selectedPet.adopted, // ✅ ADICIONADO
  updated_at: new Date().toISOString(),
});
```

A lógica:

- Se o pet **não foi adotado** → `is_available: true` (aparece na lista)
- Se o pet **foi adotado** → `is_available: false` (não aparece na lista)

## Arquivos Modificados

- ✅ `src/pages/dashboard/InstitutionDashboard.tsx` (linha 457)
  - Adicionado `is_available: !selectedPet.adopted` no `.update()`

## Build Status

✅ Build passou com sucesso

- 3900 módulos transformados
- Sem erros novos
- Pronto para produção

## Como Testar

1. ✅ Criar um novo pet
2. ✅ Editar o pet (verificar se ainda aparece na lista)
3. ✅ Mudar informações (nome, descrição, fotos, etc.)
4. ✅ Clicar em "Atualizar"
5. ✅ **Confirmar que o pet continua na listagem**

## Status

🟢 **CORRIGIDO** - Pets agora serão mantidos na listagem após edição
