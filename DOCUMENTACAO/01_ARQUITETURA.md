# 🏗️ Arquitetura do Adopt Spark

## Stack Tecnológico

### Frontend

- **React 18** - UI framework com hooks
- **TypeScript** (strict mode) - Type safety
- **Vite 5.4.19** - Build tool (3900 módulos)
- **React Router** - Navigation
- **shadcn/ui** - Component library
- **Tailwind CSS** - Styling
- **Sonner** - Toasts & notifications
- **React Hook Form** - Form management
- **Zod** - Schema validation

### Backend

- **Supabase** - BaaS (Backend as a Service)
  - PostgreSQL database
  - PostgREST API
  - Row Level Security (RLS)
  - Real-time subscriptions
  - Storage (AWS S3)
  - Edge Functions (Deno)

### Infraestrutura

- **Node.js** - Runtime
- **Bun** - Package manager
- **Git** - Version control

---

## 🗄️ Banco de Dados

### Tabelas Principais

#### `auth.users` (Supabase Auth)

- `id` (UUID) - PK, gerado por Supabase
- `email` - Email único
- `encrypted_password` - Hash bcrypt
- `email_confirmed_at` - Timestamp
- `raw_user_meta_data` - JSONB (role, metadata)

#### `public.profiles`

```sql
CREATE TABLE profiles (
  id UUID PRIMARY KEY (gerado automaticamente),
  user_id UUID REFERENCES auth.users(id) - NOT NULL, UNIQUE
  full_name VARCHAR - Nome completo
  email VARCHAR - Email (denormalizado de auth)
  avatar_url VARCHAR - URL da foto
  phone VARCHAR - Telefone
  created_at TIMESTAMP - Data criação
  updated_at TIMESTAMP - Data última atualização

  -- Campos de endereço
  cep VARCHAR - CEP (formato: XXXXX-XXX)
  street VARCHAR - Rua/Avenida
  number VARCHAR - Número
  complement VARCHAR - Complemento (apto, etc)
  neighborhood VARCHAR - Bairro
  city VARCHAR - Cidade
  state VARCHAR - Estado (UF)

  -- Campos adicionais
  bio TEXT - Biografia
  verified_at TIMESTAMP - Verificação
)
```

#### `public.user_roles`

```sql
CREATE TABLE user_roles (
  user_id UUID PRIMARY KEY REFERENCES auth.users(id)
  role app_role NOT NULL (ENUM: 'admin', 'adopter', 'institution')
  created_at TIMESTAMP DEFAULT now()
  updated_at TIMESTAMP DEFAULT now()
)
```

#### `public.pets`

```sql
CREATE TABLE pets (
  id UUID PRIMARY KEY
  user_id UUID NOT NULL REFERENCES auth.users(id) - Dono (instituição)
  name VARCHAR NOT NULL - Nome do pet
  species VARCHAR NOT NULL - Espécie (cachorro, gato, etc)
  breed_id UUID REFERENCES breeds(id) - Raça
  age_years INT - Anos
  age_months INT - Meses
  size app_size (ENUM: 'small', 'medium', 'large')
  color VARCHAR - Cor
  description TEXT - Descrição

  -- Status
  status app_pet_status (ENUM: 'available', 'adopted', 'pending')
  adoption_id UUID REFERENCES adoptions(id) - Adoção vinculada

  -- Timestamps
  created_at TIMESTAMP DEFAULT now()
  updated_at TIMESTAMP DEFAULT now()
)
```

#### `public.breeds`

```sql
CREATE TABLE breeds (
  id UUID PRIMARY KEY
  name VARCHAR NOT NULL - Nome (ex: Labrador)
  species VARCHAR NOT NULL - Espécie (cachorro, gato)
  description TEXT
  created_at TIMESTAMP DEFAULT now()
)
```

#### `public.adoptions`

```sql
CREATE TABLE adoptions (
  id UUID PRIMARY KEY
  pet_id UUID NOT NULL REFERENCES pets(id) - Pet adotado
  adopter_id UUID NOT NULL REFERENCES auth.users(id) - Adotante
  institution_id UUID NOT NULL REFERENCES auth.users(id) - Instituição

  -- Status
  status app_adoption_status (ENUM: 'pending', 'approved', 'rejected', 'completed')

  -- Datas
  application_date TIMESTAMP DEFAULT now()
  approval_date TIMESTAMP
  rejection_date TIMESTAMP
  completion_date TIMESTAMP

  -- Notas
  notes TEXT - Motivo da rejeição, notas

  created_at TIMESTAMP DEFAULT now()
  updated_at TIMESTAMP DEFAULT now()
)
```

#### `public.pet_photos`

