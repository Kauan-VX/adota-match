# 📖 Referência Rápida

## 🚀 Comandos Mais Usados

### Development

```bash
npm run dev              # Inicia dev server (localhost:5173)
npm run build            # Build para produção
npm run build:watch     # Build em watch mode
npm run lint            # ESLint
npm run type-check      # TypeScript check
```

### Git

```bash
git status                          # Ver arquivos modificados
git add .                          # Adicionar todos os arquivos
git commit -m "msg"               # Fazer commit
git push                          # Enviar para remote
git branch -a                     # Ver branches
git checkout -b feature/xxx       # Criar nova branch
```

---

## 🔗 Queries SQL Comuns

### Listar Usuários por Role

```sql
SELECT p.*, ur.role
FROM profiles p
LEFT JOIN user_roles ur ON p.user_id = ur.user_id
WHERE ur.role = 'adopter'::app_role
ORDER BY p.created_at DESC;
```

### Listar Pets de uma Instituição

```sql
SELECT * FROM pets
WHERE user_id = 'uuid-da-instituicao'
ORDER BY created_at DESC;
```

### Ver Adoções Pendentes

```sql
SELECT a.*, p.name as pet_name
FROM adoptions a
JOIN pets p ON a.pet_id = p.id
WHERE a.status = 'pending'::app_adoption_status
ORDER BY a.application_date DESC;
```

### Contar Pets por Status

```sql
SELECT status, COUNT(*) as total
FROM pets
GROUP BY status;
```

### Buscar Usuário por Email

```sql
SELECT * FROM profiles WHERE email = 'user@example.com';
```

### Criar um Novo Admin (SQL)

```sql
INSERT INTO user_roles (user_id, role)
VALUES ('uuid-do-usuario', 'admin'::app_role)
ON CONFLICT (user_id) DO UPDATE SET role = 'admin'::app_role;
```

### Deletar Usuário (Cuidado!)

```sql
DELETE FROM profiles WHERE user_id = 'uuid';
DELETE FROM user_roles WHERE user_id = 'uuid';
-- Depois: supabase.auth.admin.deleteUser('uuid')
```

---

## ⚛️ React/Frontend Snippets

### Verificar se está logado

```typescript
import { useAuth } from "@/hooks/use-auth";

export function MyComponent() {
  const { user, isLoading } = useAuth();

  if (isLoading) return <div>Carregando...</div>;
  if (!user) return <div>Faça login</div>;

  return <div>Bem-vindo {user.email}</div>;
}
```

### Verificar Role

```typescript
const { user } = useAuth();
const role = user?.raw_user_meta_data?.role;

if (role === "admin") {
  // Mostrar admin panel
}
```

### Fazer Query no Supabase

```typescript
import { supabase } from "@/integrations/supabase/client";

const { data, error } = await supabase
  .from("pets")
  .select("*")
  .eq("status", "available")
  .order("created_at", { ascending: false });

if (error) console.error("Erro:", error);
else console.log("Dados:", data);
```

### Inserir Dados

```typescript
const { data, error } = await supabase
  .from("adoptions")
  .insert([
    {
      pet_id: "uuid-do-pet",
      adopter_id: user.id,
      institution_id: "uuid-instituicao",
    },
  ])
  .select();
```

### Atualizar Dados

```typescript
const { data, error } = await supabase
  .from("pets")
  .update({ status: "adopted" })
  .eq("id", "pet-uuid")
  .select();
```

### Deletar Dados

```typescript
const { error } = await supabase.from("pets").delete().eq("id", "pet-uuid");
```

### Fazer Login

```typescript
const { error } = await supabase.auth.signInWithPassword({
  email: "user@example.com",
  password: "password123",
});
```

### Fazer Logout

```typescript
await supabase.auth.signOut();
```

---

## 📡 Edge Function Snippets

### Chamar Edge Function

```typescript
const { data, error } = await supabase.functions.invoke("admin-get-users", {
  body: {
    // parâmetros opcionais
  },
});

console.log("Resultado:", data);
```

### Edge Function Básica (Deno)

```typescript
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.58.0";

serve(async (req) => {
  const sbAdmin = createClient(
    Deno.env.get("SUPABASE_URL")!,
    Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!
  );

  const { data, error } = await sbAdmin.from("profiles").select("*");

  return new Response(JSON.stringify({ success: true, data }), {
    headers: { "Content-Type": "application/json" },
  });
});
```

---

