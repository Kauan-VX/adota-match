# 📋 Tipos de Dados - Interfaces TypeScript

## Visão Geral

Todos os tipos estão em `src/types/` ou `src/integrations/supabase/types.ts`

---

## 👤 User / Usuário

### Interface Profile (Dados básicos do usuário)

```typescript
interface Profile {
  id: string; // UUID primário
  user_id: string; // UUID do auth.users
  email: string; // Email único
  full_name: string; // Nome completo
  phone?: string; // Telefone (opcional)
  avatar_url?: string; // URL da foto de perfil
  bio?: string; // Biografia/descrição
  address?: string; // Endereço
  city?: string; // Cidade
  state?: string; // Estado (UF)
  zip_code?: string; // CEP/Código postal
  cpf?: string; // CPF (para adotantes)
  cnpj?: string; // CNPJ (para instituições)
  birth_date?: string; // Data de nascimento (ISO)
  gender?: "M" | "F" | "Other"; // Gênero
  status: "active" | "inactive" | "suspended"; // Status da conta
  created_at: string; // ISO timestamp
  updated_at: string; // ISO timestamp
  deleted_at?: string; // Soft delete
  verified: boolean; // Email verificado?
  last_login?: string; // Último login
}
```

### Interface UserRole (Papel do usuário)

```typescript
type AppRole = "admin" | "adopter" | "institution";

interface UserRole {
  user_id: string; // UUID (chave primária)
  role: AppRole; // admin | adopter | institution
  assigned_at: string; // Quando foi atribuído
  assigned_by?: string; // Quem atribuiu
}
```

### Interface AdminUser (Para admin dashboard)

```typescript
interface AdminUser extends Profile {
  role: AppRole | null;
  adoption_count?: number; // Quantas adoções este adotante fez
  created_pets_count?: number; // Quantos pets criou (instituição)
}
```

### Interface AuthUser (User autenticado)

```typescript
interface AuthUser {
  id: string; // UUID
  email: string;
  email_confirmed_at?: string;
  user_metadata?: {
    role?: AppRole;
    avatar_url?: string;
  };
  aud: string;
  created_at: string;
}
```

---

## 🐾 Pet / Animal

### Interface Pet (Dados do animal)

```typescript
type PetSize = "small" | "medium" | "large";
type PetStatus = "available" | "adopted" | "pending" | "inactive";
type PetSpecies = "dog" | "cat" | "bird" | "rabbit" | "other";

interface Pet {
  id: string; // UUID
  user_id: string; // UUID da instituição que criou
  name: string; // Nome do pet
  species: PetSpecies; // Espécie
  breed_id?: string; // UUID da raça
  breed?: Breed; // Dados da raça (se populated)
  size: PetSize; // Tamanho
  age_years?: number; // Anos de vida
  age_months?: number; // Meses adicionais
  color?: string; // Cor/marcações
  weight_kg?: number; // Peso em kg
  gender?: "M" | "F"; // Gênero
  vaccination_status?: "not_started" | "incomplete" | "complete";
  neutered?: boolean; // Castrado/esterilizado
  microchip_id?: string; // Número do microchip
  medical_history?: string; // Histórico médico
  personality?: string[]; // Array de traits: ['friendly', 'active', ...]
  description: string; // Descrição/biografia
  status: PetStatus; // Status atual
  photos?: PetPhoto[]; // Fotos do pet
  requirements?: string; // Requisitos para adoção
  adoption_fee?: number; // Taxa de adoção em R$
  created_at: string; // ISO timestamp
  updated_at: string; // ISO timestamp
  adopted_date?: string; // Data que foi adotado
}
```

### Interface Breed (Raça de animal)

```typescript
interface Breed {
  id: string; // UUID
  name: string; // Nome da raça
  species: PetSpecies; // Para qual espécie
  size_category: PetSize; // Tamanho típico
  description?: string; // Descrição
  life_expectancy?: string; // Expectativa de vida
  temperament?: string; // Temperamento típico
  common_health_issues?: string; // Problemas de saúde comuns
}
```

### Interface PetPhoto (Foto do pet)

```typescript
interface PetPhoto {
  id: string; // UUID
  pet_id: string; // UUID do pet
  url: string; // URL da imagem
  storage_path: string; // Caminho em Supabase Storage
  uploaded_at: string; // ISO timestamp
  is_primary?: boolean; // É a foto principal?
  order?: number; // Ordem de exibição
}
```

---

## 🏠 Adoption / Adoção

### Interface Adoption (Pedido de adoção)

```typescript
type AdoptionStatus =
  | "pending"
  | "approved"
  | "rejected"
  | "completed"
  | "cancelled";

interface Adoption {
  id: string; // UUID
  pet_id: string; // UUID do pet
  adopter_id: string; // UUID do adotante
  institution_id: string; // UUID da instituição
  status: AdoptionStatus; // Estado do pedido
  application_date: string; // ISO timestamp - quando foi feito o pedido
  decision_date?: string; // ISO timestamp - quando foi decidido
  completion_date?: string; // ISO timestamp - quando foi completado
  reason_for_adoption?: string; // Por que quer adotar
  household_info?: string; // Info sobre a casa
  other_pets?: string; // Outros pets que tem
  experience_with_pets?: string; // Experiência anterior
  notes?: string; // Notas da instituição
  rejection_reason?: string; // Se rejeitado, por quê
  created_at: string; // ISO timestamp
  updated_at: string; // ISO timestamp
}
```

