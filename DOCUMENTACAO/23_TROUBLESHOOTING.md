# 🔧 Troubleshooting - Resolvendo Problemas Comuns

## 🚨 Problemas Gerais

### Problema: "Página branca" / Nada carrega

**Possíveis Causas:**

1. Erro de build
2. Variáveis de ambiente não configuradas
3. CORS bloqueado

**Solução:**

```bash
# 1. Verificar console do navegador (F12)
# Procurar por erros em vermelho

# 2. Limpar cache e recarregar
# Ctrl+Shift+Delete (ou Cmd+Shift+Delete no Mac)

# 3. Verificar variáveis de ambiente
cat .env
# Deve ter:
# VITE_SUPABASE_URL=
# VITE_SUPABASE_ANON_KEY=

# 4. Reconstruir
npm run build
npm run dev
```

---

### Problema: "Cannot find module"

**Possível Causa:** Dependências não instaladas ou paths incorretos

**Solução:**

```bash
# 1. Reinstalar dependências
rm -rf node_modules
npm install

# 2. Verificar se o arquivo existe
ls src/components/SeuComponente.tsx
# Se não existir, criar ou corrigir o import path

# 3. Verificar alias paths em vite.config.ts
# @ deve apontar para src/
```

---

### Problema: Erro ao fazer build

**Solução:**

```bash
# 1. Ver erro completo
npm run build

# 2. Testar TypeScript
npm run type-check

# 3. Testar ESLint
npm run lint

# 4. Se for module issue, limpar e reinstalar
rm -rf node_modules package-lock.json
npm install
npm run build
```

---

## 🔐 Problemas de Autenticação

### Problema: Login falha sem erro

**Possível Causa:** Supabase configuration está wrong

**Verificar:**

```typescript
// src/integrations/supabase/client.ts
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

console.log("URL:", supabaseUrl);
console.log("Key exists:", !!supabaseKey);

if (!supabaseUrl || !supabaseKey) {
  throw new Error("Supabase env vars missing!");
}
```

**Solução:**

1. Verificar `.env` tem as variáveis corretas
2. Copiar exatamente de Supabase Dashboard → Settings → API
3. Restartar dev server: `npm run dev`

---

### Problema: "User not found" mesmo após login

**Possível Causa:** Profile não foi criado ou RLS está bloqueando

**Verificar:**

```sql
-- No Supabase SQL Editor
SELECT * FROM profiles WHERE email = 'user@example.com';

-- Se não existir, criar:
INSERT INTO profiles (user_id, email, full_name)
SELECT id, email, email
FROM auth.users
WHERE email = 'user@example.com';
```

---

### Problema: "Permission denied" ao fazer query

**Possível Causa:** RLS policy bloqueando acesso

**Solução:**

```sql
-- Ver policies da tabela
SELECT policyname FROM pg_policies WHERE tablename = 'sua_tabela';

-- Testar como um user específico
SET ROLE 'uuid_do_usuario';
SELECT * FROM sua_tabela;
RESET ROLE;

-- Se não conseguir acessar, conferir RLS policy
-- Pode estar muito restritiva
```

---

## 📊 Problemas no Admin Dashboard

### Problema: "Gestão de Adotantes" vazio

**Esta foi a issue que resolvemos! Veja como detectar:**

**Verificação:**

```sql
-- 1. Ver quantos adopters existem
SELECT COUNT(*) FROM profiles p
JOIN user_roles ur ON p.user_id = ur.user_id
WHERE ur.role = 'adopter'::app_role;
-- Deve ser > 0

-- 2. Ver RLS na tabela profiles
SELECT rowsecurity FROM pg_tables WHERE tablename = 'profiles';
-- true = RLS habilitado (pode estar bloqueando)

-- 3. Ver policies
SELECT policyname FROM pg_policies WHERE tablename = 'profiles';
-- Deve ter policy que permite admin acessar
```

**Root Cause (O problema que tivemos):**

- RLS em `profiles` estava muito restritiva
- Admin só conseguia ver seu próprio perfil
- Solução: Desabilitar RLS ou criar policy específica para admin

**Solução Permanente:**

