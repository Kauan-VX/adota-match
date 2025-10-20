# 📊 Análise da Solução - Painel da Instituição

## Estado Atual

### ✅ Já Existe

1. **Filtro de status** - Já está implementado:

   - `pendingApps = applications.filter(app.status === "pending")`
   - `approvedApps = applications.filter(app.status === "approved")`
   - `rejectedApps = applications.filter(app.status === "rejected")`

2. **Tab system** - Já está implementado em Tabs:
   - Candidaturas Recebidas (mostra TODAS as apps)
   - Pets

### ❌ O que Falta

#### 1. **Mostrar Imagem do Pet no Card**

- Card atualmente mostra: Avatar do adotante ✅ + Info do adotante ✅ + Info da candidatura ✅
- Card deveria mostrar também: **Imagem/foto do pet** ❌
- Esperado: Foto do pet no topo ou lado do card

**Solução:** Adicionar `<img src={app.pet.photos[0]} />` no card de candidatura

---

#### 2. **Filtrar Candidaturas Recebidas (mostrar APENAS pending)**

- Atualmente a tab "Candidaturas Recebidas" mostra:
  ```tsx
  {applications.map((app) => (...))}  // ← Mostra TODAS, sem filtro!
  ```
- Deveria mostrar:
  ```tsx
  {pendingApps.map((app) => (...))}  // ← APENAS pending
  ```

**Problema:** Quando aprova, o status muda de `pending` para `approved`, mas o card não desaparece da tab "Candidaturas Recebidas" porque a tab mostra TODAS.

**Solução:** Mudar para `{pendingApps.map((app) => (...))}`

---

#### 3. **Adicionar Nova Tab: "Finalizadas"**

- Mostrar candidaturas com `status = "approved"` OU `status = "rejected"`
- Cada card indicar: ✅ Aprovada ou ❌ Recusada
- Mostrar data de finalização

---

#### 4. **Reset das Perguntas Adicionais ao Finalizar**

- Quando aprova/recusa, deveria fazer:
  ```typescript
  additional_questions_answered: false; // Reset
  additional_questions: []; // Ou limpar
  ```
- E a notificação de pergunta deveria desaparecer da dashboard do adotante

---

#### 5. **Por que Imagem Desaparece no Adotante?**

Possível causa: Após UPDATE, o campo `pets` ou array `photos` está sendo resetado.

Precisa verificar:

- O que está sendo retornado pelo `.select()` após UPDATE
- Se a imagem está realmente desaparecendo do banco ou se é só visualização

---

## Checklist de Implementação

### Etapa 1: Adicionar Imagem do Pet

- [ ] Verificar se `app.pet.photos[0]` está disponível
- [ ] Se não, adicionar ao SELECT na hook `use-applications.ts`
- [ ] Adicionar `<img>` no card (linhas ~945-1000)

### Etapa 2: Filtrar Tab "Candidaturas Recebidas"

- [ ] Mudar `.map(applications)` para `.map(pendingApps)`
- [ ] Testar se carta desaparece após aprovar

### Etapa 3: Nova Tab "Finalizadas"

- [ ] Criar TabsContent para "finalizadas"
- [ ] Renderizar `approvedApps` + `rejectedApps`
- [ ] Adicionar badge visual: ✅ Aprovada / ❌ Recusada
- [ ] Mostrar data de atualização

### Etapa 4: Reset de Perguntas

- [ ] Em `handleApproveApplication()` - adicionar UPDATE de `additional_questions_answered = false`
- [ ] Em `handleRejectApplication()` - adicionar UPDATE de `additional_questions_answered = false`
- [ ] Testar se notificação desaparece do adotante

### Etapa 5: Debug Imagem Desaparecendo

- [ ] Adicionar console.log antes/depois do UPDATE
- [ ] Verificar o que está sendo retornado pelo SELECT

---

## Ordem de Execução

1. ✅ Etapa 1 (Adicionar imagem) - Mais fácil
2. ✅ Etapa 2 (Filtrar tab) - Mais rápido
3. ✅ Etapa 4 (Reset de perguntas) - Importante para UX
4. ✅ Etapa 3 (Nova tab) - Mais visual
5. ✅ Etapa 5 (Debug imagem) - Se problema persistir
