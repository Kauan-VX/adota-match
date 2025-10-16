# 🔥 INSTRUÇÕES PARA CRIAR ADMIN - PASSO A PASSO

## ❌ O QUE ESTÁ ACONTECENDO AGORA:

Você fez login com: `kauanvieiraxavierk@gmail.com` (UUID: `33ba055d-963c-48f0-a78a-f85e6d0a1e6e`)

Mas está tentando criar perfil para: `sayceplayer@gmail.com` (UUID: `bf58ac21-62c5-4fd9-8d80-e2c8772bce99`)

**RLS BLOQUEIA ISSO!** Você só pode criar seu próprio perfil (mesmo UUID).

---

## ✅ SOLUÇÃO - SIGA EXATAMENTE ESTA ORDEM:

### **PASSO 1: Deletar usuário incompleto**

1. Abra **Supabase Dashboard** → **SQL Editor**
2. Clique em **"New Query"**
3. Cole o conteúdo completo do arquivo: **`DELETAR-ADMIN-EXISTENTE.sql`**
4. Clique em **"RUN"**
5. ✅ Deve aparecer: **"✅ EMAIL LIVRE - Pode criar admin agora"**

---

### **PASSO 2: Criar admin completo**

1. No mesmo **SQL Editor**, clique em **"New Query"**
2. Cole o conteúdo completo do arquivo: **`CRIAR-ADMIN-LIMPO.sql`**
3. Clique em **"RUN"**
4. ✅ Deve aparecer **4 LINHAS** na verificação:
   - `AUTH.USERS` → sayceplayer@gmail.com
   - `AUTH.IDENTITIES` → email
   - `PROFILES` → Kauan (Admin)
   - `USER_ROLES` → admin

---

### **PASSO 3: Fazer LOGOUT do usuário atual**

1. Abra o aplicativo: http://localhost:5173
2. Faça **LOGOUT** (sair da conta `kauanvieiraxavierk@gmail.com`)
3. Limpe o cache do navegador (Ctrl + Shift + Delete)

---

### **PASSO 4: Fazer LOGIN com o admin**

1. Acesse: http://localhost:5173/auth/login
2. Use as credenciais:
   - 📧 Email: `sayceplayer@gmail.com`
   - 🔑 Senha: `Kauankvx2907`
3. ✅ Deve redirecionar para **AdminDashboard**

---

## 🚨 IMPORTANTE:

- ❌ **NÃO use** `/auth/admin-signup` (RLS bloqueia)
- ❌ **NÃO tente criar** via API (RLS bloqueia)
- ✅ **USE APENAS** os scripts SQL diretos no Supabase
- ✅ **FAÇA LOGOUT** antes de fazer login como admin

---

## 📁 Arquivos necessários:

1. `DELETAR-ADMIN-EXISTENTE.sql` ← Execute PRIMEIRO
2. `CRIAR-ADMIN-LIMPO.sql` ← Execute SEGUNDO

---

## 🔍 Como verificar se funcionou:

Após executar os 2 scripts SQL, você deve ver no resultado:

```
┌──────────────────┬──────────────────────────┬────────────────────────────────────┐
│ tabela           │ dados                    │ user_id                            │
├──────────────────┼──────────────────────────┼────────────────────────────────────┤
│ AUTH.USERS       │ sayceplayer@gmail.com    │ (algum UUID)                       │
│ AUTH.IDENTITIES  │ email                    │ (mesmo UUID)                       │
│ PROFILES         │ Kauan (Admin)            │ (mesmo UUID)                       │
│ USER_ROLES       │ admin                    │ (mesmo UUID)                       │
└──────────────────┴──────────────────────────┴────────────────────────────────────┘
```

Se viu essas 4 linhas → **SUCESSO!** Pode fazer login.

---

## ❓ Se ainda der erro:

Me mande um print da **aba "Notices"** no SQL Editor do Supabase após executar os scripts.
