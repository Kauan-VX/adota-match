-- Test runner for breeds migrations and RPC upsert_breed
-- Run these commands in Supabase SQL Editor (service role) in order.

-- 1) Apply schema migration (paste the content of ADD_MISSING_BREEDS_COLUMNS.sql and run)
-- 2) Apply policy fix migration (20251015_fix_breeds_policy.sql)
-- 3) Apply normalization trigger migration (20251016_normalize_breeds_values.sql)
-- 4) Apply RPC creation migration (20251016_create_upsert_breed_function.sql)

-- After applying the migrations above, run the following to test the RPC:

-- Test payload for inserting a new breed (Beagle)
SELECT public.upsert_breed(
  jsonb_build_object(
    'name', 'Beagle',
    'species', 'dog',
    'description', 'Pequeno a médio cão de caça, amigável e enérgico',
    'historical_purpose', 'Caça em matilhas',
    'temperament_traits', jsonb_build_array('afetuoso','curioso','energético'),
    'energy_level', 'alta',
    'size_category', 'medio',
    'good_with_children', 'true',
    'good_with_other_dogs', 'true',
    'apartment_friendly', 'false',
    'barking_level', 'medio',
    'average_lifespan_years', '12',
    'lifespan_min', '10',
    'lifespan_max', '15',
    'weight_min', '9',
    'weight_max', '11',
    'origin_country', 'Reino Unido',
    'recognition_status', 'reconhecida',
    'is_active', 'true'
  )
);

-- Check it was inserted
SELECT id, name, species, is_active FROM public.breeds WHERE lower(name) = 'beagle';

-- Test upsert: update the same breed with new data
SELECT public.upsert_breed(
  jsonb_build_object(
    'name', 'Beagle',
    'species', 'dog',
    'description', 'Descrição atualizada via RPC',
    'is_active', 'true'
  )
);

SELECT id, name, species, description FROM public.breeds WHERE lower(name) = 'beagle';

-- Test deactivate via RPC by id (replace <id> with the id from previous select)
-- SELECT public.upsert_breed(jsonb_build_object('id', '<id>', 'is_active', 'false'));
-- SELECT id, name, is_active FROM public.breeds WHERE id = '<id>';

-- If any call fails with permission denied, verify the migrations were run using the service role and check the policy on public.breeds.

-- End of test script