## 🐛 Debugging

### Ver logs no navegador

```typescript
console.log("Variável:", variable);
console.error("Erro:", error);
console.table(arrayData); // Melhor visualização
```

### Ver logs da Edge Function

```bash
# Terminal onde o dev está rodando mostra logs
# Ou em Supabase dashboard → Functions → Logs
```

### Testar query com cURL

```bash
curl -X GET "https://seu-projeto.supabase.co/rest/v1/pets" \
  -H "apikey: sua-chave-anon" \
  -H "Authorization: Bearer seu-token"
```

### Verificar variáveis de ambiente

```typescript
console.log(import.meta.env.VITE_SUPABASE_URL);
```

---

## 🔐 Verificações de Segurança

### Verificar se RLS está ativo

```sql
SELECT tablename, rowsecurity FROM pg_tables
WHERE tablename IN ('profiles', 'pets', 'adoptions');
-- rowsecurity = true = está ativo
```

### Ver todas as policies de uma tabela

```sql
SELECT policyname, permissive FROM pg_policies
WHERE tablename = 'pets';
```

### Testar policy (como user específico)

```sql
SET ROLE 'seu_uuid_here';
SELECT * FROM pets;
RESET ROLE;
```

---

## 📊 TypeScript Tipos

### User Type

```typescript
interface User {
  id: string;
  email: string;
  raw_user_meta_data: {
    role?: "admin" | "adopter" | "institution";
  };
}
```

### Profile Type

```typescript
interface Profile {
  id: string;
  user_id: string;
  full_name: string;
  email: string;
  phone?: string;
  avatar_url?: string;
  created_at: string;
  updated_at: string;
}
```

### Pet Type

```typescript
interface Pet {
  id: string;
  user_id: string;
  name: string;
  species: string;
  breed_id?: string;
  size: "small" | "medium" | "large";
  status: "available" | "adopted" | "pending";
  created_at: string;
}
```

### Adoption Type

```typescript
interface Adoption {
  id: string;
  pet_id: string;
  adopter_id: string;
  institution_id: string;
  status: "pending" | "approved" | "rejected" | "completed";
  application_date: string;
}
```

---

## 🛠️ Ferramentas Úteis

### VS Code Extensions

- ESLint
- Prettier
- Thunder Client (para testar APIs)
- PostgreSQL (para queries SQL)

### Supabase Dashboard

- **Auth** - Gerenciar usuários
- **SQL Editor** - Executar queries
- **Storage** - Gerenciar arquivos
- **Functions** - Ver Edge Functions

### Postman/Thunder Client

Para testar Edge Functions:

```
Method: POST
URL: https://seu-projeto.supabase.co/functions/v1/admin-get-users
Headers:
  Authorization: Bearer seu-token
  Content-Type: application/json
Body: {}
```

---

## 📱 Responsividade

### Breakpoints Tailwind

```typescript
sm: 640px    // Mobile pequeno
md: 768px    // Tablet
lg: 1024px   // Desktop pequeno
xl: 1280px   // Desktop
2xl: 1536px  // Desktop grande
```

### Usar em componentes

```jsx
<div className="md:grid md:grid-cols-2 lg:grid-cols-3">
  {/* Mobile: 1 coluna, Tablet: 2, Desktop: 3 */}
</div>
```

---

## 🎨 Cores & Temas

### Cores do Projeto (Tailwind)

```
primary: azul (primary)
secondary: complementar
success: verde (#10B981)
error: vermelho (#EF4444)
warning: amarelo (#F59E0B)
```

### Usar cores

```jsx
<button className="bg-primary text-primary-foreground">Botão</button>
```

---

## 🚀 Performance

### Lazy Loading Components

```typescript
import { lazy, Suspense } from "react";

const AdminPanel = lazy(() => import("./AdminPanel"));

<Suspense fallback={<div>Carregando...</div>}>
  <AdminPanel />
</Suspense>;
```

### Memoização

```typescript
import { useMemo } from "react";

const filteredUsers = useMemo(() => {
  return users.filter((u) => u.role === "admin");
}, [users]);
```

---

## 📚 Links Importantes

- [Supabase Docs](https://supabase.com/docs)
- [React Docs](https://react.dev)
- [TypeScript Docs](https://www.typescriptlang.org/docs/)
- [Tailwind CSS](https://tailwindcss.com/docs)
- [Zod Validation](https://zod.dev/)

---

**Última atualização:** 19 de outubro de 2025
