# 🔐 Autenticação e Sessão

## Visão Geral

O projeto usa **Supabase Auth** com Supabase PostgreSQL como backend de autenticação. Fluxo completo de login → token JWT → verificação de role.

---

## 🔄 Fluxo de Autenticação

### 1️⃣ Signup (Cadastro)

```
Usuário preenche form
         ↓
Validar dados (Zod)
         ↓
supabase.auth.signUp({
  email: 'user@example.com',
  password: 'senha123'
})
         ↓
Supabase cria usuário em auth.users
         ↓
Trigger automático cria perfil em profiles table
         ↓
INSERT em user_roles com role selecionado
         ↓
Email de confirmação enviado
         ↓
Redirect para login
```

### 2️⃣ Login (Entrar)

```
Usuário clica "Entrar"
         ↓
supabase.auth.signInWithPassword({
  email: 'user@example.com',
  password: 'senha123'
})
         ↓
Supabase valida credenciais
         ↓
Retorna JWT token + session
         ↓
Token armazenado em localStorage/sessionStorage
         ↓
App redireciona baseado em role do usuário
  - admin → /dashboard
  - adopter → /dashboard/adopter
  - institution → /dashboard/institution
```

### 3️⃣ Logout (Sair)

```
Usuário clica "Sair"
         ↓
supabase.auth.signOut()
         ↓
Session removida do Supabase
         ↓
Token deletado do localStorage
         ↓
Redirect para /login
```

---

## 🪝 Hook useAuth()

**Arquivo:** `src/hooks/use-auth.ts`

**Uso:**

```typescript
import { useAuth } from "@/hooks/use-auth";

export function MyComponent() {
  const { user, isLoading, role, logout } = useAuth();

  if (isLoading) return <div>Carregando...</div>;
  if (!user) return <div>Faça login</div>;

  return (
    <div>
      <p>Bem-vindo, {user.email}</p>
      <p>Role: {role}</p>
      <button onClick={logout}>Logout</button>
    </div>
  );
}
```

**Retorna:**

```typescript
{
  user: AuthUser | null,                  // Usuário autenticado
  isLoading: boolean,                     // Carregando?
  role: 'admin' | 'adopter' | 'institution' | null,  // Papel
  logout: () => Promise<void>,           // Função logout
  error: Error | null                    // Erro se houver
}
```

---

## 📝 Implementação do useAuth

```typescript
// src/hooks/use-auth.ts

import { useEffect, useState } from "react";
import { Session } from "@supabase/supabase-js";
import { supabase } from "@/integrations/supabase/client";

interface AuthUser {
  id: string;
  email: string;
  raw_user_meta_data?: {
    role?: string;
  };
}

export function useAuth() {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  // Obter role do usuário
  async function getRole(userId: string): Promise<string | null> {
    const { data, error } = await supabase
      .from("user_roles")
      .select("role")
      .eq("user_id", userId)
      .single();

    if (error) return null;
    return data?.role || null;
  }

  // Setup: Escutar mudanças de autenticação
  useEffect(() => {
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(
      async (event, session: Session | null) => {
        if (session?.user) {
          setUser({
            id: session.user.id,
            email: session.user.email || "",
            raw_user_meta_data: session.user.user_metadata,
          });
        } else {
          setUser(null);
        }
        setIsLoading(false);
      }
    );

    return () => {
      subscription?.unsubscribe();
    };
  }, []);

  // Logout
  async function logout() {
    setIsLoading(true);
    try {
      await supabase.auth.signOut();
      setUser(null);
    } catch (err) {
      setError(err instanceof Error ? err : new Error("Logout error"));
    } finally {
      setIsLoading(false);
    }
  }

  // Obter role do usuário
  const [role, setRole] = useState<string | null>(null);
  useEffect(() => {
    if (user?.id) {
      getRole(user.id).then(setRole);
    }
  }, [user?.id]);

  return {
    user,
    isLoading,
    role,
    logout,
    error,
  };
}
```

---

## 🛡️ Proteção de Rotas

### useRequireAuth Hook

```typescript
// src/hooks/use-require-auth.ts

import { useAuth } from "./use-auth";
import { useNavigate } from "react-router-dom";
import { useEffect } from "react";

export function useRequireAuth() {
  const { user, isLoading } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    // Esperar carregamento
    if (isLoading) return;

    // Redirecionar se não autenticado
    if (!user) {
      navigate("/login");
    }
  }, [user, isLoading, navigate]);

  return { user, isLoading };
}
```

