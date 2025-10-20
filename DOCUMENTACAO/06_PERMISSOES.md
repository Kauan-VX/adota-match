# 🔐 Permissões & RLS Policies

## 📋 Overview

O Adopt Spark usa **Row Level Security (RLS)** do Supabase/PostgreSQL para controlar acesso aos dados em nível de banco de dados.

---

## 🎯 Conceitos Principais

### RLS (Row Level Security)

- **Segurança em nível de linha** - Cada usuário vê apenas as linhas que tem permissão
- **Enforçado no banco** - Não pode ser bypassado no frontend
- **Via Policies** - Regras SQL que definem o acesso

### Service Role vs Authenticated Role

```typescript
// Authenticated (usuário logado)
const { data } = await supabase.from("table").select();

// Service Role (Edge Functions, sem RLS)
const sbAdmin = createClient(url, SERVICE_KEY);
const { data } = await sbAdmin.from("table").select();
```

---

## 📊 Policies por Tabela

### 1. `profiles` Table

**RLS Status:** ❌ **DISABLED** (temporário)

**Por quê desabilitado:**

- Admin precisa ver TODOS os profiles para admin panel
- Com RLS, admin não conseguia fazer query de todos
- Solução temporária: desabilitar RLS
- Solução permanente: criar policy específica para admin

**Policies Antigas (antes de desabilitar):**

```sql
-- Usuário vê seu próprio perfil
CREATE POLICY "Users can view own profile"
  ON profiles
  FOR SELECT
  USING (auth.uid() = user_id);

-- Usuário pode atualizar seu próprio perfil
CREATE POLICY "Users can update own profile"
  ON profiles
  FOR UPDATE
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);
```

**Como Re-habilitar com Segurança:**

```sql
-- 1. Re-habilitar RLS
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

-- 2. Admin vê tudo
CREATE POLICY "admin_all_access"
  ON profiles
  FOR SELECT
  USING (has_role(auth.uid(), 'admin'::app_role));

-- 3. User vê seu próprio
CREATE POLICY "user_own_profile"
  ON profiles
  FOR SELECT
  USING (auth.uid() = user_id);

-- 4. User edita seu próprio
CREATE POLICY "user_update_own"
  ON profiles
  FOR UPDATE
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);
```

---

### 2. `user_roles` Table

**RLS Status:** ✅ **ENABLED**

**Policies Atuais:**

```sql
-- Admin vê e gerencia tudo
CREATE POLICY "Admins can manage all roles"
  ON user_roles
  FOR ALL
  USING (has_role(auth.uid(), 'admin'::app_role));

-- User vê sua própria role
CREATE POLICY "Users can view own roles"
  ON user_roles
  FOR SELECT
  USING (auth.uid() = user_id);

-- User cria sua própria role (no signup)
CREATE POLICY "Users can insert own role"
  ON user_roles
  FOR INSERT
  WITH CHECK (auth.uid() = user_id);

-- Bloqueia DELETE
CREATE POLICY "user_roles_delete_block"
  ON user_roles
  FOR DELETE
  USING (false);

-- Bloqueia UPDATE geral
CREATE POLICY "user_roles_update_block"
  ON user_roles
  FOR UPDATE
  USING (false)
  WITH CHECK (false);

-- Admin pode SELECT todas
CREATE POLICY "admin_select_all_roles"
  ON user_roles
  FOR SELECT
  USING (has_role(auth.uid(), 'admin'::app_role));
```

---

### 3. `pets` Table

**RLS Status:** ✅ **ENABLED**

**Policies:**

```sql
-- Admin vê tudo
CREATE POLICY "admin_select_all_pets"
  ON pets
  FOR SELECT
  USING (has_role(auth.uid(), 'admin'::app_role));

-- Qualquer um vê pets disponíveis/adotados (não pending)
CREATE POLICY "anyone_select_public_pets"
  ON pets
  FOR SELECT
  USING (status != 'pending'::app_pet_status);

-- Instituição vê seus próprios pets
CREATE POLICY "institution_select_own_pets"
  ON pets
  FOR SELECT
  USING (user_id = auth.uid());

-- Instituição cria seus pets
CREATE POLICY "institution_insert_pets"
  ON pets
  FOR INSERT
  WITH CHECK (user_id = auth.uid() AND has_role(auth.uid(), 'institution'::app_role));

-- Instituição edita seus pets
CREATE POLICY "institution_update_own_pets"
  ON pets
  FOR UPDATE
  USING (user_id = auth.uid() AND has_role(auth.uid(), 'institution'::app_role))
  WITH CHECK (user_id = auth.uid());

-- Instituição deleta seus pets
CREATE POLICY "institution_delete_own_pets"
  ON pets
  FOR DELETE
  USING (user_id = auth.uid() AND has_role(auth.uid(), 'institution'::app_role));
```

---

### 4. `adoptions` Table

**RLS Status:** ✅ **ENABLED**

**Policies:**

