# 🔧 Como Usar Email Existente (kauanvieiraxavierk@gmail.com)

## ⚠️ Situação Atual

Você tem um email que já foi usado antes:

```
kauanvieiraxavierk@gmail.com
```

Provavelmente tem um role associado (pode ser ADOPTER, INSTITUTION ou outro).

---

## 🎯 Opções Disponíveis

### Opção 1: Verificar Qual Role Você Tem Atualmente

**No console do navegador (F12):**

```javascript
// Abra o DevTools (F12)
// Vá para Console
// Digite:

const { data: userData } = await supabase.auth.getUser();
console.log("User ID:", userData.user.id);
console.log("Email:", userData.user.email);
console.log("User Metadata:", userData.user.user_metadata);

const { data: roleData } = await supabase
  .from("user_roles")
  .select("role")
  .eq("user_id", userData.user.id)
  .maybeSingle();

console.log("Role atual:", roleData?.role);
```

**Resultado esperado:**

```
User ID: xxxxx
Email: kauanvieiraxavierk@gmail.com
Role atual: "adopter" (ou "institution" ou null)
```

---

## 🔀 Solução Conforme Seu Caso

### CASO A: Email não tem role (null)

Se o resultado foi:

```javascript
Role atual: null
```

**Solução:** Execute este SQL no Supabase:

```sql
-- Adicionar role de INSTITUIÇÃO para seu email existente
INSERT INTO public.user_roles (user_id, role)
VALUES (
  (SELECT id FROM auth.users WHERE email = 'kauanvieiraxavierk@gmail.com'),
  'institution'
)
ON CONFLICT (user_id) DO UPDATE SET role = 'institution';
```

Depois:

1. Faça logout
2. Faça login com `kauanvieiraxavierk@gmail.com`
3. Será redirecionado para `/institution` ✅

---

### CASO B: Email já é ADOPTER

Se o resultado foi:

```javascript
Role atual: "adopter"
```

**Problema:** Você não pode ser ADOPTER e INSTITUTION ao mesmo tempo na mesma conta.

**Solução 1: Criar nova conta de instituição** (Recomendado)

- Use email diferente para instituição
- Ou use: `kauanvieiraxavierk+institution@gmail.com` (Gmail aceita)

**Solução 2: Mudar role de ADOPTER para INSTITUTION** (Cuidado!)

```sql
-- ⚠️ MUDAR role de ADOPTER para INSTITUTION
UPDATE public.user_roles
SET role = 'institution'
WHERE user_id = (
  SELECT id FROM auth.users
  WHERE email = 'kauanvieiraxavierk@gmail.com'
);
```

**Depois:**

1. Faça logout
2. Faça login com `kauanvieiraxavierk@gmail.com`
3. Será redirecionado para `/institution` ✅

---

### CASO C: Email já é INSTITUTION

Se o resultado foi:

```javascript
Role atual: "institution"
```

**Ótimo!** Você já pode:

1. Faça logout (se estiver logado)
2. Faça login com `kauanvieiraxavierk@gmail.com`
3. Acesse o dashboard da instituição em `/institution` ✅

Nenhuma mudança necessária!

---

## 📋 Passo-a-Passo Completo

### 1️⃣ Descobrir Seu Role Atual

```javascript
// F12 → Console
const { data: userData } = await supabase.auth.getUser();
const { data: roleData } = await supabase
  .from("user_roles")
  .select("role")
  .eq("user_id", userData.user.id)
  .maybeSingle();
console.log("Role:", roleData?.role);
```

### 2️⃣ Conforme o Resultado:

**Se Role = null:**

```sql
INSERT INTO public.user_roles (user_id, role)
VALUES (
  (SELECT id FROM auth.users WHERE email = 'kauanvieiraxavierk@gmail.com'),
  'institution'
);
```

**Se Role = "adopter":**

```sql
UPDATE public.user_roles
SET role = 'institution'
WHERE user_id = (SELECT id FROM auth.users WHERE email = 'kauanvieiraxavierk@gmail.com');
```

**Se Role = "institution":**
✅ Já está pronto!

### 3️⃣ Faça Login

```
Email:  kauanvieiraxavierk@gmail.com
Senha:  (sua senha)
```

### 4️⃣ Resultado Esperado

- ✅ Sem tela de "Perfil incompleto"
- ✅ Vai direto para `/institution`
- ✅ Ve o dashboard da instituição

---

## 🆘 Se Ainda Não Funcionar

1. **Faça F5 para refreshar** a página
2. **Limpe cache do navegador** (Ctrl+Shift+Delete)
3. **Tente em outra aba anônima** (Ctrl+Shift+N)
4. **Verifique console para erros** (F12)

---

## 💡 Resumo das Opções

| Situação             | Ação                       | Resultado      |
| -------------------- | -------------------------- | -------------- |
| Role = null          | Inserir "institution"      | ✅ Instituição |
| Role = "adopter"     | Alterar para "institution" | ✅ Instituição |
| Role = "institution" | Nenhuma                    | ✅ Já pronto   |

---

**Qual é o seu caso? Verifique executando o JavaScript acima! 👆**

---

**Data:** 19 de outubro de 2025
