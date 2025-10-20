-- Remover política anterior se existir
DROP POLICY IF EXISTS "Adopters can view their applied pets" ON public.pets;

-- Permitir que adotantes vejam TODOS os pets (simplificado)
-- Isso evita recursão infinita
CREATE POLICY "Authenticated users can view all pets"
  ON public.pets FOR SELECT
  USING (auth.role() = 'authenticated');
