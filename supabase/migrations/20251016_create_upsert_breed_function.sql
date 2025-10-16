-- Migration: criar função RPC upsert_breed(payload jsonb) para inserir/atualizar breeds sem erro de duplicidade
-- Rode este script no Supabase SQL Editor como service role

BEGIN;

CREATE OR REPLACE FUNCTION public.upsert_breed(payload jsonb)
RETURNS public.breeds
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  v_id uuid;
  v_temp text[] := NULL;
  v_health text[] := NULL;
BEGIN
  -- extrair arrays do JSON se existirem
  IF payload ? 'temperament_traits' THEN
    SELECT array_agg(elem) INTO v_temp
    FROM jsonb_array_elements_text(payload->'temperament_traits') AS elem;
  END IF;
  IF payload ? 'common_health_issues' THEN
    SELECT array_agg(elem) INTO v_health
    FROM jsonb_array_elements_text(payload->'common_health_issues') AS elem;
  END IF;
  -- procurar por raça existente (case-insensitive em name+species)
  SELECT id INTO v_id FROM public.breeds
  WHERE lower(name) = lower(payload->>'name')
    AND lower(species) = lower(payload->>'species')
  LIMIT 1;

  IF v_id IS NULL THEN
    INSERT INTO public.breeds (
    name, species, description, historical_purpose, temperament_traits, energy_level, size_category,
    good_with_children, good_with_other_dogs, good_with_cats, apartment_friendly, grooming_needs,
    shedding_level, vocalization_level, exercise_needs, training_difficulty, recommended_experience,
    common_health_issues, average_lifespan_years, fun_facts, care_tips, is_active, created_at, updated_at,
    barking_level, health_considerations, lifespan_min, lifespan_max, weight_min, weight_max, origin_country,
    recognition_status
  )
  VALUES (
    (payload->>'name')::text,
    (payload->>'species')::text,
    (payload->>'description')::text,
    (payload->>'historical_purpose')::text,
    v_temp,
    (payload->>'energy_level')::text,
    (payload->>'size_category')::text,
    (payload->>'good_with_children')::boolean,
    (payload->>'good_with_other_dogs')::boolean,
    (payload->>'good_with_cats')::boolean,
    (payload->>'apartment_friendly')::boolean,
    (payload->>'grooming_needs')::text,
    (payload->>'shedding_level')::text,
    (payload->>'vocalization_level')::text,
    (payload->>'exercise_needs')::text,
    (payload->>'training_difficulty')::text,
    (payload->>'recommended_experience')::text,
    v_health,
    NULLIF(payload->>'average_lifespan_years','')::int,
    (payload->>'fun_facts')::text,
    (payload->>'care_tips')::text,
    COALESCE((payload->>'is_active')::boolean, true),
    COALESCE(NULLIF(payload->>'created_at','')::timestamptz, now()),
    now(),
    (payload->>'barking_level')::text,
    (payload->>'health_considerations')::text,
    NULLIF(payload->>'lifespan_min','')::int,
    NULLIF(payload->>'lifespan_max','')::int,
    NULLIF(payload->>'weight_min','')::int,
    NULLIF(payload->>'weight_max','')::int,
    (payload->>'origin_country')::text,
    (payload->>'recognition_status')::text
  )
    RETURNING id INTO v_id;
  ELSE
    -- atualizar os campos fornecidos no payload
    UPDATE public.breeds
    SET
      description = COALESCE(NULLIF(payload->>'description','')::text, description),
      historical_purpose = COALESCE(NULLIF(payload->>'historical_purpose','')::text, historical_purpose),
      temperament_traits = COALESCE(v_temp, temperament_traits),
      energy_level = COALESCE(NULLIF(payload->>'energy_level','')::text, energy_level),
      size_category = COALESCE(NULLIF(payload->>'size_category','')::text, size_category),
      good_with_children = COALESCE(NULLIF(payload->>'good_with_children','')::boolean, good_with_children),
      good_with_other_dogs = COALESCE(NULLIF(payload->>'good_with_other_dogs','')::boolean, good_with_other_dogs),
      good_with_cats = COALESCE(NULLIF(payload->>'good_with_cats','')::boolean, good_with_cats),
      apartment_friendly = COALESCE(NULLIF(payload->>'apartment_friendly','')::boolean, apartment_friendly),
      grooming_needs = COALESCE(NULLIF(payload->>'grooming_needs','')::text, grooming_needs),
      shedding_level = COALESCE(NULLIF(payload->>'shedding_level','')::text, shedding_level),
      vocalization_level = COALESCE(NULLIF(payload->>'vocalization_level','')::text, vocalization_level),
      exercise_needs = COALESCE(NULLIF(payload->>'exercise_needs','')::text, exercise_needs),
      training_difficulty = COALESCE(NULLIF(payload->>'training_difficulty','')::text, training_difficulty),
      recommended_experience = COALESCE(NULLIF(payload->>'recommended_experience','')::text, recommended_experience),
      common_health_issues = COALESCE(v_health, common_health_issues),
      average_lifespan_years = COALESCE(NULLIF(payload->>'average_lifespan_years','')::int, average_lifespan_years),
      fun_facts = COALESCE(NULLIF(payload->>'fun_facts','')::text, fun_facts),
      care_tips = COALESCE(NULLIF(payload->>'care_tips','')::text, care_tips),
      barking_level = COALESCE(NULLIF(payload->>'barking_level','')::text, barking_level),
      health_considerations = COALESCE(NULLIF(payload->>'health_considerations','')::text, health_considerations),
      lifespan_min = COALESCE(NULLIF(payload->>'lifespan_min','')::int, lifespan_min),
      lifespan_max = COALESCE(NULLIF(payload->>'lifespan_max','')::int, lifespan_max),
      weight_min = COALESCE(NULLIF(payload->>'weight_min','')::int, weight_min),
      weight_max = COALESCE(NULLIF(payload->>'weight_max','')::int, weight_max),
      origin_country = COALESCE(NULLIF(payload->>'origin_country','')::text, origin_country),
      recognition_status = COALESCE(NULLIF(payload->>'recognition_status','')::text, recognition_status),
      is_active = COALESCE((payload->>'is_active')::boolean, is_active),
      updated_at = now()
    WHERE id = v_id;
  END IF;

  RETURN (SELECT * FROM public.breeds WHERE id = v_id);
END;
$$;

COMMIT;