### Interface AdoptionWithRelations (Com dados relacionados)

```typescript
interface AdoptionWithRelations extends Adoption {
  pet?: Pet; // Dados completos do pet
  adopter?: Profile; // Dados do adotante
  institution?: Profile; // Dados da instituição
}
```

---

## 🏢 Institution / Instituição

### Interface Institution (Dados da instituição)

```typescript
interface Institution extends Profile {
  role: "institution";
  registration_number?: string; // Número de registro oficial
  phone?: string; // Telefone de contato
  website?: string; // Website
  description?: string; // Sobre a instituição
  pets_count?: number; // Quantos pets tem
  adoption_success_rate?: number; // Taxa de adoção bem-sucedida (0-100)
}
```

---

## 📊 Analytics / Métricas

### Interface DashboardStats (Estatísticas gerais)

```typescript
interface DashboardStats {
  total_users: number; // Total de usuários
  total_adopters: number; // Total de adotantes
  total_institutions: number; // Total de instituições
  total_admins: number; // Total de admins
  total_pets: number; // Total de pets
  available_pets: number; // Pets disponíveis
  adopted_pets: number; // Pets adotados
  pending_adoptions: number; // Adoções pendentes
  approved_adoptions: number; // Adoções aprovadas
  total_adoptions: number; // Total de adoções
}
```

### Interface InstitutionStats (Estatísticas por instituição)

```typescript
interface InstitutionStats {
  institution_id: string;
  institution_name: string;
  total_pets: number;
  available_pets: number;
  adopted_pets: number;
  pending_adoptions: number;
  approved_adoptions: number;
  success_rate: number; // % de adoções bem-sucedidas
  created_at: string;
}
```

---

## 🔍 Formulários

### Interface LoginFormData

```typescript
interface LoginFormData {
  email: string; // Email para login
  password: string; // Senha (min 6 chars)
  remember_me?: boolean; // Manter conectado
}
```

### Interface SignupFormData

```typescript
interface SignupFormData {
  email: string;
  password: string; // Min 6 chars
  password_confirm: string; // Confirmação
  full_name: string;
  role: AppRole; // Tipo de usuário
  terms_accepted: boolean; // Concordou com termos
  cpf?: string; // Para adotantes
  cnpj?: string; // Para instituições
  phone?: string; // Telefone
}
```

### Interface PetFormData

```typescript
interface PetFormData {
  name: string;
  species: PetSpecies;
  breed_id?: string;
  size: PetSize;
  age_years?: number;
  age_months?: number;
  color?: string;
  weight_kg?: number;
  gender?: "M" | "F";
  description: string;
  status: PetStatus;
  vaccination_status?: string;
  neutered?: boolean;
  microchip_id?: string;
  personality?: string[];
  requirements?: string;
  adoption_fee?: number;
  photos?: File[]; // Files para upload
}
```

### Interface AdoptionFormData

```typescript
interface AdoptionFormData {
  reason_for_adoption: string;
  household_info: string;
  other_pets?: string;
  experience_with_pets?: string;
}
```

### Interface ProfileEditFormData

```typescript
interface ProfileEditFormData {
  full_name: string;
  phone?: string;
  avatar?: File; // Arquivo para upload
  bio?: string;
  address?: string;
  city?: string;
  state?: string;
  zip_code?: string;
  birth_date?: string; // YYYY-MM-DD
  gender?: "M" | "F" | "Other";
}
```

---

## 🔧 Utilitários

### Interface ApiResponse (Resposta genérica de API)

```typescript
interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
  status_code: number;
}
```

### Interface PaginationParams

```typescript
interface PaginationParams {
  page: number; // Número da página (1-based)
  limit: number; // Items por página
  offset?: number; // Calculado: (page - 1) * limit
}
```

### Interface PaginatedResponse (Resposta com paginação)

```typescript
interface PaginatedResponse<T> {
  data: T[];
  pagination: {
    page: number;
    limit: number;
    total: number; // Total de items
    pages: number; // Total de páginas
  };
}
```

### Interface ErrorResponse

```typescript
interface ErrorResponse {
  success: false;
  error: string;
  code?: string; // Código de erro (ex: 'AUTH_ERROR')
  details?: Record<string, string>; // Detalhes adicionais
  timestamp: string; // ISO timestamp
}
```

### Interface FilterOptions

```typescript
interface FilterOptions {
  search?: string; // String de busca
  sort_by?: string; // Campo para ordenar
  sort_order?: "asc" | "desc"; // Direção
  status?: string; // Filtrar por status
  role?: AppRole; // Filtrar por role
  date_from?: string; // Data inicial (YYYY-MM-DD)
  date_to?: string; // Data final (YYYY-MM-DD)
}
```