```sql
CREATE TABLE pet_photos (
  id UUID PRIMARY KEY
  pet_id UUID NOT NULL REFERENCES pets(id)
  photo_url VARCHAR NOT NULL - URL no Storage
  display_order INT - Ordem de exibição
  created_at TIMESTAMP DEFAULT now()
)
```

---

## 🔐 Row Level Security (RLS)

### Padrão de Policies

```sql
-- Admin: Vê tudo
CREATE POLICY "admin_access"
  ON table_name
  FOR ALL
  USING (has_role(auth.uid(), 'admin'::app_role));

-- User vê seus próprios dados
CREATE POLICY "user_own_data"
  ON table_name
  FOR SELECT
  USING (user_id = auth.uid());

-- Instituição vê seus pets e adoções
CREATE POLICY "institution_own_resources"
  ON table_name
  FOR SELECT
  USING (user_id = auth.uid() OR institution_id = auth.uid());
```

### Tabelas com RLS Ativa

| Tabela     | RLS         | Admin | Owner | Public |
| ---------- | ----------- | ----- | ----- | ------ |
| profiles   | ❌ Disabled | ✓     | ✓     | ✓      |
| user_roles | ✅          | ✓     | ✓     | ✗      |
| pets       | ✅          | ✓     | ✓     | ✓      |
| adoptions  | ✅          | ✓     | ✓     | ✗      |
| pet_photos | ✅          | ✓     | ✓     | ✓      |

---

## 🔄 Fluxos Principais

### 1. Autenticação & Cadastro

```
1. Usuário preenche formulário
2. signUp() cria auth.users
3. Trigger automático cria profile vazio
4. signUp() também insere em user_roles (com role específico)
5. Email de confirmação enviado
6. Usuário confirma email
7. Redireciona para onboarding/dashboard
```

### 2. Criação de Pet

```
1. Instituição logada preenche formulário
2. Validação (raça, tamanho, etc)
3. INSERT em pets com user_id = auth.uid()
4. Opcionalmente upload de fotos (storage)
5. INSERT em pet_photos para cada foto
6. Pet fica "available"
```

### 3. Fluxo de Adoção

```
Adotante:
1. Visualiza pet
2. Clica "Solicitar Adoção"
3. Preenche questionário (opcional)
4. INSERT em adoptions (status = 'pending')

Instituição:
5. Vê aplicação no dashboard
6. Analisa dados do adotante
7. Aprova ou rejeita
8. UPDATE adoptions.status
9. UPDATE pets.status = 'adopted'
10. UPDATE pets.adoption_id

Adotante:
11. Recebe notificação
12. Vê status em "Minhas Adoções"
```

---

## 📡 API & Edge Functions

### Edge Functions Principais

| Função                   | Descrição                       | Auth   |
| ------------------------ | ------------------------------- | ------ |
| `admin-get-users`        | Lista usuários para admin panel | Admin  |
| `admin-get-institutions` | Lista instituições              | Admin  |
| `get-pet-suggestions`    | Sugestões de pets para adotante | Any    |
| `send-notification`      | Envia emails/notificações       | System |

### Endpoints PostgREST

```
GET    /rest/v1/pets?status=eq.available
POST   /rest/v1/adoptions
PATCH  /rest/v1/adoptions?id=eq.{id}
DELETE /rest/v1/pets?id=eq.{id}
```

---

## 🎨 Componentes Principais

### Pages

- `/auth/adopter-signup` - Cadastro adotante
- `/auth/institution-signup` - Cadastro instituição
- `/auth/login` - Login
- `/dashboard/adopter` - Dashboard adotante
- `/dashboard/institution` - Dashboard instituição
- `/admin` - Admin panel
- `/pets` - Listagem de pets
- `/pet/:id` - Detalhe do pet

### Hooks Principais

- `useAuth()` - Autenticação
- `useAdminUsers()` - Lista usuários admin
- `useAdoptionMetrics()` - Métricas para analytics
- `useCep()` - Busca de endereço por CEP

### Componentes UI

- `AdminDashboard` - Dashboard admin principal
- `PetCard` - Card de pet
- `AdoptionForm` - Formulário de adoção
- `InstituitionProfile` - Perfil da instituição

---

## 🔑 Enums & Tipos

```typescript
type app_role = "admin" | "adopter" | "institution";

type app_pet_status = "available" | "adopted" | "pending";

type app_adoption_status = "pending" | "approved" | "rejected" | "completed";

type app_size = "small" | "medium" | "large";
```

---

## 📊 Deployment

### Ambiente

- **Frontend:** Vite build → dist folder
- **Backend:** Supabase cloud
- **Database:** PostgreSQL hosted (Supabase)
- **Storage:** AWS S3 (via Supabase Storage)

### Build Process

```bash
npm run build  # Vite build
# Output: dist/
```

---

**Última atualização:** 19 de outubro de 2025
