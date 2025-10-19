-- =====================================================
-- TABELA DE DENÚNCIAS/REPORTES
-- =====================================================
-- Execute este arquivo no Supabase SQL Editor
-- =====================================================

-- 1. Criar tabela de denúncias
CREATE TABLE IF NOT EXISTS public.reports (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  reporter_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  reported_user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  reported_institution_id UUID REFERENCES public.institutions(id) ON DELETE SET NULL,
  report_type VARCHAR(50) NOT NULL CHECK (
    report_type IN (
      'harassment',
      'inappropriate_content',
      'fraud',
      'animal_welfare',
      'other'
    )
  ),
  reason TEXT NOT NULL,
  description TEXT,
  status VARCHAR(20) DEFAULT 'open' CHECK (
    status IN ('open', 'under_review', 'resolved', 'dismissed')
  ),
  admin_notes TEXT,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW(),
  resolved_at TIMESTAMP,
  resolved_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  CONSTRAINT valid_target CHECK (
    (reported_user_id IS NOT NULL AND reported_institution_id IS NULL)
    OR (reported_user_id IS NULL AND reported_institution_id IS NOT NULL)
  )
);

-- 2. Criar índices para performance
CREATE INDEX IF NOT EXISTS idx_reports_status ON public.reports(status);
CREATE INDEX IF NOT EXISTS idx_reports_reporter_id ON public.reports(reporter_id);
CREATE INDEX IF NOT EXISTS idx_reports_created_at ON public.reports(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_reports_reported_user_id ON public.reports(reported_user_id);
CREATE INDEX IF NOT EXISTS idx_reports_reported_institution_id ON public.reports(reported_institution_id);

-- 3. Habilitar RLS
ALTER TABLE public.reports ENABLE ROW LEVEL SECURITY;

-- 4. Criar policies RLS

-- Policy: Usuários podem ver suas próprias denúncias
CREATE POLICY "reports_select_own"
  ON public.reports
  FOR SELECT
  USING (reporter_id = auth.uid());

-- Policy: Admin pode ver todas
CREATE POLICY "reports_select_admin"
  ON public.reports
  FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.profiles
      WHERE id = auth.uid() AND role = 'admin'
    )
  );

-- Policy: Admin pode atualizar
CREATE POLICY "reports_update_admin"
  ON public.reports
  FOR UPDATE
  USING (
    EXISTS (
      SELECT 1 FROM public.profiles
      WHERE id = auth.uid() AND role = 'admin'
    )
  );

-- Policy: Usuários autenticados podem criar
CREATE POLICY "reports_insert_user"
  ON public.reports
  FOR INSERT
  WITH CHECK (reporter_id = auth.uid());

-- 5. Trigger para atualizar updated_at automaticamente
CREATE OR REPLACE FUNCTION update_timestamp()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS update_reports_timestamp ON public.reports;

CREATE TRIGGER update_reports_timestamp
  BEFORE UPDATE ON public.reports
  FOR EACH ROW
  EXECUTE FUNCTION update_timestamp();

-- =====================================================
-- Verificação: Verificar se tudo foi criado
-- =====================================================
SELECT 
  'Tabela reports' as item,
  EXISTS (
    SELECT 1 FROM information_schema.tables 
    WHERE table_schema = 'public' AND table_name = 'reports'
  ) as existe;

SELECT 
  'RLS habilitada' as item,
  rowsecurity as habilitada
FROM pg_tables
WHERE schemaname = 'public' AND tablename = 'reports';

-- =====================================================
-- Dados de Teste (opcional)
-- =====================================================
-- Descomente para inserir dados de teste
-- 
-- INSERT INTO public.reports (
--   reporter_id, 
--   reported_user_id, 
--   report_type, 
--   reason,
--   description,
--   status
-- ) VALUES (
--   (SELECT id FROM auth.users LIMIT 1),
--   (SELECT id FROM auth.users LIMIT 1 OFFSET 1),
--   'harassment',
--   'Comportamento inadequado do usuário',
--   'O usuário enviou mensagens ofensivas',
--   'open'
-- );
