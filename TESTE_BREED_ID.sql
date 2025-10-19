-- Script para verificar se breed_id está sendo salvo corretamente
SELECT 
  p.id,
  p.name,
  p.breed,
  p.breed_id,
  b.name as breed_name,
  p.created_at
FROM public.pets p
LEFT JOIN public.breeds b ON p.breed_id = b.id
WHERE p.institution_id IS NOT NULL
ORDER BY p.created_at DESC
LIMIT 10;

-- Verificar também breeds disponíveis
SELECT id, name, species FROM public.breeds WHERE is_active = true ORDER BY name;
