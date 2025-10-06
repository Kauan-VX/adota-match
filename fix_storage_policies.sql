-- Remover políticas existentes se houver
DROP POLICY IF EXISTS "Public read access for pet photos" ON storage.objects;
DROP POLICY IF EXISTS "Authenticated users can upload pet photos" ON storage.objects;
DROP POLICY IF EXISTS "Authenticated users can update pet photos" ON storage.objects;
DROP POLICY IF EXISTS "Authenticated users can delete pet photos" ON storage.objects;

-- Criar política para permitir leitura pública das fotos
CREATE POLICY "Anyone can view pet photos"
ON storage.objects FOR SELECT
USING (bucket_id = 'pet-photos');

-- Criar política para permitir upload por usuários autenticados
CREATE POLICY "Authenticated users can upload pet photos"
ON storage.objects FOR INSERT
TO authenticated
WITH CHECK (bucket_id = 'pet-photos');

-- Criar política para permitir update por usuários autenticados (proprietários)
CREATE POLICY "Users can update own pet photos"
ON storage.objects FOR UPDATE
TO authenticated
USING (bucket_id = 'pet-photos' AND auth.uid()::text = (storage.foldername(name))[1]);

-- Criar política para permitir delete por usuários autenticados (proprietários)
CREATE POLICY "Users can delete own pet photos"
ON storage.objects FOR DELETE
TO authenticated
USING (bucket_id = 'pet-photos' AND auth.uid()::text = (storage.foldername(name))[1]);

-- Verificar se as políticas foram criadas
SELECT schemaname, tablename, policyname, permissive, roles, cmd, qual 
FROM pg_policies 
WHERE tablename = 'objects' AND schemaname = 'storage';