---

## 🎨 UI Components

### Interface ButtonProps

```typescript
interface ButtonProps {
  children: React.ReactNode;
  onClick?: () => void;
  variant?: "primary" | "secondary" | "danger";
  size?: "sm" | "md" | "lg";
  disabled?: boolean;
  loading?: boolean;
  className?: string;
}
```

### Interface InputProps

```typescript
interface InputProps {
  value: string;
  onChange: (value: string) => void;
  label?: string;
  placeholder?: string;
  type?: "text" | "email" | "password" | "number" | "date";
  error?: string;
  required?: boolean;
  disabled?: boolean;
  className?: string;
}
```

### Interface SelectOption

```typescript
interface SelectOption {
  value: string | number;
  label: string;
  disabled?: boolean;
}

interface SelectProps {
  value: string | number;
  onChange: (value: string | number) => void;
  options: SelectOption[];
  label?: string;
  placeholder?: string;
  error?: string;
  required?: boolean;
  disabled?: boolean;
}
```

### Interface ModalProps

```typescript
interface ModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  children: React.ReactNode;
  actions?: React.ReactNode;
  size?: "sm" | "md" | "lg";
}
```

---

## 🔐 RLS & Security

### Interface RLSPolicy

```typescript
interface RLSPolicy {
  policyname: string; // Nome da policy
  tablename: string; // Tabela afetada
  permissive: boolean; // true = PERMISSIVE, false = RESTRICTIVE
  roles: string[]; // Roles afetadas
  cmd: "SELECT" | "INSERT" | "UPDATE" | "DELETE" | "ALL";
  qual: string; // Qualificação (USING clause)
}
```

---

## 📊 Enums Comuns

```typescript
// Roles
enum AppRole {
  ADMIN = "admin",
  ADOPTER = "adopter",
  INSTITUTION = "institution",
}

// Pet Species
enum PetSpecies {
  DOG = "dog",
  CAT = "cat",
  BIRD = "bird",
  RABBIT = "rabbit",
  OTHER = "other",
}

// Pet Size
enum PetSize {
  SMALL = "small", // < 5kg
  MEDIUM = "medium", // 5-20kg
  LARGE = "large", // > 20kg
}

// Pet Status
enum PetStatus {
  AVAILABLE = "available",
  ADOPTED = "adopted",
  PENDING = "pending",
  INACTIVE = "inactive",
}

// Adoption Status
enum AdoptionStatus {
  PENDING = "pending",
  APPROVED = "approved",
  REJECTED = "rejected",
  COMPLETED = "completed",
  CANCELLED = "cancelled",
}

// Account Status
enum AccountStatus {
  ACTIVE = "active",
  INACTIVE = "inactive",
  SUSPENDED = "suspended",
}
```

---

## 💾 Database Types (Auto-generated)

Gerados automaticamente do schema Supabase:

```typescript
export type Database = {
  public: {
    Tables: {
      profiles: {
        Row: Profile;
        Insert: Omit<Profile, "id" | "created_at">;
        Update: Partial<Omit<Profile, "id" | "created_at">>;
      };
      pets: {
        Row: Pet;
        Insert: Omit<Pet, "id" | "created_at">;
        Update: Partial<Omit<Pet, "id" | "created_at">>;
      };
      // ... mais tabelas
    };
  };
};
```

---

## 🔗 Relacionamentos (Foreign Keys)

```
profiles
  ├─ user_id → auth.users.id
  └─ created_at, updated_at

user_roles
  ├─ user_id → profiles.user_id (PRIMARY KEY)
  └─ role (ENUM)

pets
  ├─ user_id → profiles.user_id (instituição)
  ├─ breed_id → breeds.id
  └─ created_at, updated_at

adoptions
  ├─ pet_id → pets.id
  ├─ adopter_id → profiles.user_id (adotante)
  ├─ institution_id → profiles.user_id (instituição)
  └─ created_at, updated_at

pet_photos
  ├─ pet_id → pets.id
  └─ created_at

breeds
  └─ species (ENUM)
```

---

## 📚 Validação com Zod

Exemplos de como validar esses tipos:

```typescript
import { z } from "zod";

const ProfileSchema = z.object({
  email: z.string().email(),
  full_name: z.string().min(2),
  phone: z.string().optional(),
  birth_date: z.string().datetime().optional(),
});

const PetSchema = z.object({
  name: z.string().min(1),
  species: z.enum(["dog", "cat", "bird", "rabbit", "other"]),
  size: z.enum(["small", "medium", "large"]),
  description: z.string().min(10),
});

// Usar em forms:
type ProfileFormData = z.infer<typeof ProfileSchema>;
```

---

**Última atualização:** 19 de outubro de 2025

**Veja também:**

- `06_PERMISSOES.md` - RLS policies
- `14_DATABASE.md` - Schema completo
- `24_GLOSSARIO.md` - Termos técnicos