### ProtectedRoute Component

```typescript
// src/components/ProtectedRoute.tsx

import { useAuth } from "@/hooks/use-auth";
import { Navigate } from "react-router-dom";

interface ProtectedRouteProps {
  children: React.ReactNode;
  requiredRole?: "admin" | "adopter" | "institution";
}

export function ProtectedRoute({
  children,
  requiredRole,
}: ProtectedRouteProps) {
  const { user, role, isLoading } = useAuth();

  if (isLoading) {
    return <div>Carregando...</div>;
  }

  if (!user) {
    return <Navigate to="/login" />;
  }

  if (requiredRole && role !== requiredRole) {
    return <Navigate to="/unauthorized" />;
  }

  return <>{children}</>;
}
```

### Usar em Router

```typescript
// src/router.tsx

import { ProtectedRoute } from "@/components/ProtectedRoute";
import AdminDashboard from "@/pages/dashboard/AdminDashboard";

const routes = [
  {
    path: "/dashboard",
    element: (
      <ProtectedRoute requiredRole="admin">
        <AdminDashboard />
      </ProtectedRoute>
    ),
  },
];
```

---

## 🔑 JWT Token

### Como funciona

1. **Supabase cria JWT** contendo:

   ```json
   {
     "iss": "https://seu-projeto.supabase.co",
     "aud": "authenticated",
     "sub": "user-uuid",
     "email": "user@example.com",
     "exp": 1234567890,
     "iat": 1234567800,
     "auth_time": 1234567800
   }
   ```

2. **Token armazenado** em:

   - `localStorage` - Persistente entre abas
   - `sessionStorage` - Apenas esta aba
   - Cookie (opcional)

3. **Token enviado** em cada requisição:

   ```
   Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
   ```

4. **Supabase verifica** token antes de permitir query

### Expiração

- **Default:** 1 hora
- **Refresh:** Supabase auto-refresh 30s antes de expirar
- **Logout:** Token invalidado

---

## 📊 Relação entre Tabelas de Auth

```
auth.users (Supabase managed)
    ├─ id (UUID)
    ├─ email
    ├─ encrypted_password
    ├─ last_sign_in_at
    └─ created_at

          ↓ (Foreign Key: user_id)

profiles (Nossa tabela)
    ├─ id (UUID)
    ├─ user_id (→ auth.users.id)
    ├─ full_name
    ├─ email
    └─ created_at

          ↓ (Foreign Key: user_id)

user_roles (Nossa tabela)
    ├─ user_id (PRIMARY KEY → auth.users.id)
    ├─ role (admin|adopter|institution)
    └─ assigned_at
```

---

## 🔐 Senha

### Requisitos

```typescript
// Mínimo exigido pelo Supabase
{
  minLength: 6,              // Mínimo 6 caracteres
  // Recomendado:
  uppercase: true,            // Pelo menos 1 maiúscula
  numbers: true,             // Pelo menos 1 número
  lowercase: true,           // Pelo menos 1 minúscula
  specialChars: true        // Pelo menos 1 caractere especial
}
```

### Validação

```typescript
// src/lib/validators.ts

import { z } from "zod";

const passwordSchema = z
  .string()
  .min(6, "Mínimo 6 caracteres")
  .refine((pwd) => /[A-Z]/.test(pwd), "Precisa de pelo menos 1 maiúscula")
  .refine((pwd) => /[0-9]/.test(pwd), "Precisa de pelo menos 1 número");

const signupSchema = z
  .object({
    email: z.string().email("Email inválido"),
    password: passwordSchema,
    password_confirm: z.string(),
    full_name: z.string().min(2, "Nome muito curto"),
  })
  .refine((data) => data.password === data.password_confirm, {
    message: "Senhas não conferem",
    path: ["password_confirm"],
  });
```

---

## 📧 Email Verification

### Fluxo

```
1. Usuário faz signup
   ↓
2. Supabase envia email de confirmação
   ↓
3. Usuário clica link no email
   ↓
4. JWT token enviado com link
   ↓
5. App verifica token
   ↓
6. Email marcado como verificado
```

### Implementar

```typescript
// No signup
const { error } = await supabase.auth.signUp({
  email,
  password,
  options: {
    emailRedirectTo: `${window.location.origin}/auth/confirm`,
  },
});

// Página de confirmação
export function ConfirmEmailPage() {
  useEffect(() => {
    // Supabase automaticamente processa token na URL
    // e confirma email
  }, []);

  return <div>Email confirmado!</div>;
}
```

