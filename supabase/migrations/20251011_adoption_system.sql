-- Migration: Sistema de Adoção Completo
-- Data: 11/10/2025
-- Adiciona campos para rastrear adoções e melhorar o fluxo

-- 1. Adicionar campos na tabela pets para rastrear adoção
ALTER TABLE public.pets
  ADD COLUMN IF NOT EXISTS adopted BOOLEAN DEFAULT false,
  ADD COLUMN IF NOT EXISTS adopted_at TIMESTAMP WITH TIME ZONE,
  ADD COLUMN IF NOT EXISTS adopted_by UUID REFERENCES public.adopters(id);

-- 2. Adicionar índices para performance
CREATE INDEX IF NOT EXISTS idx_pets_adopted ON public.pets(adopted);
CREATE INDEX IF NOT EXISTS idx_pets_is_available ON public.pets(is_available);
CREATE INDEX IF NOT EXISTS idx_applications_pet_id_status ON public.applications(pet_id, status);

-- 3. Criar função para rejeitar automaticamente outras candidaturas quando uma for aprovada
CREATE OR REPLACE FUNCTION auto_reject_other_applications()
RETURNS TRIGGER AS $$
BEGIN
  -- Se a candidatura foi aprovada
  IF NEW.status = 'approved' AND OLD.status != 'approved' THEN
    -- Rejeitar todas as outras candidaturas pendentes para o mesmo pet
    UPDATE public.applications
    SET 
      status = 'rejected',
      updated_at = NOW()
    WHERE 
      pet_id = NEW.pet_id
      AND id != NEW.id
      AND status = 'pending';
    
    -- Marcar o pet como adotado e indisponível
    UPDATE public.pets
    SET 
      adopted = true,
      adopted_at = NOW(),
      adopted_by = NEW.adopter_id,
      is_available = false,
      updated_at = NOW()
    WHERE id = NEW.pet_id;
  END IF;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- 4. Criar trigger para executar a função automaticamente
DROP TRIGGER IF EXISTS trigger_auto_reject_applications ON public.applications;
CREATE TRIGGER trigger_auto_reject_applications
  AFTER UPDATE ON public.applications
  FOR EACH ROW
  EXECUTE FUNCTION auto_reject_other_applications();

-- 5. Adicionar comentários
COMMENT ON COLUMN public.pets.adopted IS 'Indica se o pet foi adotado';
COMMENT ON COLUMN public.pets.adopted_at IS 'Data/hora em que o pet foi adotado';
COMMENT ON COLUMN public.pets.adopted_by IS 'ID do adotante que adotou o pet';

COMMENT ON FUNCTION auto_reject_other_applications() IS 'Rejeita automaticamente outras candidaturas quando uma for aprovada e marca o pet como adotado';

-- 6. Verificação (opcional - execute depois da migration)
-- SELECT 
--   id, 
--   name,
--   is_available,
--   adopted,
--   adopted_at,
--   adopted_by
-- FROM public.pets
-- LIMIT 5;
