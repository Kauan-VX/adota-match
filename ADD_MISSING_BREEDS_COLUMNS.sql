-- Migration: adicionar colunas ausentes na tabela `breeds`
-- Rode este script no Supabase SQL Editor como service role

BEGIN;

ALTER TABLE public.breeds
  -- colunas primitivas
  ADD COLUMN IF NOT EXISTS is_active boolean DEFAULT true,
  ADD COLUMN IF NOT EXISTS created_at timestamptz DEFAULT now(),
  ADD COLUMN IF NOT EXISTS size_category text,
  ADD COLUMN IF NOT EXISTS historical_purpose text,
  -- temperament_traits: armazenar como jsonb para flexibilidade (array de strings)
  ADD COLUMN IF NOT EXISTS temperament_traits jsonb,
  ADD COLUMN IF NOT EXISTS energy_level text,
  ADD COLUMN IF NOT EXISTS exercise_needs text,
  ADD COLUMN IF NOT EXISTS grooming_needs text,
  ADD COLUMN IF NOT EXISTS training_difficulty text,
  ADD COLUMN IF NOT EXISTS good_with_children boolean,
  ADD COLUMN IF NOT EXISTS good_with_other_pets boolean,
  ADD COLUMN IF NOT EXISTS apartment_friendly boolean,
  ADD COLUMN IF NOT EXISTS barking_level text,
  ADD COLUMN IF NOT EXISTS health_considerations text,
  ADD COLUMN IF NOT EXISTS lifespan_min integer,
  ADD COLUMN IF NOT EXISTS lifespan_max integer,
  ADD COLUMN IF NOT EXISTS weight_min integer,
  ADD COLUMN IF NOT EXISTS weight_max integer,
  ADD COLUMN IF NOT EXISTS origin_country text,
  ADD COLUMN IF NOT EXISTS recognition_status text,
  ADD COLUMN IF NOT EXISTS recommended_experience text,
  ADD COLUMN IF NOT EXISTS care_tips text,
  ADD COLUMN IF NOT EXISTS fun_facts text;

-- garantir que name/species exist (caso a tabela tenha outras colunas já)
ALTER TABLE public.breeds
  ADD COLUMN IF NOT EXISTS name text,
  ADD COLUMN IF NOT EXISTS species text;

-- índice útil
-- opcional: constraint de unicidade por nome+espécie
CREATE INDEX IF NOT EXISTS idx_breeds_name_species ON public.breeds (lower(name), lower(species));

-- opcional: índice único para garantir unicidade case-insensitive por (name, species)
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_class c JOIN pg_namespace n ON c.relnamespace = n.oid
    WHERE c.relname = 'uniq_breeds_name_species' AND n.nspname = 'public'
  ) THEN
    EXECUTE 'CREATE UNIQUE INDEX uniq_breeds_name_species ON public.breeds (lower(name), lower(species))';
  END IF;
EXCEPTION WHEN duplicate_object THEN
  -- já existe, ignore
  NULL;
END$$;

COMMIT;

-- Observações:
-- 1) `temperament_traits` é jsonb para aceitar um array de strings como no payload da função.
-- 2) Se preferir tipos diferentes (ex: text[] em vez de jsonb), ajuste as alterações acima.
-- 3) Depois de rodar o script, reenvie o POST para /rest/v1/breeds com o payload gerado e o erro PGRST204 deverá desaparecer.
-- 4) Se o erro persistir, atualize o cache de esquema do PostgREST (normalmente o Supabase Studio reflete automaticamente; aguarde alguns segundos ou recycle a função).