# 📁 Estrutura do Projeto

## Visão Geral

```
adopt-spark-10503/
├── src/                          # Código-fonte principal
├── supabase/                     # Configuração do Supabase
├── public/                       # Arquivos estáticos
├── dist/                         # Build output (gerado)
├── node_modules/                 # Dependências (gerado)
├── DOCUMENTACAO/                 # 📍 Documentação (NOVO!)
├── package.json                  # Dependências do projeto
├── vite.config.ts               # Configuração do Vite
├── tailwind.config.ts           # Configuração do Tailwind
├── tsconfig.json                # Configuração do TypeScript
├── .env                         # Variáveis de ambiente
└── ...
```

---

## 📂 src/ - Código da Aplicação

### Estrutura Principal

```
src/
├── components/                  # Componentes React reutilizáveis
├── pages/                       # Páginas principais
├── hooks/                       # Custom React hooks
├── integrations/               # Integrações externas (Supabase)
├── types/                       # Definições de tipos TypeScript
├── lib/                         # Funções utilitárias
├── constants/                   # Constantes do aplicativo
├── styles/                      # CSS global
├── App.tsx                      # Componente raiz
├── main.tsx                     # Entrada da aplicação
└── router.tsx                   # Configuração de rotas
```

---

## 📦 src/components/ - Componentes

**Padrão:** Cada componente em sua própria pasta com `index.tsx`

```
components/
├── common/                      # Componentes gerais
│   ├── Header/
│   │   ├── index.tsx
│   │   ├── Header.module.css
│   │   └── types.ts
│   ├── Footer/
│   ├── Navigation/
│   ├── Breadcrumb/
│   └── ...
│
├── forms/                       # Formulários
│   ├── LoginForm/
│   ├── SignupForm/
│   ├── PetForm/
│   ├── AdoptionForm/
│   └── ...
│
├── cards/                       # Componentes tipo card
│   ├── PetCard/
│   ├── AdopterCard/
│   ├── InstitutionCard/
│   └── ...
│
├── modals/                      # Modais/Diálogos
│   ├── ConfirmDialog/
│   ├── EditPetModal/
│   ├── ViewDetailsModal/
│   └── ...
│
├── tables/                      # Tabelas de dados
│   ├── AdminUsersTable/
│   ├── PetsTable/
│   ├── AdoptionsTable/
│   └── ...
│
├── admin/                       # Componentes específicos do admin
│   ├── DashboardCard/
│   ├── StatisticsChart/
│   ├── ReportsPanel/
│   └── ...
│
└── ui/                          # Componentes de UI pura (sem lógica)
    ├── Button.tsx
    ├── Input.tsx
    ├── Select.tsx
    ├── Card.tsx
    ├── Dialog.tsx
    └── ...
```

---

## 📄 src/pages/ - Páginas e Rotas

```
pages/
├── login/
│   └── LoginPage.tsx           # Página de login
│
├── signup/
│   └── SignupPage.tsx          # Página de cadastro
│
├── dashboard/
│   ├── index.tsx               # Dashboard principal
│   ├── AdminDashboard.tsx      # Dashboard admin (com tabs)
│   │   ├── UsersTab
│   │   ├── AdoptersTab         # 📍 TAB QUE CORRIGIMOS!
│   │   ├── PetsTab
│   │   ├── AdoptionsTab
│   │   └── AnalyticsTab
│   ├── UserDashboard.tsx       # Dashboard do adotante
│   └── InstitutionDashboard.tsx # Dashboard da instituição
│
├── pets/
│   ├── index.tsx               # Lista de pets
│   ├── [id].tsx                # Detalhes de um pet
│   ├── create.tsx              # Criar novo pet
│   └── edit/[id].tsx           # Editar pet
│
├── adoptions/
│   ├── index.tsx               # Lista de adoções
│   ├── [id].tsx                # Detalhes da adoção
│   └── manage/[id].tsx         # Gerenciar adoção
│
├── profile/
│   ├── index.tsx               # Perfil do usuário
│   ├── edit.tsx                # Editar perfil
│   └── settings.tsx            # Configurações
│
├── institutions/
│   ├── index.tsx               # Lista de instituições
│   ├── [id].tsx                # Perfil da instituição
│   └── register.tsx            # Registrar instituição
│
├── 404.tsx                     # Página não encontrada
├── 500.tsx                     # Erro interno
└── ...
```

---

## 🪝 src/hooks/ - Custom Hooks

**Padrão:** `use` + NomeDaFuncionalidade

