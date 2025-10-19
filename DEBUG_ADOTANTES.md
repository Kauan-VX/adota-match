# Debug: Por que Adotantes está vazio?

## Logs que você verá:

### 1. No console do navegador (F12), procure por:

```
=== DEBUG LIVEUSERS ===
Total de usuários: X
Primeiros 5 usuários: [...]
Total de adotantes encontrados: Y
```

### 2. Também procure por:

```
DEBUG: Starting filteredAdopters useMemo
DEBUG: liveUsers: [...]
DEBUG: User {nome} has role: {role} {tipo}
DEBUG: liveUsers total: X
DEBUG: adopters filtrados: Y
```

## Possíveis cenários:

### Cenário 1: liveUsers está NULL

- **Problema:** Edge Function não está retornando dados
- **Solução:** Verificar se admin tem acesso à API

### Cenário 2: Total de usuários = 0

- **Problema:** Nenhum usuário no banco de dados
- **Solução:** Criar um teste de usuário

### Cenário 3: Total de usuários > 0, mas role sempre NULL

- **Problema:** A query de user_roles está retornando vazio ou com erro
- **Solução:** Verificar RLS em user_roles ou dados no banco

### Cenário 4: Total de usuários > 0, role = 'adopter', mas filtro = 0

- **Problema:** O filtro `role === "adopter"` não está funcionando
- **Solução:** Debugar tipo/valor de role (string, undefined, etc)

## Próximas ações:

1. **Rodar os scripts SQL de diagnóstico:**

   - DIAGNOSTICO_ADOTANTES.sql
   - VERIFICAR_USER_ROLES.sql
   - VERIFICAR_DADOS_COMPLETOS.sql

2. **Verificar no banco de dados:**

   - Se há registros em `user_roles` com role='adopter'
   - Se há usuários linkados com esses roles
   - Se as RLS policies estão bloqueando

3. **Se role sempre for NULL:**
   - Pode ser que user_roles.select esteja com RLS bloqueada
   - Ou a Edge Function não esteja trazendo roles
   - Verificar permissões do admin no Supabase
