# 📖 Guia para Novo Agent

## 🎯 Bem-vindo ao Adopt Spark!

Este é um guia passo a passo para um novo agent/dev entender o projeto rapidinho.

---

## ⏱️ Primeira Hora

### 1. Leia em 5 minutos

- [**TIPOS_USUARIOS.md**](./04_TIPOS_USUARIOS.md) - Os 3 tipos de user

### 2. Entenda a estrutura em 5 minutos

- Pasta `src/` = Frontend React
- Pasta `supabase/` = Backend (SQL, Edge Functions)
- Arquivo `package.json` = Dependencies

### 3. Veja a stack em 5 minutos

- **Frontend:** React + TypeScript + Tailwind
- **Backend:** Supabase (PostgreSQL + Edge Functions)
- **Auth:** Supabase Auth (email/password)

---

## 🏗️ Primeira Meia Hora

### Leia estes documentos:

1. [**01_ARQUITETURA.md**](./01_ARQUITETURA.md) - Stack & fluxos principais
2. [**02_ESTRUTURA_PROJETO.md**](./02_ESTRUTURA_PROJETO.md) - Organização de pastas
3. [**04_TIPOS_USUARIOS.md**](./04_TIPOS_USUARIOS.md) - Roles & permissões

### Pratique:

```bash
# Clonar projeto
git clone https://github.com/seu-repo/adopt-spark.git
cd adopt-spark

# Instalar dependencies
npm install

# Criar arquivo .env com keys Supabase
# (Pedir para o lead)

# Iniciar dev
npm run dev
```

---

## 🔍 Primeira Hora Completa

### Explore o código:

1. **Abra `src/pages/auth/AdopterSignup.tsx`**

   - Veja como funciona cadastro
   - Entenda fluxo: validação → auth.signUp() → create profile → insert role

2. **Abra `src/pages/dashboard/AdminDashboard.tsx`**

   - Veja como mostra dados de usuários
   - Entenda: tabs diferentes para roles diferentes

3. **Abra `supabase/functions/admin-get-users/index.ts`**

   - Veja como Edge Function usa service role
   - Entenda: bypass RLS, retorna dados mergidos

4. **Abra `src/hooks/use-admin-users.ts`**
   - Veja como frontend chama Edge Function
   - Entenda: try Edge Function → fallback to direct query

---

## 💡 Conceitos-Chave

### 1. Tipos de Usuários (Roles)

```typescript
'admin'       = Vê tudo, controla tudo
'adopter'     = Busca & adota pets
'institution' = Publica & gerencia pets
```

### 2. Fluxo de Autenticação

```
1. Usuário preenche signup
2. signUp() cria auth.users no Supabase
3. Trigger cria profiles
4. INSERT user_roles com role correto
5. Usuário pode fazer login
```

### 3. RLS (Row Level Security)

```
Cada usuário vê APENAS:
- Admin: TUDO
- Adopter: Pets públicos + suas adoções
- Institution: Seus pets + suas adoções
(Enforçado no banco de dados!)
```

### 4. Edge Functions

```
São funções no backend (Deno) que:
- Usam service role (sem RLS)
- Fazem queries complexas
- Validações pesadas
- Operações admin
```

---

## 📚 Guia de Referência Rápida

### Estrutura de Pastas

```
src/
├── pages/                 # Páginas (Auth, Dashboard, Admin)
├── components/            # Componentes reutilizáveis
├── hooks/                 # Hooks React customizados
├── lib/                   # Utilities, validações
├── integrations/
│   └── supabase/         # Cliente Supabase
└── styles/               # CSS/Tailwind

supabase/
├── functions/            # Edge Functions
├── migrations/           # SQL migrations
└── schema.sql           # Definição das tabelas
```

### Arquivos Principais

```
src/hooks/use-auth.ts           = Autenticação
src/hooks/use-admin-users.ts    = Busca usuários (admin)
src/pages/dashboard/AdminDashboard.tsx  = Dashboard admin
supabase/functions/admin-get-users/     = Edge Function admin
```

---

## 🔧 Tarefas Comuns

### Como ver dados no Supabase

1. Acesse https://supabase.com/dashboard
2. Selecione projeto
3. Vá para "SQL Editor"
4. Execute query:

```sql
SELECT * FROM profiles LIMIT 10;
SELECT * FROM user_roles;
SELECT * FROM pets WHERE user_id = 'uuid-aqui';
```

### Como fazer uma query no frontend

```typescript
import { supabase } from "@/integrations/supabase/client";

const { data, error } = await supabase
  .from("pets")
  .select("*")
  .eq("status", "available");

if (error) console.error(error);
else console.log(data);
```

### Como fazer uma query como admin

