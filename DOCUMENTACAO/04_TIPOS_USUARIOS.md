# 👥 Tipos de Usuários & Roles

## 📋 Overview

O Adopt Spark tem **3 tipos principais de usuários**, cada um com permissões e funcionalidades específicas:

```
┌─────────────────────────────────────────────────────┐
│                    TIPOS DE USUÁRIOS                 │
├─────────────────────────────────────────────────────┤
│ 1. ADMIN          - Gerencia tudo                   │
│ 2. ADOPTER        - Adota pets                      │
│ 3. INSTITUTION    - Publica pets para adoção       │
└─────────────────────────────────────────────────────┘
```

---

## 1️⃣ ADMIN (Administrador)

### 🔑 Identificação

```typescript
role = "admin";
```

### 📊 Funcionalidades

#### Dashboard Admin

- ✅ Visualizar todos os usuários (Adotantes, Instituições, Admins)
- ✅ Visualizar todas as instituições
- ✅ Ver métricas (adoções, pets, aplicações)
- ✅ Aprovar/rejeitar instituições
- ✅ Moderar conteúdo (pets, adotantes)
- ✅ Suspender/deletar usuários ou instituições

#### Tabs no Admin Dashboard

1. **Usuários** - Lista de todos os usuários
2. **Adotantes** - Lista apenas de adotantes
3. **Instituições** - Lista apenas instituições
4. **Analytics** - Métricas e gráficos
5. **Moderação** - Revisão de dados

#### Permissões

```sql
-- Admin vê TUDO
SELECT * FROM any_table;

-- Admin pode fazer QUALQUER operação
INSERT/UPDATE/DELETE em qualquer tabela;

-- RLS Policy
has_role(auth.uid(), 'admin'::app_role) = true
```

### 🎯 Casos de Uso

- Monitorar plataforma
- Revisar instituições questionáveis
- Resol ver conflitos entre adotantes e instituições
- Gerar relatórios

### 🚨 Limitações

- Nenhuma, acesso total

---

## 2️⃣ ADOPTER (Adotante)

### 🔑 Identificação

```typescript
role = "adopter";
```

### 👤 Perfil

- **Nome completo** - Obrigatório
- **Email** - Verificado
- **Telefone** - Opcional
- **Endereço completo** - Obrigatório
  - CEP, rua, número, complemento, bairro, cidade, estado
- **Foto de perfil** - Opcional
- **Biografia** - Opcional

### 📊 Funcionalidades

#### Na Plataforma

- ✅ Procurar/filtrar pets para adoção
- ✅ Ver detalhes do pet
- ✅ Ver perfil da instituição
- ✅ Solicitar adoção de um pet
- ✅ Ver histórico de adoções (minhas adoções)
- ✅ Editar meu perfil
- ✅ Upload de foto de perfil

#### Dashboard Adotante

- Pets seguidos (favoritos)
- Minhas adoções (aplicações)
  - Status: Pendente, Aprovado, Rejeitado
- Perfil completado/incompleto
- Histórico de adoções

#### Permissões

```sql
-- Adotante vê
SELECT * FROM pets WHERE status != 'pending';
SELECT * FROM institutions;
SELECT own adoptions WHERE adopter_id = auth.uid();

-- Adotante só pode INSERT em adoptions
INSERT INTO adoptions (pet_id, adopter_id)

-- Adotante pode UPDATE seu próprio perfil
UPDATE profiles WHERE user_id = auth.uid();
```

### 🎯 Casos de Uso

- Procurar pet para adoção
- Aplicar para adotar um pet
- Acompanhar status da aplicação
- Completar/atualizar perfil

### 🚨 Limitações

- Não pode criar pets
- Não pode editar pets de outros
- Não pode deletar pets
- Não pode moderar nada

---

## 3️⃣ INSTITUTION (Instituição)

### 🔑 Identificação

```typescript
role = "institution";
```

### 🏢 Perfil

- **Nome da instituição** - Obrigatório
- **Email** - Verificado
- **Telefone** - Obrigatório
- **Endereço completo** - Obrigatório
- **CNPJ** - Obrigatório (validação)
- **Website** - Opcional
- **Logo** - Opcional
- **Descrição** - Opcional
- **Certificações** - Opcional

### 📊 Funcionalidades

#### Gestão de Pets

- ✅ Criar novo pet
- ✅ Editar pet
- ✅ Deletar pet
- ✅ Upload de fotos do pet
- ✅ Marcar como "adotado"
- ✅ Ver lista de meus pets

#### Gestão de Adoções

- ✅ Ver todas as aplicações dos meus pets
- ✅ Aprovar aplicação
- ✅ Rejeitar aplicação (com motivo)
- ✅ Marcar como "adoção concluída"

#### Dashboard Instituição