```
hooks/
├── use-auth.ts                 # ✅ Autenticação
│   ├── useAuth()               # Get user, loading, logout
│   └── useRequireAuth()        # Proteger rotas
│
├── use-admin-users.ts          # ✅ 📍 HOOK QUE CORRIGIMOS!
│   ├── useAdminUsers()         # Fetch users com roles
│   └── Retorna: { users, loading, error }
│
├── use-pets.ts                 # Gerenciar pets
│   ├── usePets()               # Listar pets
│   ├── useCreatePet()          # Criar pet
│   ├── useUpdatePet()          # Atualizar pet
│   └── useDeletePet()          # Deletar pet
│
├── use-adoptions.ts            # Gerenciar adoções
│   ├── useAdoptions()          # Listar adoções
│   ├── useCreateAdoption()     # Criar adoção
│   └── useUpdateAdoptionStatus() # Mudar status
│
├── use-form.ts                 # Helper para forms
│   └── useForm()               # State de form
│
├── use-debounce.ts             # Debounce para search
│   └── useDebounce()           # Delay para queries
│
└── use-local-storage.ts        # Persistência local
    └── useLocalStorage()       # Get/set no localStorage
```

---

## 🔗 src/integrations/ - Integrações

```
integrations/
├── supabase/
│   ├── client.ts               # ✅ Cliente Supabase
│   │   └── export const supabase = createClient(...)
│   │
│   ├── types.ts                # Tipos do banco
│   │   ├── Profile
│   │   ├── Pet
│   │   ├── Adoption
│   │   └── UserRole
│   │
│   ├── functions.ts            # Helper para queries comuns
│   │   ├── getUser()
│   │   ├── getPets()
│   │   ├── createAdoption()
│   │   └── ...
│   │
│   └── schema.ts               # Tipos completos do schema
│       └── type Database = ...
│
└── auth/                       # Autenticação (se separado)
    └── auth-service.ts
```

---

## 📝 src/types/ - Tipos TypeScript

```
types/
├── user.ts                     # Tipos de usuário
│   ├── interface User
│   ├── interface Profile
│   ├── interface UserRole
│   └── type AppRole = 'admin' | 'adopter' | 'institution'
│
├── pet.ts                      # Tipos de pet
│   ├── interface Pet
│   ├── interface Breed
│   ├── type PetSize = 'small' | 'medium' | 'large'
│   └── type PetStatus = 'available' | 'adopted' | 'pending'
│
├── adoption.ts                 # Tipos de adoção
│   ├── interface Adoption
│   ├── type AdoptionStatus = 'pending' | 'approved' | 'rejected' | 'completed'
│   └── interface AdoptionApplication
│
├── common.ts                   # Tipos gerais
│   ├── interface PaginationParams
│   ├── interface ApiResponse
│   └── interface ErrorResponse
│
└── forms.ts                    # Tipos de formulários
    ├── interface LoginFormData
    ├── interface SignupFormData
    └── interface PetFormData
```

---

## 🛠️ src/lib/ - Funções Utilitárias

```
lib/
├── utils.ts                    # Funções genéricas
│   ├── formatDate()            # Formatar datas
│   ├── formatPhone()           # Formatar telefone
│   ├── validateEmail()         # Validar email
│   └── formatCurrency()        # Formatar moeda
│
├── validators.ts               # Validação (Zod)
│   ├── loginSchema
│   ├── signupSchema
│   ├── petFormSchema
│   └── adoptionFormSchema
│
├── api-client.ts               # Client para APIs
│   ├── fetchUser()
│   ├── fetchPets()
│   └── ...
│
├── storage.ts                  # Operações com Storage
│   ├── uploadImage()
│   ├── deleteImage()
│   └── getImageUrl()
│
├── auth-utils.ts               # Utilitários de auth
│   ├── hashPassword()
│   ├── isUserAdmin()
│   ├── hasPermission()
│   └── ...
│
└── error-handler.ts            # Tratamento de erros
    ├── handleApiError()
    └── UserFriendlyError
```

---

## ⚙️ src/constants/ - Constantes

```
constants/
├── api.ts                      # URLs e endpoints
│   ├── SUPABASE_URL
│   ├── API_BASE_URL
│   └── STORAGE_BUCKET_NAMES
│
├── messages.ts                 # Mensagens de usuário
│   ├── SUCCESS_MESSAGES
│   ├── ERROR_MESSAGES
│   └── VALIDATION_MESSAGES
│
├── roles.ts                    # Definições de roles
│   ├── ROLE_ADMIN
│   ├── ROLE_ADOPTER
│   └── ROLE_INSTITUTION
│
├── colors.ts                   # Cores do projeto
│   └── COLOR_PALETTE
│
├── regex.ts                    # Expressões regulares
│   ├── EMAIL_REGEX
│   ├── PHONE_REGEX
│   └── ...
│
└── limits.ts                   # Limites do sistema
    ├── MAX_FILE_SIZE
    ├── PAGINATION_LIMIT
    └── ...
```

---

## 🎨 src/styles/ - Estilos

```
styles/
├── globals.css                 # Estilos globais
│   ├── Tailwind imports
│   ├── CSS resets
│   └── Global styles
│
├── variables.css               # CSS variables
│   ├── --color-*
│   ├── --spacing-*
│   └── --font-*
│
└── animations.css              # Animações custom
    └── @keyframes ...
```

---

## 📦 supabase/ - Backend

