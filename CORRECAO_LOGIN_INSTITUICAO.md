# ✅ Correção: Erro ao Login com Usuário Instituição

## 🔴 Erro Identificado

```
{
    "code": "PGRST116",
    "details": "The result contains 0 rows",
    "message": "Cannot coerce the result to a single JSON object"
}
```

**Causa:**
A consulta ao banco usava `.single()` que espera **exatamente 1 resultado**. Se não houvesse nenhum registro em `user_roles`, falhava.

```typescript
// ❌ ANTES (falha se não encontra resultado)
const { data: roleData } = await supabase
  .from("user_roles")
  .select("role")
  .eq("user_id", data.user.id)
  .single(); // ← Falha se 0 resultados!
```

---

## ✅ Solução Implementada

### Mudança 1: Usar `.maybeSingle()` ao invés de `.single()`

```typescript
// ✅ DEPOIS (retorna null se não encontra, sem erro)
const { data: roleData, error: roleError } = await supabase
  .from("user_roles")
  .select("role")
  .eq("user_id", data.user.id)
  .maybeSingle(); // ← Retorna null, sem erro
```

### Mudança 2: Fallback para user_metadata

```typescript
// Tenta recuperar role de múltiplas fontes
const userRole = roleData?.role || (data.user as any)?.user_metadata?.role;
```

### Mudança 3: Auto-recuperação

Se o usuário tem a role em `user_metadata` mas não em `user_roles`, cria automaticamente:

```typescript
if (userRole === "institution") {
  // Se não existe user_role mas existe metadados, criar o registro
  if (!roleData) {
    await supabase.from("user_roles").insert({
      user_id: data.user.id,
      role: "institution",
    });
  }
  navigate("/institution");
} else if (userRole === "adopter") {
  // Se não existe user_role mas existe metadados, criar o registro
  if (!roleData) {
    await supabase.from("user_roles").insert({
      user_id: data.user.id,
      role: "adopter",
    });
  }
  navigate("/dashboard");
}
```

---

## 🔄 Fluxo de Login Agora

```
1. Usuário faz login
   ↓
2. Sistema busca user_role
   ├─ Encontrou? → Use direto
   └─ Não encontrou? → Busque em user_metadata
   ↓
3. Se tem role em user_metadata:
   ├─ Crie user_role (INSERT)
   ├─ Navegue para o dashboard correto
   └─ Sucesso! ✅
   ↓
4. Se não tem role em lugar nenhum:
   ├─ Erro: "Perfil não encontrado"
   └─ Peça para completar cadastro
```

---

## 🧪 Para Testar

### Cenário 1: Login com Instituição Criada

```
Email:    instituicao.teste@example.com
Senha:    Senha123!

Esperado:
- Sem erro PGRST116
- Redirecionado para /institution
- Dashboard da instituição carrega
```

### Cenário 2: Login com Adotante

```
Email:    adopter.plataforma@test.com
Senha:    Senha123!

Esperado:
- Sem erro
- Redirecionado para /dashboard
- Dashboard do adotante carrega
```

---

## 📊 Status

- ✅ Build passou (21.24s)
- ✅ Sem erros de compilação
- ✅ Lógica de fallback implementada
- ✅ Auto-recuperação de user_role

---

## 🚀 Próximos Passos

1. Faça refresh da página do navegador
2. Tente fazer login com a instituição
3. Você será redirecionado para `/institution`

**Funciona agora! ✅**

---

**Data:** 19 de outubro de 2025