- Meus pets (total, disponíveis, adotados)
- Aplicações (pendentes, aprovadas)
- Perfil da instituição
- Métricas (pets publicados, adoções realizadas)

#### Permissões

```sql
-- Instituição vê
SELECT * FROM pets WHERE user_id = auth.uid();
SELECT * FROM adoptions WHERE institution_id = auth.uid();
SELECT * FROM profiles WHERE role = 'adopter';

-- Instituição pode criar/editar/deletar SEUS pets
INSERT/UPDATE/DELETE FROM pets WHERE user_id = auth.uid();

-- Instituição pode atualizar aplicações
UPDATE adoptions WHERE institution_id = auth.uid();

-- Instituição pode UPDATE seu próprio perfil
UPDATE profiles WHERE user_id = auth.uid();
```

### 🎯 Casos de Uso

- Publicar pets para adoção
- Gerenciar lista de pets
- Revisar e aprovar/rejeitar aplicações
- Completar perfil da instituição

### 🚨 Limitações

- Não pode ver pets de outras instituições
- Não pode editar pets de outros
- Não pode aprovar adoções de outros
- Não pode deletar usuários
- Não pode acessar admin panel

---

## 🔄 Fluxo de Atribuição de Role

### Cadastro Adotante

```
1. Usuário vai para /auth/adopter-signup
2. Preenche formulário
3. Clica "Cadastrar"
4. Função signUp() é chamada
5. supabase.auth.signUp() cria auth.users
6. supabase.from("profiles").upsert() cria profile
7. supabase.from("user_roles").insert() cria role 'adopter'
8. ✅ Usuário agora é um ADOPTER
```

### Cadastro Instituição

```
1. Usuário vai para /auth/institution-signup
2. Preenche formulário (com CNPJ)
3. Clica "Cadastrar"
4. Função signUp() é chamada
5. supabase.auth.signUp() cria auth.users
6. supabase.from("profiles").upsert() cria profile
7. supabase.from("user_roles").insert() cria role 'institution'
8. ✅ Usuário agora é uma INSTITUTION
9. Admin pode depois aprovar/rejeitar
```

### Criar Admin (Manual)

```sql
-- Passo 1: Auth user já existe
-- Passo 2: Criar profile
INSERT INTO profiles (user_id, full_name, email, ...)
VALUES ('uuid...', 'Nome', 'email@...', ...);

-- Passo 3: Criar role admin
INSERT INTO user_roles (user_id, role)
VALUES ('uuid...', 'admin'::app_role);

-- ✅ Admin criado!
```

---

## 🛡️ Comparação de Permissões

| Ação                 | Admin | Adopter | Institution |
| -------------------- | ----- | ------- | ----------- |
| Ver todos users      | ✅    | ❌      | ❌          |
| Criar pet            | ✅    | ❌      | ✅          |
| Editar qualquer pet  | ✅    | ❌      | Só seu      |
| Deletar qualquer pet | ✅    | ❌      | Só seu      |
| Aprovar adoção       | ✅    | ❌      | Só sua      |
| Ver métricas         | ✅    | ❌      | Só sua      |
| Moderar usuários     | ✅    | ❌      | ❌          |
| Suspendera usuários  | ✅    | ❌      | ❌          |
| Editar perfil        | ✅    | ✅      | ✅          |
| Solicitar adoção     | ❌    | ✅      | ❌          |

---

## 🔗 Como Verificar Role no Código

### Frontend (React)

```typescript
// Em um componente
import { useAuth } from "@/hooks/use-auth";

export function MyComponent() {
  const { user } = useAuth();

  // Verificar role
  const isAdmin = user?.raw_user_meta_data?.role === "admin";
  const isAdopter = user?.raw_user_meta_data?.role === "adopter";
  const isInstitution = user?.raw_user_meta_data?.role === "institution";

  return (
    <>
      {isAdmin && <AdminPanel />}
      {isAdopter && <AdopterDashboard />}
      {isInstitution && <InstitutionDashboard />}
    </>
  );
}
```

### Backend (SQL/RLS)

```sql
-- Verificar role no RLS policy
has_role(auth.uid(), 'admin'::app_role)
has_role(auth.uid(), 'adopter'::app_role)
has_role(auth.uid(), 'institution'::app_role)

-- Ou diretamente na query
SELECT * FROM user_roles WHERE user_id = auth.uid();
```

---

## 📊 Dados de Teste

### Admin Test

```
Email: admin@adopt-spark.test
Password: AdminTest123!
Role: admin
Status: ✅ Ativo
```

### Adopter Test

```
Email: adopter@adopt-spark.test
Password: AdopterTest123!
Role: adopter
Status: ✅ Ativo
```

### Institution Test

```
Email: institution@adopt-spark.test
Password: InstitutionTest123!
Role: institution
CNPJ: 12.345.678/0001-90
Status: ✅ Ativo
```

---

**Última atualização:** 19 de outubro de 2025
