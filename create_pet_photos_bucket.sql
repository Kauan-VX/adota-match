-- Criar bucket para fotos de pets
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'pet-photos',
  'pet-photos', 
  true, -- bucket público
  52428800, -- 50MB em bytes
  ARRAY['image/jpeg', 'image/jpg', 'image/png', 'image/webp', 'image/gif']
);

-- Criar política RLS para permitir leitura pública
CREATE POLICY "Public read access for pet photos" 
ON storage.objects FOR SELECT 
TO public 
USING (bucket_id = 'pet-photos');

-- Criar política para permitir upload por usuários autenticados
CREATE POLICY "Authenticated users can upload pet photos" 
ON storage.objects FOR INSERT 
TO authenticated 
WITH CHECK (bucket_id = 'pet-photos');

-- Criar política para permitir update por usuários autenticados
CREATE POLICY "Authenticated users can update pet photos" 
ON storage.objects FOR UPDATE 
TO authenticated 
USING (bucket_id = 'pet-photos');

-- Criar política para permitir delete por usuários autenticados
CREATE POLICY "Authenticated users can delete pet photos" 
ON storage.objects FOR DELETE 
TO authenticated 
USING (bucket_id = 'pet-photos');