```typescript
// Usar Edge Function (tem service role)
const { data } = await supabase.functions.invoke("admin-get-users");

// Ou chamar Supabase diretamente no backend
const sbAdmin = createClient(url, SERVICE_ROLE_KEY);
const { data } = await sbAdmin.from("table").select();
```

### Como criar um novo usuário no banco

```sql
-- 1. Auth user é criado automaticamente no signup
-- 2. Profile é criado via trigger
-- 3. Role é inserido no signup

-- Manual (se precisar):
INSERT INTO user_roles (user_id, role)
VALUES ('uuid-do-usuario', 'adopter'::app_role);
```

---

## 🐛 Quando Algo Dá Errado

### Problema: Usuário não vê dados

**Check:**

1. Usuário está logado? → `useAuth()`
2. Role correto? → `SELECT * FROM user_roles WHERE user_id = auth.uid();`
3. RLS bloqueando? → Testar com Edge Function (service role)

### Problema: Build falha

**Check:**

1. TypeScript errors? → `npm run build`
2. Dependencies faltando? → `npm install`
3. Arquivo .env? → Precisa de `VITE_SUPABASE_URL` e `VITE_SUPABASE_ANON_KEY`

### Problema: Erro "Not authenticated"

**Check:**

1. User está logado? → `const { user } = await supabase.auth.getUser();`
2. Session expirou? → Login novamente
3. Token inválido? → Limpar localStorage e fazer login

---

## 📞 Próximos Passos

### Se você vai trabalhar em:

**Features para Adotantes:**
→ Leia [**09_ADOTANTES.md**](./09_ADOTANTES.md)

**Features de Pets:**
→ Leia [**07_PETS.md**](./07_PETS.md)

**Features de Adoção:**
→ Leia [**08_ADOCOES.md**](./08_ADOCOES.md)

**Admin Panel:**
→ Leia [**11_ADMIN_PANEL.md**](./11_ADMIN_PANEL.md)

**Analytics/Relatórios:**
→ Leia [**12_ANALYTICS.md**](./12_ANALYTICS.md)

**Banco de Dados:**
→ Leia [**14_DATABASE.md**](./14_DATABASE.md)

**Segurança/RLS:**
→ Leia [**06_PERMISSOES.md**](./06_PERMISSOES.md)

---

## ✅ Checklist de Onboarding

- [ ] Clonou o projeto
- [ ] Entendeu os 3 tipos de user
- [ ] Consegue fazer login em desenvolvimento
- [ ] Consegue ver dados no Supabase
- [ ] Leu pelo menos 3 documentos
- [ ] Identificou 1 arquivo importante para sua tarefa
- [ ] Pronto para começar! 🚀

---

## 🆘 Perguntas Comuns

**P: Como testar como admin?**  
R: Use o usuário admin (dados em `04_TIPOS_USUARIOS.md`) ou execute:

```sql
INSERT INTO user_roles (user_id, role)
VALUES ('seu-uuid', 'admin'::app_role);
```

**P: Onde estão as variáveis de ambiente?**  
R: Criar arquivo `.env` com:

```
VITE_SUPABASE_URL=https://seu-projeto.supabase.co
VITE_SUPABASE_ANON_KEY=sua-chave-anonima
```

**P: Como fazer deploy?**  
R: Leia [**20_CHECKLIST_DEPLOY.md**](./20_CHECKLIST_DEPLOY.md)

**P: Como debugar RLS?**  
R: Leia [**06_PERMISSOES.md**](./06_PERMISSOES.md) - seção "Debugar Problemas"

**P: Qual é a password de teste?**  
R: Veja [**04_TIPOS_USUARIOS.md**](./04_TIPOS_USUARIOS.md) - "Dados de Teste"

---

## 📚 Próxima Leitura Recomendada

1. ✅ Este documento (21_GUIA_NOVO_AGENTE.md)
2. → [**22_REFERENCIA_RAPIDA.md**](./22_REFERENCIA_RAPIDA.md)
3. → [**04_TIPOS_USUARIOS.md**](./04_TIPOS_USUARIOS.md)
4. → [**01_ARQUITETURA.md**](./01_ARQUITETURA.md)
5. → [**06_PERMISSOES.md**](./06_PERMISSOES.md)

---

## 🎯 Resumo em 1 Sentença

> **Adopt Spark é um marketplace de adoção de pets onde admins gerenciam, instituições publicam pets, e adotantes procuram seus companheiros perfeitos - tudo com segurança via RLS e autenticação Supabase.**

---

**Bem-vindo ao time! 🚀**

Qualquer dúvida, consulte a documentação ou pergunte no Slack/Discord!

**Última atualização:** 19 de outubro de 2025
