-- =========================================
-- MIGRATION: Adicionar Status de Perguntas Adicionais
-- Data: 10/10/2025
-- =========================================

-- Passo 1: Adicionar as colunas na tabela applications
ALTER TABLE public.applications 
  ADD COLUMN IF NOT EXISTS additional_questions_requested BOOLEAN DEFAULT false,
  ADD COLUMN IF NOT EXISTS additional_questions_answered BOOLEAN DEFAULT false,
  ADD COLUMN IF NOT EXISTS additional_questions_requested_at TIMESTAMP WITH TIME ZONE;

-- Passo 2: Criar índice para melhor performance
CREATE INDEX IF NOT EXISTS idx_applications_additional_questions 
  ON public.applications(additional_questions_requested, additional_questions_answered);

-- Passo 3: Adicionar comentários nas colunas (documentação)
COMMENT ON COLUMN public.applications.additional_questions_requested 
  IS 'Indica se a instituição solicitou informações adicionais';

COMMENT ON COLUMN public.applications.additional_questions_answered 
  IS 'Indica se o adotante já respondeu as perguntas adicionais';

COMMENT ON COLUMN public.applications.additional_questions_requested_at 
  IS 'Data/hora em que as perguntas foram solicitadas';

-- =========================================
-- VERIFICAÇÃO (Execute depois da migration)
-- =========================================

-- Verificar se as colunas foram criadas
SELECT 
  column_name, 
  data_type, 
  is_nullable,
  column_default
FROM information_schema.columns 
WHERE table_name = 'applications' 
  AND column_name IN (
    'additional_questions_requested',
    'additional_questions_answered',
    'additional_questions_requested_at'
  )
ORDER BY ordinal_position;

-- Resultado esperado: 3 linhas
-- additional_questions_requested  | boolean                  | YES | false
-- additional_questions_answered   | boolean                  | YES | false
-- additional_questions_requested_at | timestamp with time zone | YES | NULL