---

## 🔄 Reset de Senha

### Fluxo

```
1. Usuário clica "Esqueci senha"
   ↓
2. Entra email
   ↓
3. supabase.auth.resetPasswordForEmail(email)
   ↓
4. Supabase envia email com link
   ↓
5. Usuário clica link
   ↓
6. Digitação nova senha
   ↓
7. supabase.auth.updateUser({ password: newPassword })
   ↓
8. Senha atualizada
```

### Implementar

```typescript
// Página de reset
export function ResetPasswordPage() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleReset() {
    setLoading(true);
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/auth/reset-password`,
    });

    if (!error) {
      alert("Email enviado! Verifique sua caixa de entrada.");
    }

    setLoading(false);
  }

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        handleReset();
      }}
    >
      <input
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        type="email"
        placeholder="Seu email"
      />
      <button type="submit" disabled={loading}>
        {loading ? "Enviando..." : "Enviar link"}
      </button>
    </form>
  );
}

// Página para atualizar senha
export function UpdatePasswordPage() {
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  async function handleUpdatePassword() {
    if (password !== confirmPassword) {
      alert("Senhas não conferem");
      return;
    }

    const { error } = await supabase.auth.updateUser({
      password: password,
    });

    if (!error) {
      alert("Senha atualizada!");
      navigate("/login");
    }
  }

  return (
    <form>
      <input
        type="password"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        placeholder="Nova senha"
      />
      <input
        type="password"
        value={confirmPassword}
        onChange={(e) => setConfirmPassword(e.target.value)}
        placeholder="Confirmar senha"
      />
      <button onClick={handleUpdatePassword}>Atualizar Senha</button>
    </form>
  );
}
```

---

## 🔗 Social Auth (Opcional)

Se quiser adicionar Google, GitHub, etc:

```typescript
// Adicionar provider no Supabase Dashboard
// Auth → Providers → Enable Google/GitHub/etc

// No código
async function loginWithGoogle() {
  const { data, error } = await supabase.auth.signInWithOAuth({
    provider: "google",
    options: {
      redirectTo: `${window.location.origin}/auth/callback`,
    },
  });
}
```

---

## 🐛 Problemas Comuns

### "User not found"

**Causa:** Usuário deletado ou não existe
**Solução:**

```sql
SELECT * FROM profiles WHERE email = 'user@example.com';
-- Se vazio, criar manualmente
```

### "Invalid login credentials"

**Causa:** Email/senha incorretos
**Solução:**

```typescript
// Verificar se email existe
const { data } = await supabase.auth.admin.listUsers();

// Se não existir, reset senha
await supabase.auth.resetPasswordForEmail(email);
```

### "Session expired"

**Causa:** JWT expirou
**Solução:** Supabase faz auto-refresh, mas se não funcionar:

```typescript
// Force refresh
const { data, error } = await supabase.auth.refreshSession();
```

### "Email not confirmed"

**Causa:** Usuário não confirmou email
**Solução:**

```typescript
// Reenviar email
const { error } = await supabase.auth.resend({
  type: "signup",
  email: "user@example.com",
});
```

---

## 📋 Checklist de Segurança

- ✅ Sempre validar entrada (Zod)
- ✅ Usar HTTPS em produção
- ✅ Nunca exposer chaves em frontend
- ✅ RLS policies protegem dados
- ✅ JWT token armazenado seguramente
- ✅ Logout limpa token e session
- ✅ Senhas minímimo 6 caracteres
- ✅ Email verification ativado
- ✅ Reset password link com expiração

---

## 🔧 Debug

```typescript
// Ver token atual
const { data } = await supabase.auth.getSession();
console.log("Token:", data?.session?.access_token);

// Ver usuário
const { data } = await supabase.auth.getUser();
console.log("User:", data?.user);

// Ver role
const { data } = await supabase
  .from("user_roles")
  .select("role")
  .eq("user_id", user.id)
  .single();
console.log("Role:", data?.role);
```

---

**Última atualização:** 19 de outubro de 2025

**Veja também:**

- `01_ARQUITETURA.md` - Fluxo geral
- `04_TIPOS_USUARIOS.md` - Tipos de usuário
- `06_PERMISSOES.md` - RLS policies
