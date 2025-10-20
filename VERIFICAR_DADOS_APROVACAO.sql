-- ============================================================
-- VERIFICAR DADOS SALVOS NO BANCO APÓS APROVAÇÃO
-- ============================================================

-- 1. Mostrar a aplicação que foi aprovada
SELECT 
  id,
  status,
  additional_questions_answered,
  additional_questions_requested,
  additional_questions,
  updated_at
FROM public.applications
WHERE status = 'approved'
ORDER BY updated_at DESC
LIMIT 5;

-- 2. Mostrar o pet associado com suas fotos
SELECT 
  p.id,
  p.name,
  p.photos,
  p.adopted,
  p.adopted_by
FROM public.pets p
WHERE p.adopted = true
LIMIT 5;

-- 3. Cruzar aplicação + pet
SELECT 
  a.id as app_id,
  a.status,
  a.additional_questions_answered,
  a.updated_at,
  p.id as pet_id,
  p.name,
  p.photos
FROM public.applications a
JOIN public.pets p ON p.id = a.pet_id
WHERE a.status = 'approved'
ORDER BY a.updated_at DESC
LIMIT 5;

-- Resultado esperado:
-- 1. additional_questions_answered deve ser FALSE (foi setado ao aprovar)
-- 2. p.photos deve ter pelo menos uma URL
-- 3. p.adopted deve ser TRUE
