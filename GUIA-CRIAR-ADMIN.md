# 🔐 Guia: Como Criar e Usar Usuário Admin

## ✅ Status Atual

- ✅ **AdminDashboard existe** (`src/pages/dashboard/AdminDashboard.tsx`)
- ✅ **Sistema suporta role 'admin'** (migrations já aplicadas)
- ✅ **Permissões configuradas** (pode gerenciar raças, instituições, adotantes)
- ❌ **Usuário admin NÃO existe ainda** (precisa criar)

## 🚀 Como Criar Usuário Admin

### **Passo 1: Criar Usuário no Supabase**

1. Abra **Supabase Dashboard** → **Authentication** → **Users**
2. Clique em **"Add User"** (ou "Invite User")
3. Preencha:
   - **Email**: `admin@adoptspark.com` (ou seu email preferido)
   - **Password**: Escolha uma senha forte (ex: `Admin@2025!`)
   - **Auto Confirm User**: ✅ Marque para ativar imediatamente
4. Clique em **"Create User"**
5. **Copie o UUID** do usuário criado (aparece na lista de usuários)

### **Passo 2: Executar Script SQL**

1. Abra **Supabase Dashboard** → **SQL Editor**
2. Abra o arquivo `CRIAR-USUARIO-ADMIN.sql` que criei
3. **Substitua** `'SEU-UUID-AQUI'` pelo UUID copiado (aparece em 4 lugares no script)
4. **Execute** o script
5. Verifique a saída - deve mostrar:
   ```
   ✅ Perfil
   ✅ Role
   ✅ Auth Metadata
   ```

### **Passo 3: Fazer Login**

1. Acesse sua aplicação: `http://localhost:5173/auth/login`
2. Faça login com:
   - **Email**: `admin@adoptspark.com`
   - **Senha**: (a senha que você definiu)
3. Você será redirecionado para **`/dashboard`** (AdminDashboard)

## 🎯 O Que o Admin Pode Fazer

### **Dashboard Admin** (`/dashboard`)

O AdminDashboard tem 3 abas principais:

#### 📊 **Aba "Visão Geral"**

- Estatísticas gerais do sistema
- Gráficos de adoções, aplicações, pets
- Métricas de crescimento

#### 🐾 **Aba "Raças"**

- **Ver todas as raças** cadastradas
- **Criar nova raça**:
  - **Com IA**: Digite apenas nome + espécie → IA completa 25 campos
  - **Manual**: Preencher todos os campos manualmente
- **Editar raça**: Modificar qualquer campo
- **Deletar raça**: Remover raça do sistema
- **Filtrar**: Por espécie (cão/gato), buscar por nome
- **Ativar/Desativar**: Toggle para disponibilizar raça

#### 👥 **Aba "Usuários"**

- Ver todos adotantes
- Ver todas instituições
- Suspender/reativar contas
- Enviar mensagens
- Ver estatísticas por usuário

## 🧪 Testando Criação de Raça com IA

Depois de criar o admin e fazer login:

1. **Dashboard** → **Aba "Raças"**
2. Clique em **"Nova Raça"**
3. Modal aparece com **2 modos**:

   **🤖 Modo Criar (com IA)**:

   - Preencha apenas:
     - Nome: `Husky Siberiano`
     - Espécie: `dog`
   - Clique **"Gerar com IA"**
   - Aguarde 2-3 segundos
   - ✨ IA preenche automaticamente:
     - Porte, energia, temperamento
     - Grooming, queda de pelo, latidos
     - Expectativa de vida, peso
     - Dicas de cuidado, curiosidades
     - **25 campos no total**
   - Clique **"Salvar"**

   **✏️ Modo Editar (manual)**:

   - Todos os 25 campos aparecem
   - Edite manualmente se necessário

## 📋 Checklist de Testes

Depois de criar o admin, teste:

- [ ] Login como admin funciona
- [ ] Redireciona para AdminDashboard
- [ ] Aba "Raças" aparece
- [ ] Consegue criar raça com IA (Husky)
- [ ] IA retorna os 25 campos preenchidos
- [ ] Raça salva com sucesso
- [ ] Consegue editar raça criada
- [ ] Consegue deletar raça
- [ ] Filtro por espécie funciona

## 🔑 Credenciais Padrão (Sugeridas)

```
Email: admin@adoptspark.com
Senha: Admin@2025!
```

⚠️ **IMPORTANTE**: Troque a senha após o primeiro login em produção!

## 🐛 Troubleshooting

### Problema: "Usuário não tem permissão"

**Solução**: Verifique se a role foi definida corretamente:

```sql
SELECT * FROM user_roles WHERE user_id = 'SEU-UUID';
-- Deve retornar role = 'admin'
```

### Problema: "AdminDashboard não aparece"

**Solução**: Verifique se o roteamento está correto em `App.tsx`:

```tsx
// Deve haver rota para /dashboard que renderiza AdminDashboard
```

### Problema: "Erro ao criar raça com IA"

**Solução**: Verifique se a edge function está deployada:

```bash
supabase functions list
# Deve aparecer: complete-breed-info
```

## 📝 Próximos Passos

Após criar o admin:

1. ✅ Aplicar migration de campos expandidos (`20251011_expand_adopter_fields.sql`)
2. ✅ Testar criação de raças com IA
3. ✅ Cadastrar raças principais (Labrador, Golden, SRD, etc)
4. ✅ Testar onboarding de adotante com novos campos
5. ✅ Testar match com IA usando raças e novos campos

---

**Arquivo de referência**: `CRIAR-USUARIO-ADMIN.sql`
**Dashboard**: `src/pages/dashboard/AdminDashboard.tsx`
