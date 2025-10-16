-- Script para aplicar migração dos campos expandidos se não estiver aplicada

-- Primeiro verificar se os campos existem
DO $$
BEGIN
    -- 1. Tempo disponível para exercício diário (em horas)
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'adopters' AND column_name = 'exercise_time_available') THEN
        ALTER TABLE adopters 
        ADD COLUMN exercise_time_available NUMERIC(3,1) DEFAULT 1.0 
        CHECK (exercise_time_available >= 0 AND exercise_time_available <= 8);
        
        COMMENT ON COLUMN adopters.exercise_time_available IS 'Tempo disponível diariamente para exercícios/passeios com o pet (em horas)';
        RAISE NOTICE 'Campo exercise_time_available adicionado';
    ELSE
        RAISE NOTICE 'Campo exercise_time_available já existe';
    END IF;

    -- 2. Tolerância a latidos/vocalizações
    IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'tolerance_level') THEN
        CREATE TYPE tolerance_level AS ENUM ('baixa', 'media', 'alta');
        RAISE NOTICE 'Tipo tolerance_level criado';
    ELSE
        RAISE NOTICE 'Tipo tolerance_level já existe';
    END IF;

    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'adopters' AND column_name = 'barking_tolerance') THEN
        ALTER TABLE adopters 
        ADD COLUMN barking_tolerance tolerance_level DEFAULT 'media';
        
        COMMENT ON COLUMN adopters.barking_tolerance IS 'Nível de tolerância do adotante a latidos e vocalizações do pet';
        RAISE NOTICE 'Campo barking_tolerance adicionado';
    ELSE
        RAISE NOTICE 'Campo barking_tolerance já existe';
    END IF;

    -- 3. Tolerância a queda de pelo
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'adopters' AND column_name = 'shedding_tolerance') THEN
        ALTER TABLE adopters 
        ADD COLUMN shedding_tolerance tolerance_level DEFAULT 'media';
        
        COMMENT ON COLUMN adopters.shedding_tolerance IS 'Nível de tolerância do adotante a queda de pelo do pet';
        RAISE NOTICE 'Campo shedding_tolerance adicionado';
    ELSE
        RAISE NOTICE 'Campo shedding_tolerance já existe';
    END IF;

    -- 4. Objetivo/razão da adoção
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'adopters' AND column_name = 'adoption_reason') THEN
        ALTER TABLE adopters 
        ADD COLUMN adoption_reason TEXT;
        
        COMMENT ON COLUMN adopters.adoption_reason IS 'Objetivo principal da adoção (companhia, guarda, terapia, etc)';
        RAISE NOTICE 'Campo adoption_reason adicionado';
    ELSE
        RAISE NOTICE 'Campo adoption_reason já existe';
    END IF;

    -- 5. Ambiente social
    IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'social_environment_type') THEN
        CREATE TYPE social_environment_type AS ENUM ('calmo', 'moderado', 'agitado');
        RAISE NOTICE 'Tipo social_environment_type criado';
    ELSE
        RAISE NOTICE 'Tipo social_environment_type já existe';
    END IF;

    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'adopters' AND column_name = 'social_environment') THEN
        ALTER TABLE adopters 
        ADD COLUMN social_environment social_environment_type DEFAULT 'moderado';
        
        COMMENT ON COLUMN adopters.social_environment IS 'Intensidade do ambiente social (visitantes, saídas públicas, etc)';
        RAISE NOTICE 'Campo social_environment adicionado';
    ELSE
        RAISE NOTICE 'Campo social_environment já existe';
    END IF;

    -- 6. Acesso a veterinário e plano de saúde
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'adopters' AND column_name = 'has_nearby_vet') THEN
        ALTER TABLE adopters 
        ADD COLUMN has_nearby_vet BOOLEAN DEFAULT true;
        
        COMMENT ON COLUMN adopters.has_nearby_vet IS 'Possui clínica veterinária próxima de fácil acesso';
        RAISE NOTICE 'Campo has_nearby_vet adicionado';
    ELSE
        RAISE NOTICE 'Campo has_nearby_vet já existe';
    END IF;

    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'adopters' AND column_name = 'has_pet_insurance') THEN
        ALTER TABLE adopters 
        ADD COLUMN has_pet_insurance BOOLEAN DEFAULT false;
        
        COMMENT ON COLUMN adopters.has_pet_insurance IS 'Possui ou pretende contratar plano de saúde para pets';
        RAISE NOTICE 'Campo has_pet_insurance adicionado';
    ELSE
        RAISE NOTICE 'Campo has_pet_insurance já existe';
    END IF;
END $$;

-- Verificar se todos os campos existem agora
SELECT 'Verificação final dos campos:' as status;
SELECT 
  EXISTS(SELECT 1 FROM information_schema.columns WHERE table_name = 'adopters' AND column_name = 'exercise_time_available') as has_exercise_time,
  EXISTS(SELECT 1 FROM information_schema.columns WHERE table_name = 'adopters' AND column_name = 'barking_tolerance') as has_barking_tolerance,
  EXISTS(SELECT 1 FROM information_schema.columns WHERE table_name = 'adopters' AND column_name = 'shedding_tolerance') as has_shedding_tolerance,
  EXISTS(SELECT 1 FROM information_schema.columns WHERE table_name = 'adopters' AND column_name = 'adoption_reason') as has_adoption_reason,
  EXISTS(SELECT 1 FROM information_schema.columns WHERE table_name = 'adopters' AND column_name = 'social_environment') as has_social_environment,
  EXISTS(SELECT 1 FROM information_schema.columns WHERE table_name = 'adopters' AND column_name = 'has_nearby_vet') as has_nearby_vet,
  EXISTS(SELECT 1 FROM information_schema.columns WHERE table_name = 'adopters' AND column_name = 'has_pet_insurance') as has_pet_insurance;