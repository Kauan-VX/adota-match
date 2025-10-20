# 🔴 Problemas Identificados - Painel de Instituição

## Problema 1: Imagem do Pet Desapareceu no Painel do Adotante

**Quando:** Após aprovação no painel da instituição
**O que acontece:** Pet perde a foto de perfil no card "Minhas Candidaturas"
**Esperado:** A imagem deve continuar visível mesmo após aprovação
**Arquivo:** `AdopterDashboard.tsx` - seção que renderiza o card do pet

---

## Problema 2: Perguntas Não Finalizadas Automaticamente

**Quando:** Após aprovação OU recusa de candidatura
**O que deveria acontecer:**

- ✅ Flag `additional_questions_answered` deveria ser resetado para `false`
- ✅ Ou marcar as perguntas como "finalizadas"
- ✅ Notificação de pergunta deveria desaparecer/mudar de status

**Fluxo esperado:**

```
Instituição aprova/recusa
     ↓
Sistema atualiza: additional_questions_answered = false
     ↓
Notificação de pergunta desaparece do adotante
     ↓
Card deixa de mostrar "Perguntas pendentes"
```

**Arquivo:** `InstitutionDashboard.tsx` - funções `handleApprove()` e `handleReject()`

---

## Problema 3: Card da Candidatura Não Muda de Status no Painel

**Quando:** Após aprovação/recusa
**O que acontece:** Card continua na mesma posição, sem indicar que foi finalizado
**Esperado:**

- Card deveria ser movido para uma seção de "Candidaturas Finalizadas"
- OU filtrados automaticamente
- OU mostrar um badge indicando status final (Aprovada/Recusada)
- OM ET (foto do pet) deveria estar visível no card

**Estado do Card Atualmente:**

- ❌ Sem imagem do pet
- ❌ Permanece em "Candidaturas Recebidas" mesmo após decisão
- ❌ Sem indicação visual de aprovado/recusado

**Solução esperada:**

```
ANTES (Candidatura Pendente):
┌─────────────────────────────────┐
│ 🐕 [Foto do Pet]                │  ← FALTANDO
│ "Adotante"                      │
│ "Aguardando informações"        │
│ [Aprovar] [Solicitar Info] [...]│
└─────────────────────────────────┘

DEPOIS (Candidatura Aprovada):
┌─────────────────────────────────┐
│ 🐕 [Foto do Pet]                │  ← DEVE APARECER
│ "Adotante" ✅ Aprovada         │
│ "Finalizada em 19/10/2025"     │
└─────────────────────────────────┘
(Move para abas "Finalizadas" OU muda visualmente)
```

**Arquivo:** `InstitutionDashboard.tsx` - componente de renderização dos cards

---

## Resumo das Tarefas

| #   | Problema                                    | Arquivo                  | Prioridade | Status  |
| --- | ------------------------------------------- | ------------------------ | ---------- | ------- |
| 1   | Imagem desaparece após aprovação            | AdopterDashboard.tsx     | 🔴 ALTA    | ⏳ TODO |
| 2   | Perguntas não finalizadas automaticamente   | InstitutionDashboard.tsx | 🔴 ALTA    | ⏳ TODO |
| 3   | Card não muda de status / sem imagem do pet | InstitutionDashboard.tsx | 🔴 ALTA    | ⏳ TODO |

---

## Próximos Passos

1. ✅ Verificar por que foto desaparece após UPDATE
2. ✅ Adicionar UPDATE de `additional_questions_answered = false` ao aprovar/recusar
3. ✅ Modificar lógica de filtro para mover candidaturas finalizadas
4. ✅ Adicionar imagem do pet no card de candidatura recebida