```sql
-- Re-habilitar RLS com policy para admin
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

-- Criar policy que permite admin ver tudo
CREATE POLICY "admin_all_profiles" ON profiles
FOR SELECT USING (has_role(auth.uid(), 'admin'::app_role));
```

---

### Problema: Usuários não aparecem na lista

**Verificar na ordem:**

```typescript
// 1. Abrir DevTools (F12)
// 2. Console tab
// 3. Procurar por logs:
// [useAdminUsers] retornou X usuários
// [AdminDashboard] liveUsers: X | adopters: Y

// Se liveUsers for 0:
// → Problema na query ou Edge Function
// → Verificar logs da Edge Function
```

**Debug SQL:**

```sql
-- 1. Ver total de profiles
SELECT COUNT(*) FROM profiles;

-- 2. Ver total de roles
SELECT COUNT(*) FROM user_roles;

-- 3. Ver adopters especificamente
SELECT COUNT(*) FROM profiles p
JOIN user_roles ur ON p.user_id = ur.user_id
WHERE ur.role = 'adopter'::app_role;

-- 4. Ver orphaned roles (roles sem profile)
SELECT ur.user_id FROM user_roles ur
LEFT JOIN profiles p ON ur.user_id = p.user_id
WHERE p.id IS NULL;
-- Se retornar algo, essas roles estão órfãs
```

---

## 🐾 Problemas com Pets

### Problema: Não consegue criar novo pet

**Verificar passo a passo:**

```typescript
// 1. Verificar se está autenticado
const { user } = useAuth();
if (!user) {
  console.log("Não autenticado!");
  return;
}

// 2. Verificar se é instituição
const role = user?.raw_user_meta_data?.role;
if (role !== "institution") {
  console.log("Não é instituição, role:", role);
  return;
}

// 3. Verificar dados do form
console.log("Dados:", petData);
// Verificar se todos os campos obrigatórios estão preenchidos

// 4. Tentar inserir e ver erro
const { data, error } = await supabase.from("pets").insert([petData]).select();

if (error) {
  console.error("Erro ao criar pet:", error.message);
}
```

**Erros comuns:**

- `violates foreign key constraint` → user_id inválido
- `new row violates row-level security policy` → RLS bloqueando
- `duplicate key value` → Pet com mesmo ID já existe

---

### Problema: Fotos do pet não carregam

**Possível Causa:** Storage RLS ou bucket não existe

**Verificar:**

```typescript
// 1. Ver URL da imagem
console.log("Image URL:", pet.photos?.[0]);

// 2. Testar download direto
fetch(imageUrl)
  .then((r) => console.log("Status:", r.status))
  .catch((e) => console.error("Erro fetch:", e));

// 3. Verificar se bucket existe
// Supabase Dashboard → Storage → Buckets
// Deve existir bucket "pet-photos"
```

**Solução SQL:**

```sql
-- Verificar RLS em storage.objects
SELECT rowsecurity FROM pg_tables WHERE tablename = 'objects';

-- Ver storage policies
SELECT policyname FROM pg_policies WHERE tablename = 'objects';
```

---

## 🏥 Problemas com Adoções

### Problema: Adoção não aparece na dashboard

**Verificar:**

```sql
-- 1. Ver adoções para um pet específico
SELECT * FROM adoptions
WHERE pet_id = 'uuid-do-pet'
ORDER BY application_date DESC;

-- 2. Ver adoções para um adotante
SELECT * FROM adoptions
WHERE adopter_id = 'uuid-do-adotante'
ORDER BY application_date DESC;

-- 3. Ver todas adoções pendentes
SELECT a.*, p.name as pet_name, pr.full_name as adopter_name
FROM adoptions a
JOIN pets p ON a.pet_id = p.id
JOIN profiles pr ON a.adopter_id = pr.user_id
WHERE a.status = 'pending'::app_adoption_status;
```

---

## 🏢 Problemas com Instituições

### Problema: Instituição não consegue criar conta

**Verificar:**

```sql
-- 1. Ver se profile da instituição foi criado
SELECT * FROM profiles WHERE email = 'institution@example.com';

-- 2. Ver role
SELECT ur.role FROM user_roles ur
JOIN profiles p ON ur.user_id = p.user_id
WHERE p.email = 'institution@example.com';
-- Deve ser 'institution'

-- 3. Se não existir, criar:
INSERT INTO user_roles (user_id, role)
SELECT id, 'institution'::app_role
FROM auth.users
WHERE email = 'institution@example.com';
```

