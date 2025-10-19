# 🔧 Guia: Executar SQL no Supabase

## ⚙️ Pré-requisitos

- Acesso ao dashboard do Supabase: https://app.supabase.com
- Projeto "adopt-spark" criado e configurado
- Permissões de admin no projeto

---

## 📝 Passo a Passo

### **Passo 1: Acessar o SQL Editor**

1. Faça login em https://app.supabase.com
2. Selecione o projeto **adopt-spark**
3. No menu esquerdo, clique em **SQL Editor**
4. Você será redirecionado para o console SQL

![Supabase SQL Editor](https://example.com/sql-editor.png)

---

### **Passo 2: Criar Nova Query**

1. Clique em **"New Query"** (botão verde no canto superior direito)
2. Uma abeta em branco será aberta

---

### **Passo 3: Copiar SQL**

Copie todo o conteúdo abaixo:

```sql
-- ==========================================
-- MIGRATION: Criar Tabela de Denúncias
-- ==========================================

-- Criar tabela reports
CREATE TABLE IF NOT EXISTS public.reports (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  reporter_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  reported_user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE,
  reported_institution_id uuid REFERENCES public.institutions(id) ON DELETE CASCADE,
  report_type text NOT NULL,
  reason text NOT NULL,
  description text,
  status text NOT NULL DEFAULT 'open' CHECK (status IN ('open', 'under_review', 'resolved', 'dismissed')),
  admin_notes text,
  created_at timestamp with time zone DEFAULT now(),
  updated_at timestamp with time zone DEFAULT now(),
  resolved_at timestamp with time zone,
  resolved_by uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  -- Constraint: apenas user OU institution pode ser reportado
  CONSTRAINT either_user_or_institution
    CHECK (
      (reported_user_id IS NOT NULL AND reported_institution_id IS NULL) OR
      (reported_user_id IS NULL AND reported_institution_id IS NOT NULL)
    )
);

-- Criar índices para performance
CREATE INDEX IF NOT EXISTS idx_reports_status ON public.reports(status);
CREATE INDEX IF NOT EXISTS idx_reports_reporter_id ON public.reports(reporter_id);
CREATE INDEX IF NOT EXISTS idx_reports_created_at ON public.reports(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_reports_resolved_by ON public.reports(resolved_by);

-- Ativar RLS
ALTER TABLE public.reports ENABLE ROW LEVEL SECURITY;

-- RLS Policies

-- 1. Usuários veem apenas suas próprias denúncias
DROP POLICY IF EXISTS "Users see own reports" ON public.reports;
CREATE POLICY "Users see own reports"
  ON public.reports
  FOR SELECT
  USING (auth.uid() = reporter_id);

-- 2. Admins veem todas as denúncias
DROP POLICY IF EXISTS "Admins see all reports" ON public.reports;
CREATE POLICY "Admins see all reports"
  ON public.reports
  FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.profiles
      WHERE profiles.id = auth.uid() AND profiles.role = 'admin'
    )
  );

-- 3. Admins podem atualizar denúncias
DROP POLICY IF EXISTS "Admins can update reports" ON public.reports;
CREATE POLICY "Admins can update reports"
  ON public.reports
  FOR UPDATE
  USING (
    EXISTS (
      SELECT 1 FROM public.profiles
      WHERE profiles.id = auth.uid() AND profiles.role = 'admin'
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.profiles
      WHERE profiles.id = auth.uid() AND profiles.role = 'admin'
    )
  );

-- 4. Usuários podem inserir denúncias
DROP POLICY IF EXISTS "Users can insert reports" ON public.reports;
CREATE POLICY "Users can insert reports"
  ON public.reports
  FOR INSERT
  WITH CHECK (auth.uid() = reporter_id);

-- Criar função para atualizar updated_at
CREATE OR REPLACE FUNCTION public.update_reports_timestamp()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Criar trigger para atualizar timestamp
DROP TRIGGER IF EXISTS reports_update_timestamp ON public.reports;
CREATE TRIGGER reports_update_timestamp
  BEFORE UPDATE ON public.reports
  FOR EACH ROW
  EXECUTE FUNCTION public.update_reports_timestamp();

-- Adicionar campos de suspensão às tabelas existentes (se não existirem)
ALTER TABLE public.profiles
ADD COLUMN IF NOT EXISTS is_suspended boolean DEFAULT false;

ALTER TABLE public.profiles
ADD COLUMN IF NOT EXISTS suspend_reason text;

ALTER TABLE public.institutions
ADD COLUMN IF NOT EXISTS is_suspended boolean DEFAULT false;

ALTER TABLE public.institutions
ADD COLUMN IF NOT EXISTS suspend_reason text;

-- Sucesso!
COMMIT;
```

---

### **Passo 4: Colar SQL no Console**

1. Clique dentro da área em branco do SQL Editor
2. Cole o SQL (Ctrl+V ou Cmd+V)
3. Você verá todo o código SQL na tela

---

### **Passo 5: Executar**

1. Clique em **"Run"** (botão azul com play ▶️ no canto superior direito)
2. Ou pressione **Ctrl+Enter** (Windows/Linux) ou **Cmd+Enter** (Mac)

---

### **Passo 6: Verificar Resultado**

✅ **Se bem-sucedido:**

- Você verá mensagens de sucesso para cada statement
- A tabela `reports` será criada
- Os índices serão criados
- As RLS policies serão ativadas

❌ **Se houver erro:**

- Verifique a mensagem de erro na parte inferior
- Comum: Referenciar tabelas que não existem
- Solução: Certifique-se que `public.institutions` existe

---

### **Passo 7: Confirmar Criação**

1. No menu esquerdo, clique em **Tables**
2. Você deve ver a tabela `reports` na lista
3. Clique em `reports` para expandir e ver as colunas

---

## ✅ Checklist Pós-Execução

- [ ] Tabela `reports` foi criada
- [ ] Índices foram criados
- [ ] RLS foi habilitado
- [ ] Policies foram criadas
- [ ] Campos de suspensão adicionados a `profiles` e `institutions`
- [ ] Nenhuma mensagem de erro

---

## 🔄 Regenerar Tipos TypeScript

Após executar a SQL, você precisa regenerar os tipos TypeScript:

### Opção 1: Via CLI (Recomendado)

```bash
# Na pasta do projeto
supabase gen types typescript --project-id zcuuogfjcttxwkwerhwb > src/integrations/supabase/types.ts
```

### Opção 2: Via Dashboard

1. Abra https://app.supabase.com/project/zcuuogfjcttxwkwerhwb/api/types/typescript
2. Copie o código gerado
3. Substitua o arquivo `src/integrations/supabase/types.ts`

---

## 🧪 Testar a Tabela

Após criar, teste com esta query:

```sql
-- Ver estrutura da tabela
SELECT * FROM information_schema.columns
WHERE table_name = 'reports';

-- Inserir denúncia de teste
INSERT INTO public.reports (reporter_id, reported_user_id, report_type, reason)
VALUES (
  auth.uid(),
  '00000000-0000-0000-0000-000000000000'::uuid,
  'test',
  'Test report'
)
RETURNING *;

-- Consultar denúncias
SELECT * FROM public.reports;
```

---

## ❌ Se Houver Erro

### Erro: "relation \"public.institutions\" does not exist"

**Solução:** A tabela `institutions` ainda não foi criada. Crie-a primeiro:

```sql
CREATE TABLE IF NOT EXISTS public.institutions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  email text UNIQUE,
  phone text,
  is_active boolean DEFAULT true,
  created_at timestamp with time zone DEFAULT now(),
  updated_at timestamp with time zone DEFAULT now()
);
```

### Erro: "must be owner of table reports"

**Solução:** Você não tem permissões suficientes. Peça acesso de admin ao projeto.

### Erro: "function update_reports_timestamp() does not exist"

**Solução:** Execute a criação da função novamente.

---

## 🚀 Próximo Passo

Após executar a SQL com sucesso:

1. Abra o projeto React
2. Execute: `npm run dev`
3. Navegue para Admin Panel → Moderação
4. Você deverá ver a interface de moderação carregando

---

**Status: Pronto para executar! ✅**

Se tiver dúvidas, consulte a documentação do Supabase: https://supabase.com/docs
