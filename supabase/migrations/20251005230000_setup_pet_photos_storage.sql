-- Configuração do Supabase Storage para fotos de pets
-- Execute no SQL Editor do Supabase

-- 1. Criar bucket para fotos de pets (se não existir)
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'pet-photos',
  'pet-photos',
  true,
  5242880, -- 5MB por arquivo
  ARRAY['image/jpeg', 'image/png', 'image/webp', 'image/jpg']
)
ON CONFLICT (id) DO NOTHING;

-- 2. Política para permitir que instituições façam upload
CREATE POLICY "Instituições podem fazer upload de fotos de pets"
ON storage.objects FOR INSERT
WITH CHECK (
  bucket_id = 'pet-photos' AND
  auth.uid() IN (
    SELECT user_id FROM public.user_roles 
    WHERE role = 'institution'
  )
);

-- 3. Política para permitir que instituições vejam suas próprias fotos
CREATE POLICY "Instituições podem ver suas próprias fotos"
ON storage.objects FOR SELECT
USING (
  bucket_id = 'pet-photos' AND
  auth.uid() IN (
    SELECT user_id FROM public.user_roles 
    WHERE role = 'institution'
  )
);

-- 4. Política para permitir que todos vejam fotos de pets (público)
CREATE POLICY "Todos podem ver fotos de pets"
ON storage.objects FOR SELECT
USING (bucket_id = 'pet-photos');

-- 5. Política para permitir que instituições deletem suas próprias fotos
CREATE POLICY "Instituições podem deletar suas próprias fotos"
ON storage.objects FOR DELETE
USING (
  bucket_id = 'pet-photos' AND
  auth.uid() IN (
    SELECT user_id FROM public.user_roles 
    WHERE role = 'institution'
  )
);

-- 6. Adicionar campo para múltiplas fotos na tabela pets (se não existir)
ALTER TABLE public.pets 
ADD COLUMN IF NOT EXISTS photos TEXT[] DEFAULT '{}';

-- 7. Atualizar pets existentes que usam o campo 'image' para usar 'photos'
UPDATE public.pets 
SET photos = ARRAY[image] 
WHERE image IS NOT NULL AND image != '' AND (photos IS NULL OR array_length(photos, 1) IS NULL);

-- Verificar configuração
SELECT 'Bucket pet-photos configurado:' as status, * FROM storage.buckets WHERE id = 'pet-photos';
SELECT 'Políticas criadas:' as status, count(*) as total FROM storage.policies WHERE bucket_id = 'pet-photos';