---

## 📱 Problemas de Frontend/UI

### Problema: Componente não renderiza

**Adicionar debug:**

```typescript
export function MeuComponente() {
  console.log("Renderizando MeuComponente");

  return (
    <div>
      <p>Conteúdo</p>
    </div>
  );
}

// Se não aparecer "Renderizando..." no console,
// o componente não está sendo renderizado
```

---

### Problema: Tailwind CSS não funciona

**Solução:**

```bash
# 1. Verificar se classe está em tailwind.config.js
grep "content" tailwind.config.ts

# 2. Rebuild Tailwind
npm run dev

# 3. Limpar cache
rm -rf .next
npm run dev

# 4. Se classe não for reconhecida, usar @apply
# Em CSS:
@apply flex items-center justify-between;
```

---

### Problema: Modal/Dialog não fecha

**Verificar:**

```typescript
const [open, setOpen] = useState(false);

// Garantir que onOpenChange fecha
<Dialog open={open} onOpenChange={setOpen}>
  <DialogContent>
    <button onClick={() => setOpen(false)}>Fechar</button>
  </DialogContent>
</Dialog>;

// Se não fechar ao clicar fora, verificar se
// há onClick bloqueando propagação de eventos
```

---

## ⚡ Performance

### Problema: App carrega lento

**Profile no navegador:**

```typescript
// DevTools → Performance → Record
// Gravar ao carregar página, parar após carregar
// Ver qual função demora mais

// Ou usar console.time
console.time("fetch-usuarios");
const users = await fetchUsers();
console.timeEnd("fetch-usuarios");
// Output: fetch-usuarios: 1234ms
```

**Otimizações:**

1. Usar `useMemo` para dados que não mudam
2. Lazy load componentes com `React.lazy`
3. Usar virtualization para listas grandes

---

### Problema: Edge Function demora muito

**Verificar logs:**

```bash
# Supabase Dashboard → Functions → admin-get-users → Logs
# Ver quanto tempo demora cada query

# Ou adicionar console.log
console.log('Iniciando query profiles:', new Date());
const profiles = await sb.from('profiles').select('*');
console.log('Query profiles terminou:', new Date());
```

---

## 🔍 Verificações Gerais de Saúde

### Checklist diário:

```bash
# 1. Build sem erros?
npm run build

# 2. Lint sem problemas?
npm run lint

# 3. Types corretos?
npm run type-check

# 4. Todos os tests passando?
npm run test

# 5. Dev server roda?
npm run dev

# 6. Consegue fazer login?
# Testar em http://localhost:5173

# 7. Dados aparecem na dashboard?
# Abrir Supabase Dashboard → verificar databases
```

---

## 📋 Logs Importantes

### Onde procurar logs:

1. **Browser Console** (F12)

   - Erros do React
   - Console.log do seu código
   - Erros de fetch

2. **Terminal** (onde rodou `npm run dev`)

   - Logs da build
   - HMR updates
   - Erros de compilação

3. **Supabase Dashboard**

   - Edge Functions → Logs
   - Realtime → Logs
   - Database → Logs

4. **SQL Editor**
   - Query que foi executada
   - Tempo de execução
   - Plano de execução

---

## 🆘 Quando Nada Funciona

**Passo a passo "nuclear":**

```bash
# 1. Limpar tudo
rm -rf node_modules package-lock.json
rm -rf .next
rm -rf dist
rm -rf .env.local

# 2. Reinstalar
npm install

# 3. Reconstruir
npm run build

# 4. Dev server
npm run dev

# 5. Se ainda não funcionar, tentar:
# - Reiniciar VS Code
# - Reiniciar terminal
# - Reiniciar computador (último recurso!)
```

---

## 📞 Escalação

**Se nada resolver:**

1. Verificar erro exato no console
2. Anotar tempo e ações antes do erro
3. Reproduzir em outro browser/aba
4. Verificar Supabase status (supabase.com/status)
5. Criar issue no GitHub com screenshot do erro

---

**Última atualização:** 19 de outubro de 2025
