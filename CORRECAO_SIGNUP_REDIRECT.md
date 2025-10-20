# 🔧 Corrigindo: Signup não Redireciona para Onboarding

## 🚨 O Problema

Quando um novo adotante faz signup:

1. ✅ Conta é criada com sucesso
2. ✅ Profile e role são salvos
3. ❌ **MAS** vê o toast: **"Perfil não encontrado. Complete seu cadastro primeiro."**
4. ❌ É redirecionado para a landing page (/) em vez do onboarding

---

## 🔍 Root Cause

O fluxo está quebrado em 2 pontos:

### Ponto 1: Email Confirmation

Quando o usuário faz signup no `AdopterSignup.tsx`:

```tsx
const { error: signUpError } = await signUp(data.email, data.password, {
  full_name: data.name,
  phone: data.phone,
});

if (signUpError) {
  toast.error(...);
  return;
}

// Tentar pegar o user que foi criado
const { data: { user } } = await supabase.auth.getUser();

if (!user) {
  // ❌ AQUI É O PROBLEMA!
  // Se email confirmation está habilitado no Supabase,
  // o user NÃO é retornado até confirmar
  toast.success("Verifique seu email...");
  navigate("/auth/login");
  return;
}
```

**Se o email confirmation está HABILITADO:**

- ❌ `user` será `null`
- ❌ Será redirecionado para login
- ❌ O profile/role ficam órfãos (criados mas sem usuário confirmado)

---

### Ponto 2: Route Protection

Mesmo que o usuário chegasse a `/auth/adopter-onboarding`:

```tsx
// App.tsx
<Route
  path="/auth/adopter-onboarding"
  element={
    <ProtectedRoute>
      <AdopterOnboarding />
    </ProtectedRoute>
  }
/>
```

**Problema:** Se não está autenticado (email não confirmado), `ProtectedRoute` vai redirecionar para `/auth/login`

---

## ✅ Solução (2 Opções)

### Opção 1: Desabilitar Email Confirmation (MAIS RÁPIDO)

No painel do Supabase:

1. Vá para **Authentication → Providers**
2. Procure por **Email**
3. Desabilite **"Confirm email"** (marque como false)
4. Salve

**Resultado:**

- Após signup, `user` será retornado imediatamente
- Será redirecionado corretamente para `/auth/adopter-onboarding`

---

### Opção 2: Remover ProtectedRoute do Onboarding (RECOMENDADO PARA PRODUÇÃO)

Editar `App.tsx`:

```tsx
// ANTES:
<Route
  path="/auth/adopter-onboarding"
  element={
    <ProtectedRoute>
      <AdopterOnboarding />
    </ProtectedRoute>
  }
/>

// DEPOIS:
<Route
  path="/auth/adopter-onboarding"
  element={<AdopterOnboarding />}
/>
```

**Dentro do AdopterOnboarding, adicionar validação:**

```tsx
export default function AdopterOnboarding() {
  const navigate = useNavigate();
  const { user, loading } = useAuth();

  useEffect(() => {
    if (!loading && !user) {
      toast.error("Você precisa estar autenticado");
      navigate("/auth/login");
      return;
    }
  }, [user, loading, navigate]);

  // ... resto do componente
}
```

**Por quê?**

- ✅ Usuário pode acessar antes de confirmar email
- ✅ Dentro do onboarding há validação manual
- ✅ Quando clicar "Salvar", profile é criado e role é atualizado
- ✅ Depois redireciona para `/dashboard`

---

## 🛠️ Implementação Rápida (Opção 1)

### Passo 1: No Dashboard do Supabase

```
1. Vá para: Authentication → Providers → Email
2. Procure: "Confirm email" (ou "Email confirmation required")
3. Marque: FALSE ou desabilite
4. Clique: Save
```

### Passo 2: Testar

1. Limpe seu navegador (cache)
2. Faça signup de novo com novo email
3. **Resultado esperado:**
   - ✅ Vai direto para `/auth/adopter-onboarding`
   - ✅ Sem toast de "Perfil não encontrado"
   - ✅ Formulário dos 5 passos aparece

---

## 🛠️ Implementação Robusta (Opção 2)

### Passo 1: Editar `App.tsx`

Remova o `ProtectedRoute` de `/auth/adopter-onboarding`:

```tsx
// Encontre:
<Route
  path="/auth/adopter-onboarding"
  element={
    <ProtectedRoute>
      <AdopterOnboarding />
    </ProtectedRoute>
  }
/>

// Substitua por:
<Route
  path="/auth/adopter-onboarding"
  element={<AdopterOnboarding />}
/>
```

### Passo 2: Adicionar Validação no `AdopterOnboarding.tsx`

No início do componente, após o `useEffect` que verifica admin (por volta da linha 56):

```tsx
// Adicione este useEffect NOVO:
useEffect(() => {
  if (!loading && !user) {
    toast.error("Você precisa estar autenticado para continuar");
    navigate("/auth/login");
  }
}, [user, loading, navigate]);
```

**Onde adicionar:**

```tsx
export default function AdopterOnboarding() {
  const navigate = useNavigate();
  const { user, loading } = useAuth();

  // ← EXISTING: Verifica se é admin
  useEffect(() => {
    if (!user) return;
    const roleFromAuth = ...
    if (roleFromAuth === "admin") {
      ...
    }
  }, [user, navigate]);

  // ← NOVO: Verifica se está autenticado
  useEffect(() => {
    if (!loading && !user) {
      toast.error("Você precisa estar autenticado para continuar");
      navigate("/auth/login");
    }
  }, [user, loading, navigate]);

  const [currentStep, setCurrentStep] = useState(1);
  // ... resto do código
```

---

## 📋 Resumo das Mudanças

| Opção                                 | Ação              | Vantagem          | Desvantagem                       |
| ------------------------------------- | ----------------- | ----------------- | --------------------------------- |
| **1: Desabilitar Email Confirmation** | Supabase settings | ⚡ Mais rápido    | ⚠️ Menos seguro (sem verificação) |
| **2: Remover ProtectedRoute**         | Editar 2 arquivos | ✅ Produção-ready | Um pouco mais de código           |

---

## 🧪 Teste Pós-Implementação

**Com Opção 1 (Email Confirmation Desabilitado):**

1. Limpe cache (Ctrl+Shift+Delete)
2. Acesse http://localhost:5173/auth/adopter-signup
3. Preencha todos os campos
4. Clique "Criar Conta"
5. **Esperado:** Redirectiona para `/auth/adopter-onboarding` ✅

**Com Opção 2 (ProtectedRoute Removido):**

1. Mesmo passo de teste
2. Mesma expectativa
3. **Extra:** A validação manual dentro do onboarding protege

---

## 🆘 Se Ainda Não Funcionar

**Checklist de Debug:**

```javascript
// F12 → Console
const {
  data: { user },
} = await supabase.auth.getUser();
console.log("User:", user?.email);
console.log("Metadata:", user?.user_metadata);

const { data: roleData } = await supabase
  .from("user_roles")
  .select("role")
  .eq("user_id", user?.id)
  .maybeSingle();
console.log("Role:", roleData?.role);
```

**Se role for `null`:**

```sql
-- Execute no SQL Editor do Supabase
INSERT INTO public.user_roles (user_id, role)
VALUES (
  (SELECT id FROM auth.users WHERE email = 'seu@email.com'),
  'adopter'
);
```

---

**Qual opção você prefere? 👆**

---

**Data:** 19 de outubro de 2025
