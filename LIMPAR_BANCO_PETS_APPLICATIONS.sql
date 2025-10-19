-- Script para LIMPAR banco de dados - Pets e Applications
-- ⚠️ CUIDADO: Este script DELETA dados permanentemente!
-- Execute apenas se tiver certeza!

-- ==============================================================================
-- OPÇÃO 1: Deletar TUDO (limpar completamente)
-- ==============================================================================

-- Desabilitar RLS temporariamente para poder deletar (se necessário)
-- ALTER TABLE public.applications DISABLE ROW LEVEL SECURITY;
-- ALTER TABLE public.pets DISABLE ROW LEVEL SECURITY;

-- Limpar applications (candidaturas)
DELETE FROM public.applications;

-- Limpar pets
DELETE FROM public.pets;

-- Reabilitar RLS após deleção (se desabilitou)
-- ALTER TABLE public.applications ENABLE ROW LEVEL SECURITY;
-- ALTER TABLE public.pets ENABLE ROW LEVEL SECURITY;

-- ⚠️ Nota: Se a tabela usa UUID, não precisa resetar sequência
-- As linhas abaixo são opcionais se a tabela usa SERIAL/BIGSERIAL
-- Se receber erro "does not exist", comente as linhas abaixo

-- Resetar sequências de ID (apenas se usar serial/bigserial)
-- ALTER SEQUENCE public.applications_id_seq RESTART WITH 1;
-- ALTER SEQUENCE public.pets_id_seq RESTART WITH 1;

-- ==============================================================================
-- Verificar se foi tudo deletado
-- ==============================================================================

SELECT 
  (SELECT COUNT(*) FROM public.pets) as total_pets,
  (SELECT COUNT(*) FROM public.applications) as total_applications;

-- Resultado esperado:
-- total_pets | total_applications
-- 0          | 0
