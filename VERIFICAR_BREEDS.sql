-- Script para verificar estado atual da tabela breeds
-- Execute este script no Supabase SQL Editor para ver o que já existe

-- 1. Verificar quantas raças existem
SELECT 
  species,
  COUNT(*) as total
FROM public.breeds
GROUP BY species
ORDER BY species;

-- 2. Listar todas as raças cadastradas
SELECT 
  id,
  name,
  species,
  size_category,
  energy_level,
  is_active,
  created_at
FROM public.breeds
ORDER BY species, name;

-- 3. Verificar se campos foram adicionados na tabela pets
SELECT 
  column_name,
  data_type,
  is_nullable
FROM information_schema.columns
WHERE table_schema = 'public' 
  AND table_name = 'pets'
  AND column_name IN ('breed_id', 'socialization_level', 'training_level', 'vocalization_level', 'shedding_level', 'grooming_frequency')
ORDER BY column_name;

-- 4. Verificar índices criados
SELECT 
  indexname,
  tablename
FROM pg_indexes
WHERE schemaname = 'public'
  AND (
    indexname LIKE 'idx_breeds%' 
    OR indexname LIKE 'idx_pets_breed%'
  )
ORDER BY tablename, indexname;
