-- ============================================================
-- CORRIGIR RLS: Permitir Adotantes Atualizar Suas Respostas
-- ============================================================

-- PROBLEMA IDENTIFICADO:
-- A política UPDATE em applications APENAS permite que instituições atualizem.
-- Adotantes NÃO conseguem atualizar suas próprias respostas (additional_questions)!

-- SOLUÇÃO:
-- Adicionar uma política que permite adotantes atualizar suas próprias candidaturas

-- 1. Adicionar nova política para adotantes
CREATE POLICY "Adopters can update own applications"
  ON public.applications FOR UPDATE
  USING (EXISTS (
    SELECT 1 FROM public.adopters a
    WHERE a.id = applications.adopter_id AND a.user_id = auth.uid()
  ));

-- 2. Verificar se as duas políticas foram criadas
SELECT 
  policyname,
  cmd,
  permissive,
  qual
FROM pg_policies
WHERE tablename = 'applications' AND cmd = 'UPDATE'
ORDER BY policyname;

-- Resultado esperado:
-- 2 políticas UPDATE:
-- 1. "Adopters can update own applications" - Adotantes podem atualizar
-- 2. "Institutions can update applications for their pets" - Instituições podem atualizar
