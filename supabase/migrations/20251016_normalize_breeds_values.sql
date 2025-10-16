-- Migration: criar função trigger para normalizar valores em public.breeds
-- Rode este script no Supabase SQL Editor como service role

BEGIN;

-- Função que normaliza valores recebidos para os domínios aceitos pelos CHECKs
CREATE OR REPLACE FUNCTION public.normalize_breeds_values()
RETURNS trigger
LANGUAGE plpgsql
AS $$
BEGIN
  -- energy_level: aceitar variantes e normalizar para 'baixa','media','alta'
  IF NEW.energy_level IS NOT NULL THEN
    IF LOWER(NEW.energy_level) IN ('alto','alta','high','h') THEN
      NEW.energy_level := 'alta';
    ELSIF LOWER(NEW.energy_level) IN ('medio','med','moderado','medium','m') THEN
      NEW.energy_level := 'media';
    ELSIF LOWER(NEW.energy_level) IN ('baixo','low','b') THEN
      NEW.energy_level := 'baixa';
    END IF;
  END IF;

  -- exercise_needs & grooming_needs & shedding_level & vocalization_level: normalizar para 'baixo','medio','alto'
  IF NEW.exercise_needs IS NOT NULL THEN
    IF LOWER(NEW.exercise_needs) IN ('alto','high','h','intenso','intenso') THEN
      NEW.exercise_needs := 'alto';
    ELSIF LOWER(NEW.exercise_needs) IN ('medio','med','moderado','m') THEN
      NEW.exercise_needs := 'medio';
    ELSIF LOWER(NEW.exercise_needs) IN ('baixo','low','b') THEN
      NEW.exercise_needs := 'baixo';
    END IF;
  END IF;

  IF NEW.grooming_needs IS NOT NULL THEN
    IF LOWER(NEW.grooming_needs) IN ('alto','high','h') THEN
      NEW.grooming_needs := 'alto';
    ELSIF LOWER(NEW.grooming_needs) IN ('medio','med','moderado','m') THEN
      NEW.grooming_needs := 'medio';
    ELSIF LOWER(NEW.grooming_needs) IN ('baixo','low','b') THEN
      NEW.grooming_needs := 'baixo';
    END IF;
  END IF;

  -- training_difficulty: 'facil','medio','dificil'
  IF NEW.training_difficulty IS NOT NULL THEN
    IF LOWER(NEW.training_difficulty) IN ('facil','f','easy') THEN
      NEW.training_difficulty := 'facil';
    ELSIF LOWER(NEW.training_difficulty) IN ('medio','med','m') THEN
      NEW.training_difficulty := 'medio';
    ELSIF LOWER(NEW.training_difficulty) IN ('dificil','dificuldade','difficult','d') THEN
      NEW.training_difficulty := 'dificil';
    END IF;
  END IF;

  -- recommended_experience: 'nenhuma','basica','intermediaria','avancada'
  IF NEW.recommended_experience IS NOT NULL THEN
    IF LOWER(NEW.recommended_experience) IN ('iniciante','nenhuma','none') THEN
      NEW.recommended_experience := 'nenhuma';
    ELSIF LOWER(NEW.recommended_experience) IN ('basica','basico','basic') THEN
      NEW.recommended_experience := 'basica';
    ELSIF LOWER(NEW.recommended_experience) IN ('intermediaria','intermediario','intermediate') THEN
      NEW.recommended_experience := 'intermediaria';
    ELSIF LOWER(NEW.recommended_experience) IN ('avancada','avançada','advanced') THEN
      NEW.recommended_experience := 'avancada';
    END IF;
  END IF;

  -- size_category: 'pequeno','medio','grande'
  IF NEW.size_category IS NOT NULL THEN
    IF LOWER(NEW.size_category) IN ('pequeno','p','small') THEN
      NEW.size_category := 'pequeno';
    ELSIF LOWER(NEW.size_category) IN ('medio','m','medium') THEN
      NEW.size_category := 'medio';
    ELSIF LOWER(NEW.size_category) IN ('grande','g','large') THEN
      NEW.size_category := 'grande';
    END IF;
  END IF;

  -- Garantir booleans corretos: aceitar 'true','false','1','0'
  IF TG_OP = 'INSERT' OR TG_OP = 'UPDATE' THEN
    IF NEW.good_with_children IS NOT NULL THEN
      IF LOWER(NEW.good_with_children::text) IN ('1','t','true','y','yes') THEN
        NEW.good_with_children := true;
      ELSIF LOWER(NEW.good_with_children::text) IN ('0','f','false','n','no') THEN
        NEW.good_with_children := false;
      END IF;
    END IF;

    IF NEW.good_with_other_dogs IS NOT NULL THEN
      IF LOWER(NEW.good_with_other_dogs::text) IN ('1','t','true','y','yes') THEN
        NEW.good_with_other_dogs := true;
      ELSIF LOWER(NEW.good_with_other_dogs::text) IN ('0','f','false','n','no') THEN
        NEW.good_with_other_dogs := false;
      END IF;
    END IF;

    IF NEW.good_with_cats IS NOT NULL THEN
      IF LOWER(NEW.good_with_cats::text) IN ('1','t','true','y','yes') THEN
        NEW.good_with_cats := true;
      ELSIF LOWER(NEW.good_with_cats::text) IN ('0','f','false','n','no') THEN
        NEW.good_with_cats := false;
      END IF;
    END IF;

    IF NEW.apartment_friendly IS NOT NULL THEN
      IF LOWER(NEW.apartment_friendly::text) IN ('1','t','true','y','yes') THEN
        NEW.apartment_friendly := true;
      ELSIF LOWER(NEW.apartment_friendly::text) IN ('0','f','false','n','no') THEN
        NEW.apartment_friendly := false;
      END IF;
    END IF;
  END IF;

  RETURN NEW;
END;
$$;

-- Criar trigger que chama a função antes de INSERT ou UPDATE
DROP TRIGGER IF EXISTS normalize_breeds_values_trg ON public.breeds;
CREATE TRIGGER normalize_breeds_values_trg
  BEFORE INSERT OR UPDATE ON public.breeds
  FOR EACH ROW
  EXECUTE FUNCTION public.normalize_breeds_values();

COMMIT;