```sql
-- Admin vê tudo
CREATE POLICY "admin_select_all_adoptions"
  ON adoptions
  FOR SELECT
  USING (has_role(auth.uid(), 'admin'::app_role));

-- Adotante vê suas adoções
CREATE POLICY "adopter_select_own_adoptions"
  ON adoptions
  FOR SELECT
  USING (adopter_id = auth.uid());

-- Adotante cria suas adoções
CREATE POLICY "adopter_insert_adoption"
  ON adoptions
  FOR INSERT
  WITH CHECK (adopter_id = auth.uid() AND has_role(auth.uid(), 'adopter'::app_role));

-- Instituição vê adoções dos seus pets
CREATE POLICY "institution_select_own_adoptions"
  ON adoptions
  FOR SELECT
  USING (institution_id = auth.uid());

-- Instituição atualiza adoções dos seus pets
CREATE POLICY "institution_update_adoptions"
  ON adoptions
  FOR UPDATE
  USING (institution_id = auth.uid() AND has_role(auth.uid(), 'institution'::app_role))
  WITH CHECK (institution_id = auth.uid());
```

---

### 5. `pet_photos` Table

**RLS Status:** ✅ **ENABLED**

**Policies:**

```sql
-- Admin vê tudo
CREATE POLICY "admin_select_all_photos"
  ON pet_photos
  FOR SELECT
  USING (has_role(auth.uid(), 'admin'::app_role));

-- Qualquer um vê fotos de pets públicos
CREATE POLICY "anyone_select_public_photos"
  ON pet_photos
  FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM pets
      WHERE pets.id = pet_photos.pet_id
      AND pets.status != 'pending'
    )
  );

-- Instituição vê fotos de seus pets
CREATE POLICY "institution_select_own_photos"
  ON pet_photos
  FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM pets
      WHERE pets.id = pet_photos.pet_id
      AND pets.user_id = auth.uid()
    )
  );

-- Instituição upload fotos de seus pets
CREATE POLICY "institution_insert_photos"
  ON pet_photos
  FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM pets
      WHERE pets.id = pet_photos.pet_id
      AND pets.user_id = auth.uid()
      AND has_role(auth.uid(), 'institution'::app_role)
    )
  );

-- Instituição deleta fotos de seus pets
CREATE POLICY "institution_delete_own_photos"
  ON pet_photos
  FOR DELETE
  USING (
    EXISTS (
      SELECT 1 FROM pets
      WHERE pets.id = pet_photos.pet_id
      AND pets.user_id = auth.uid()
      AND has_role(auth.uid(), 'institution'::app_role)
    )
  );
```

---

## 🔍 Como Debugar Problemas de RLS

### Verificar se RLS está habilitado

```sql
SELECT tablename, rowsecurity
FROM pg_tables
WHERE tablename IN ('profiles', 'user_roles', 'pets', 'adoptions');
```

### Ver todas as policies de uma tabela

```sql
SELECT policyname, permissive, roles, qual, with_check
FROM pg_policies
WHERE tablename = 'pets'
ORDER BY policyname;
```

### Testar query com um user específico

```sql
-- Conectar como o user
SET ROLE 'authenticated_user_uuid_here';

-- Tentar query
SELECT * FROM pets;

-- Resetar
RESET ROLE;
```

### Identificar bloqueio de RLS

```typescript
// Se a query retorna [] (vazio) inesperadamente
// Provavelmente é RLS bloqueando!

// Teste com Edge Function (service role)
const sbAdmin = createClient(url, SERVICE_KEY);
const { data } = await sbAdmin.from("table").select();
// Se isso retorna dados, é 100% RLS
```

---

## ⚠️ Problemas Conhecidos

### Problema 1: Admin não consegue ver profiles

**Sintoma:** Admin panel mostra 0 usuários
**Causa:** RLS bloqueando SELECT em profiles
**Solução:** Desabilitar RLS ou criar policy para admin

```sql
ALTER TABLE public.profiles DISABLE ROW LEVEL SECURITY;
-- OU
CREATE POLICY "admin_access" ... USING (has_role(..., 'admin'));
```

### Problema 2: Usuário não consegue ver seus próprios dados

**Sintoma:** Query retorna []
**Causa:** RLS policy muito restritiva
**Solução:** Revisar policy, adicionar user_id check

```sql
-- Ruim (nunca funciona)
CREATE POLICY "test" ON table FOR SELECT USING (false);

-- Bom (user vê seu próprio)
CREATE POLICY "own_data" ON table FOR SELECT
  USING (user_id = auth.uid());
```

### Problema 3: Edge Function não retorna dados mesmo com service role

**Sintoma:** Edge Function retorna []
**Causa:** RLS ainda está ativa (bug raro)
**Solução:** Verificar se service role está correto

```typescript
// Verificar key
const sbAdmin = createClient(url, SERVICE_ROLE_KEY);
// Verificar tabela
const { data, error } = await sbAdmin.from("table").select();
if (error) console.error("Erro:", error);
```

---

## 🚀 Best Practices

### ✅ DO:

- ✅ Sempre usar RLS em tabelas sensíveis
- ✅ Testar policies com múltiplos users
- ✅ Usar Edge Functions para operações admin
- ✅ Documentar policies complexas
- ✅ Revisar policies em code review

### ❌ DON'T:

- ❌ Desabilitar RLS indefinidamente
- ❌ Usar `true` em USING clause sem motivo
- ❌ Acreditar que frontend protege dados
- ❌ Esquecer de testar casos edge
- ❌ Usar passwords em policies

---

**Última atualização:** 19 de outubro de 2025
