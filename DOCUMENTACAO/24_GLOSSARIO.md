# 📚 Glossário - Termos e Abreviações

## A

### Adopter / Adotante

Usuário que deseja adotar um pet. Role: `adopter`

### Adoption / Adoção

Processo de transferência de um pet para um novo tutor. Status: `pending` → `approved` → `completed`

### API

Application Programming Interface - Interface que o backend expõe para comunicação

### Auth / Autenticação

Processo de verificar identidade do usuário. No projeto usa Supabase Auth

### Avatar

Foto de perfil do usuário

---

## B

### Backend

Código do servidor (Supabase Functions, Database)

### Breed

Raça do animal (ex: Poodle, Siamês)

### Bucket (Storage)

Pasta no Supabase Storage onde ficam as fotos

---

## C

### CORS

Cross-Origin Resource Sharing - Política de segurança que permite/bloqueia requisições entre domínios

### Component

Peça reutilizável da UI (React Component)

---

## D

### Dashboard

Painel principal de administração

### Database / Database

Banco de dados PostgreSQL no Supabase

### Debug / Depuração

Processo de encontrar e corrigir erros

---

## E

### Edge Function

Função que roda no servidor Supabase (Deno runtime)

### Enum

Tipo de dado com valores pré-definidos (ex: `app_role` = admin | adopter | institution)

### ESLint

Ferramenta que verifica qualidade e estilo do código

---

## F

### Foreign Key

Relação entre tabelas (ex: pets.user_id referencia profiles.user_id)

### Frontend

Código do cliente/navegador (React)

### Function

Bloco reutilizável de código (em TypeScript)

---

## G

### Git

Sistema de controle de versão

### GitHub

Plataforma que hospeda repositórios Git

---

## H

### Hook

Função especial do React que permite usar state e outras features

### Host

Servidor onde a aplicação roda

---

## I

### Institution / Instituição

Organização que cuida de pets. Role: `institution`

### Interface

Definição de estrutura de dados (TypeScript)

---

## J

### JSON

Formato de dados em pares chave-valor (JavaScript Object Notation)

### JWT

Token de autenticação (JSON Web Token)

---

## K

### Key

Chave de autenticação ou chave primária de tabela

---

## L

### Localhost

Máquina local durante desenvolvimento (127.0.0.1)

### Log / Logging

Registro de eventos do programa (console.log)

---

## M

### Middleware

Função que processa requisições entre client e server

### Migration

Mudança no banco de dados (adicionar coluna, criar tabela, etc)

### Mock

Dados fictícios para teste

---

## N

### Node.js

Runtime JavaScript para servidor

### npm

Node Package Manager - Gerenciador de dependências

---

## O

### Orphaned

Dados órfãos (ex: role sem profile correspondente)

---

## P

### Pet

Animal de estimação no sistema

### Policy

Regra de acesso no RLS

### PostgreSQL

Sistema de banco de dados open-source usado pelo Supabase

### Profile

Perfil/dados do usuário (nome, email, etc)

---

## Q

### Query

Comando SQL que busca dados do banco

---

## R

### React

Biblioteca JavaScript para construir UIs

### RLS (Row Level Security)

Sistema de permissões no PostgreSQL que controla quem vê qual dado

### Role

Função/permissão do usuário (admin, adopter, institution)

### Router

Sistema que mapeia URLs para componentes/páginas

---

## S

### Schema

Estrutura de tabelas e dados no banco de dados

### Service Role

Chave com permissões totais no Supabase (usar apenas no backend)

### SQL

Linguagem para consultar banco de dados

### State

Dados que podem mudar em um componente React

### Status

Estado atual de um recurso (active, pending, completed, etc)

### Supabase

Plataforma backend (PostgreSQL + Auth + Storage + Functions)

---

## T

### Table

Estrutura de dados com linhas e colunas no banco

### TypeScript

Extensão do JavaScript com tipagem de dados

---

## U

### UUID

Identificador único universal (ex: `f47ac10b-58cc-4372-a567-0e02b2c3d479`)

