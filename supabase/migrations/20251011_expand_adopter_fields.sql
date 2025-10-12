-- Migration: Expandir campos do perfil do adotante
-- Adiciona 6 novos campos para melhorar o match com IA

-- 1. Tempo disponível para exercício diário (em horas)
ALTER TABLE adopters 
ADD COLUMN IF NOT EXISTS exercise_time_available NUMERIC(3,1) DEFAULT 1.0 
CHECK (exercise_time_available >= 0 AND exercise_time_available <= 8);

COMMENT ON COLUMN adopters.exercise_time_available IS 'Tempo disponível diariamente para exercícios/passeios com o pet (em horas)';

-- 2. Tolerância a latidos/vocalizações
DO $$ 
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'tolerance_level') THEN
    CREATE TYPE tolerance_level AS ENUM ('baixa', 'media', 'alta');
  END IF;
END $$;

ALTER TABLE adopters 
ADD COLUMN IF NOT EXISTS barking_tolerance tolerance_level DEFAULT 'media';

COMMENT ON COLUMN adopters.barking_tolerance IS 'Nível de tolerância do adotante a latidos e vocalizações do pet';

-- 3. Tolerância a queda de pelo
ALTER TABLE adopters 
ADD COLUMN IF NOT EXISTS shedding_tolerance tolerance_level DEFAULT 'media';

COMMENT ON COLUMN adopters.shedding_tolerance IS 'Nível de tolerância do adotante a queda de pelo do pet';

-- 4. Objetivo/razão da adoção
ALTER TABLE adopters 
ADD COLUMN IF NOT EXISTS adoption_reason TEXT;

COMMENT ON COLUMN adopters.adoption_reason IS 'Objetivo principal da adoção (companhia, guarda, terapia, etc)';

-- 5. Ambiente social
DO $$ 
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'social_environment_type') THEN
    CREATE TYPE social_environment_type AS ENUM ('calmo', 'moderado', 'agitado');
  END IF;
END $$;

ALTER TABLE adopters 
ADD COLUMN IF NOT EXISTS social_environment social_environment_type DEFAULT 'moderado';

COMMENT ON COLUMN adopters.social_environment IS 'Intensidade do ambiente social (visitantes, saídas públicas, etc)';

-- 6. Acesso a veterinário e plano de saúde
ALTER TABLE adopters 
ADD COLUMN IF NOT EXISTS has_nearby_vet BOOLEAN DEFAULT true;

ALTER TABLE adopters 
ADD COLUMN IF NOT EXISTS has_pet_insurance BOOLEAN DEFAULT false;

COMMENT ON COLUMN adopters.has_nearby_vet IS 'Possui clínica veterinária próxima de fácil acesso';
COMMENT ON COLUMN adopters.has_pet_insurance IS 'Possui ou pretende contratar plano de saúde para pets';

-- Atualizar timestamp de updated_at quando houver mudanças
CREATE OR REPLACE FUNCTION update_adopters_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS adopters_updated_at_trigger ON adopters;
CREATE TRIGGER adopters_updated_at_trigger
  BEFORE UPDATE ON adopters
  FOR EACH ROW
  EXECUTE FUNCTION update_adopters_updated_at();

-- Índices para melhorar performance nas queries de match
CREATE INDEX IF NOT EXISTS idx_adopters_exercise_time ON adopters(exercise_time_available);
CREATE INDEX IF NOT EXISTS idx_adopters_barking_tolerance ON adopters(barking_tolerance);
CREATE INDEX IF NOT EXISTS idx_adopters_shedding_tolerance ON adopters(shedding_tolerance);
CREATE INDEX IF NOT EXISTS idx_adopters_social_environment ON adopters(social_environment);

COMMENT ON TABLE adopters IS 'Perfis de adotantes com informações expandidas para match inteligente com IA';
