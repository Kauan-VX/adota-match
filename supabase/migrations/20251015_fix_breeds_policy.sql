-- Migration: corrigir policy de breeds para não referenciar auth.users
-- Rode este script no Supabase SQL Editor (service role)

BEGIN;

-- Remover policy antiga que referenciava auth.users
DROP POLICY IF EXISTS "Admins can manage breeds" ON public.breeds;

-- Criar policy que usa public.user_roles (evita acesso direto a auth.users/require permissões)
CREATE POLICY "Admins can manage breeds" ON public.breeds
  FOR ALL
  USING (
    EXISTS (
      SELECT 1 FROM public.user_roles ur
      WHERE ur.user_id = auth.uid() AND ur.role = 'admin'
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.user_roles ur
      WHERE ur.user_id = auth.uid() AND ur.role = 'admin'
    )
  );

COMMIT;