```
supabase/
├── functions/                  # Edge Functions
│   ├── admin-get-users/        # ✅ Função que usamos
│   │   └── index.ts            # Retorna users com roles
│   │
│   ├── create-adoption/
│   │   └── index.ts
│   │
│   ├── get-analytics/
│   │   └── index.ts
│   │
│   └── ... (outras funções)
│
├── migrations/                 # Migrações do banco
│   ├── 001_create_profiles.sql
│   ├── 002_create_pets.sql
│   ├── 003_create_adoptions.sql
│   └── ... (histórico de mudanças)
│
└── config.toml                 # Configuração do Supabase
```

---

## 📄 Arquivos Principais no Root

```
package.json                    # ✅ Dependências e scripts
│
vite.config.ts                  # ✅ Configuração do bundler
├── import.meta.env handling
├── Alias paths (@)
└── Dev server config
│
tsconfig.json                   # ✅ Configuração TypeScript
├── Strict mode: true
├── Paths: @ → src
└── Target: ES2020
│
tailwind.config.ts              # ✅ Configuração Tailwind
├── Content paths
├── Theme
└── Plugins
│
.env                            # ✅ Variáveis de ambiente
├── VITE_SUPABASE_URL
├── VITE_SUPABASE_ANON_KEY
└── ... (não fazer commit!)
│
eslint.config.js                # Linting configuration
│
components.json                 # Configuração de componentes UI
│
bun.lockb                       # Lock file do Bun (se usar)
│
README.md                       # Documentação geral do projeto
│
.gitignore                      # Arquivos a ignorar no git
│
DOCUMENTACAO/                   # 📍 NOVA PASTA!
├── 00_INDICE.md
├── 01_ARQUITETURA.md
├── 02_ESTRUTURA_PROJETO.md     # 📍 Este arquivo
├── ... (19 docs mais)
└── 24_GLOSSARIO.md
```

---

## 🗂️ Como Navegar

### Se você quer...

**Encontrar um componente:**

```
src/components/ + tipo (common/forms/cards/etc)
Exemplo: Avatar → src/components/common/Avatar/
```

**Criar uma nova página:**

```
src/pages/nome-da-feature/index.tsx
Usar router.tsx para adicionar rota
```

**Adicionar um hook:**

```
src/hooks/use-nome-do-hook.ts
Follow: use + CamelCase
```

**Adicionar um tipo:**

```
src/types/nome-do-tipo.ts
ou tipos específicos já existem em tipo correspondente
```

**Adicionar validação:**

```
src/lib/validators.ts
usar Zod schema
```

**Adicionar Edge Function:**

```
supabase/functions/nome-da-funcao/index.ts
Deploy: supabase functions deploy nome-da-funcao
```

---

## 📊 Fluxo de Importações

```
App.tsx (raiz)
    ↓
router.tsx (rotas)
    ↓
pages/* (páginas)
    ↓
components/* (componentes)
    ↓
hooks/* (lógica)
    ↓
integrations/supabase/* (backend)
    ↓
types/* (tipos)
    ↓
lib/* (utilitários)
    ↓
constants/* (constantes)
```

---

## 🔑 Convenções de Nomenclatura

| Item             | Padrão           | Exemplo             |
| ---------------- | ---------------- | ------------------- |
| Componentes      | PascalCase       | `UserProfile.tsx`   |
| Hooks            | use + PascalCase | `useAuth.ts`        |
| Funções          | camelCase        | `fetchUsers()`      |
| Constantes       | UPPER_SNAKE_CASE | `MAX_FILE_SIZE`     |
| Tipos/Interfaces | PascalCase       | `interface User`    |
| Arquivos CSS     | nome.module.css  | `Button.module.css` |
| Diretórios       | kebab-case       | `user-profile/`     |
| Variáveis        | camelCase        | `firstName`         |

---

## 📍 Arquivos Críticos (NÃO APAGAR!)

1. **src/integrations/supabase/client.ts**

   - ❌ Se deletar: App inteira quebra (sem Supabase)

2. **src/App.tsx**

   - ❌ Se deletar: App não renderiza

3. **vite.config.ts**

   - ❌ Se deletar: Build não funciona

4. **package.json**

   - ❌ Se deletar: npm install não funciona

5. **supabase/config.toml**
   - ❌ Se deletar: Supabase local não funciona

---

## 🚀 Scripts Úteis (em package.json)

```json
{
  "scripts": {
    "dev": "vite", // Dev server
    "build": "vite build", // Build produção
    "build:watch": "vite build --watch", // Build em watch
    "lint": "eslint .", // Verificar código
    "type-check": "tsc --noEmit", // Verificar tipos
    "preview": "vite preview" // Preview do build
  }
}
```

---

## 📚 Relacionado

- Veja **01_ARQUITETURA.md** para entender o fluxo de dados
- Veja **03_TIPOS_DADOS.md** para tipos detalhados
- Veja **14_DATABASE.md** para schema do banco

---

**Última atualização:** 19 de outubro de 2025