### UI

User Interface - Interface de usuário

---

## V

### Variable

Espaço na memória que armazena um valor

### Vue

Outro framework JS (não usado no projeto)

---

## W

### Webhook

URL que recebe notificações de eventos

---

## X

### XML

Formato de dados estruturado (não usado muito no projeto)

---

## Y

### YAML

Formato de configuração (não usado muito)

---

## Z

### Zod

Biblioteca para validação de dados TypeScript

---

## 🔗 Relações e Abreviações

### User Types (Tipos de Usuário)

- **Admin** → Gerencia tudo, acesso total
- **Adopter** → Busca e adota pets
- **Institution** → Publica pets para adoção

### Adoption Status

- `pending` → Pedido aguardando análise
- `approved` → Pedido aprovado pela instituição
- `rejected` → Pedido recusado
- `completed` → Adoção finalizada

### Pet Status

- `available` → Disponível para adoção
- `pending` → Em análise
- `adopted` → Já foi adotado
- `inactive` → Desativado

### Common Abbreviations

| Abreviação | Significado                                    |
| ---------- | ---------------------------------------------- |
| CRUD       | Create, Read, Update, Delete                   |
| DB         | Database                                       |
| UI/UX      | User Interface / User Experience               |
| HTTP       | HyperText Transfer Protocol                    |
| REST       | Representational State Transfer                |
| API        | Application Programming Interface              |
| JS         | JavaScript                                     |
| TS         | TypeScript                                     |
| CSS        | Cascading Style Sheets                         |
| HTML       | HyperText Markup Language                      |
| JSON       | JavaScript Object Notation                     |
| SQL        | Structured Query Language                      |
| ORM        | Object-Relational Mapping                      |
| PK         | Primary Key                                    |
| FK         | Foreign Key                                    |
| UUID       | Universally Unique Identifier                  |
| ENV        | Environment (variáveis de ambiente)            |
| DEV        | Development / Desenvolvimento                  |
| PROD       | Production / Produção                          |
| QA         | Quality Assurance                              |
| CI/CD      | Continuous Integration / Continuous Deployment |

---

## 📐 Estrutura de Dados Comum

### User Object

```typescript
{
  id: UUID,                    // ID único
  email: string,              // Email
  full_name: string,          // Nome completo
  role: 'admin' | 'adopter' | 'institution',  // Tipo de usuário
  avatar_url?: string,        // Foto de perfil
  phone?: string,             // Telefone
  created_at: timestamp,      // Data de criação
  updated_at: timestamp       // Última atualização
}
```

### Pet Object

```typescript
{
  id: UUID,
  name: string,               // Nome do pet
  species: string,            // Espécie (cachorro, gato, etc)
  breed_id?: UUID,            // ID da raça
  user_id: UUID,              // ID da instituição
  size: 'small' | 'medium' | 'large',  // Tamanho
  status: 'available' | 'adopted' | 'pending' | 'inactive',
  age?: number,               // Idade em anos
  description?: string,       // Descrição/biografia
  created_at: timestamp,
  updated_at: timestamp
}
```

### Adoption Object

```typescript
{
  id: UUID,
  pet_id: UUID,               // ID do pet
  adopter_id: UUID,           // ID do adotante
  institution_id: UUID,       // ID da instituição
  status: 'pending' | 'approved' | 'rejected' | 'completed',
  application_date: timestamp,  // Data da aplicação
  decision_date?: timestamp,     // Data da decisão
  notes?: string,                // Observações
}
```

---

## 🔐 Termos de Segurança

- **Hash** - Converter dados em código irrecuperável (para senhas)
- **Salt** - Valor aleatório adicionado antes de fazer hash
- **Token** - Credencial de acesso (JWT)
- **Session** - Sessão autenticada do usuário
- **CORS** - Policy que controla requisições cross-origin
- **HTTPS** - HTTP com criptografia (seguro)
- **SSL/TLS** - Protocolo de criptografia

---

**Última atualização:** 19 de outubro de 2025
