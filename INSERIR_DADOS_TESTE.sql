-- Script para inserir dados de teste para o Admin Panel
-- Execute isso no Supabase SQL Editor

-- 1. Inserir instituição de teste se não existir
INSERT INTO public.institutions (id, user_id, name, phone, cnpj, address, city, state, cep, website, description, logo_url)
VALUES (
  'inst-test-001',
  auth.uid(),
  'Instituto de Proteção Animal - Teste',
  '(11) 98765-4321',
  '12345678000199',
  'Rua Test, 123',
  'São Paulo',
  'SP',
  '01234-567',
  'https://example.com',
  'Instituição de teste para verificar analytics',
  'https://via.placeholder.com/200'
)
ON CONFLICT (id) DO NOTHING;

-- 2. Inserir alguns pets para teste
INSERT INTO public.pets (id, institution_id, name, type, breed, age, size, gender, weight, photo_urls, description)
VALUES
  ('pet-test-001', 'inst-test-001', 'Rex', 'dog', 'Labrador', 3, 'large', 'male', 30.5, ARRAY['https://via.placeholder.com/400'], 'Cachorro amigável'),
  ('pet-test-002', 'inst-test-001', 'Luna', 'dog', 'Poodle', 2, 'small', 'female', 5.2, ARRAY['https://via.placeholder.com/400'], 'Cachorra pequena e dócil'),
  ('pet-test-003', 'inst-test-001', 'Miau', 'cat', 'Persa', 1, 'medium', 'female', 4.0, ARRAY['https://via.placeholder.com/400'], 'Gatinha carinhosa'),
  ('pet-test-004', 'inst-test-001', 'Bolt', 'dog', 'Pastor Alemão', 4, 'large', 'male', 35.0, ARRAY['https://via.placeholder.com/400'], 'Pastor bem treinado')
ON CONFLICT (id) DO NOTHING;

-- 3. Inserir aplicações de adoção para teste
INSERT INTO public.applications (id, pet_id, adopter_id, status, created_at, updated_at)
VALUES
  ('app-test-001', 'pet-test-001', auth.uid(), 'approved', now() - INTERVAL '6 months', now() - INTERVAL '6 months'),
  ('app-test-002', 'pet-test-002', auth.uid(), 'approved', now() - INTERVAL '5 months', now() - INTERVAL '5 months'),
  ('app-test-003', 'pet-test-003', auth.uid(), 'pending', now() - INTERVAL '3 months', now() - INTERVAL '3 months'),
  ('app-test-004', 'pet-test-004', auth.uid(), 'approved', now() - INTERVAL '2 months', now() - INTERVAL '2 months'),
  ('app-test-005', 'pet-test-001', auth.uid(), 'rejected', now() - INTERVAL '1 month', now() - INTERVAL '1 month')
ON CONFLICT (id) DO NOTHING;

-- 4. Verificar quantos registros foram inseridos
SELECT 
  (SELECT COUNT(*) FROM public.institutions WHERE id = 'inst-test-001') as institutions,
  (SELECT COUNT(*) FROM public.pets WHERE institution_id = 'inst-test-001') as pets,
  (SELECT COUNT(*) FROM public.applications WHERE id LIKE 'app-test-%') as applications;
