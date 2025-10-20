# ✅ Teste Rápido: Sincronização de Candidaturas

## 🚀 Como Testar Imediatamente

### Teste 1: Responder pelo Card

```
1. Acesse "Minhas Candidaturas"
2. Procure uma candidatura com "Perguntas pendentes"
3. Clique em "Responder"
4. Preencha todas as perguntas
5. Clique em "Enviar"

RESULTADO ESPERADO:
✅ Toast: "Respostas enviadas com sucesso!"
✅ Aguarda ~1 segundo
✅ Card atualiza para "Perguntas respondidas"
✅ Botão "Responder" DESAPARECE
✅ Badge muda para cor normal (não vermelha)

SE NÃO ACONTECER:
❌ Abra console (F12)
❌ Procure por erros
❌ Verifique network tab
```

### Teste 2: Responder pela Notificação

```
1. Abra notificações (sino no topo)
2. Procure por "Perguntas Adicionais"
3. Clique na notificação
4. Modal abre
5. Preencha as perguntas
6. Clique "Enviar"

RESULTADO ESPERADO:
✅ Notificação marca como lida (desaparece ou fica cinza)
✅ Card em "Minhas Candidaturas" atualiza
✅ Botão "Responder" desaparece do card
```

### Teste 3: Validação com Refresh

```
1. Responda perguntas (usando Teste 1 ou 2)
2. Aguarde modal fechar
3. Pressione F5 (refresh)

RESULTADO ESPERADO:
✅ Card continua mostrando "Perguntas respondidas"
✅ Não pede para responder novamente
✅ Dados persistidos no banco
```

---

## 🔍 Debugging

Se algo não funcionar:

### Console Logs para Verificar:

```javascript
// Abra F12 → Console e procure por:
- "Applications data (adopter):" → Veja o valor de additional_questions_answered
- Deve estar true após responder

// Procure por erros tipo:
- "Error ao enviar respostas"
- "Error ao buscar aplicação"
```

### Network Tab:

```
1. Abra F12 → Network
2. Responda perguntas
3. Procure por requisições:
   - POST /rest/v1/applications (update) → Deve ter status 200
   - GET /rest/v1/applications (select) → Deve ter status 200

Se tiver erro 400 ou 500:
❌ Verifique estrutura de dados
❌ Verifique permissões RLS
```

### Browser Storage:

```
F12 → Application → Local Storage
Procure por versão das applications (pode estar cacheado)
Se não atualizar: limpar cache ou localStorage
```

---

## ⚠️ Problemas Conhecidos

### Problema: Card não atualiza mesmo após responder

**Solução:**

- Verifique se o `refetch()` está sendo chamado
- Verifique console por erros
- Tente fazer refresh (F5)

### Problema: Modal fica aberto

**Solução:**

- Verifique se há erro no console
- Verifique se perguntas têm valores
- Tente fechar manualmente (ESC)

### Problema: Notificação não marca como lida

**Solução:**

- Verifique permissões RLS em notifications
- Verifique se notification_id existe
- Tente fazer refresh

---

## 📊 Estados Esperados

| Situação              | Badge       | Botão       | Notificação |
| --------------------- | ----------- | ----------- | ----------- |
| Sem perguntas         | N/A         | Não existe  | N/A         |
| Perguntas pendentes   | 🔴 Vermelha | "Responder" | 🔴 Não lida |
| Perguntas respondidas | 🟢 Verde    | Desaparece  | ✅ Lida     |

---

## 🎯 Checklist Final

Antes de usar em produção:

- [ ] Teste 1: Responder pelo card → Funciona?
- [ ] Teste 2: Responder pela notificação → Funciona?
- [ ] Teste 3: Refresh após responder → Dados persistem?
- [ ] Console sem erros críticos?
- [ ] Network requests todos com status 200?
- [ ] Toast de sucesso aparece?
- [ ] Modal fecha corretamente?
- [ ] Múltiplos cards → Comportamento correto?

✅ Tudo verde? **Pronto para produção!**

---

## 🆘 Precisa de Ajuda?

Se algum teste falhar:

1. Verifique os arquivos modificados acima
2. Execute build: `npm run build`
3. Limpe cache do navegador (Ctrl+Shift+Del)
4. Tente novamente

Se ainda não funcionar:

- Verifique se os arquivos estão salvos corretamente
- Verifique RLS policies no Supabase
- Verifique permissões do usuário
