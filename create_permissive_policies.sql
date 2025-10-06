-- Remover todas as políticas existentes do bucket pet-photos
DROP POLICY IF EXISTS "Anyone can view pet photos" ON storage.objects;
DROP POLICY IF EXISTS "Authenticated users can upload pet photos" ON storage.objects;
DROP POLICY IF EXISTS "Users can update own pet photos" ON storage.objects;
DROP POLICY IF EXISTS "Users can delete own pet photos" ON storage.objects;
DROP POLICY IF EXISTS "Allow all for pet-photos bucket" ON storage.objects;
DROP POLICY IF EXISTS "Public access for pet-photos" ON storage.objects;

-- Criar política muito permissiva para usuários autenticados
CREATE POLICY "Full access to pet-photos for authenticated users"
ON storage.objects
FOR ALL
TO authenticated
USING (bucket_id = 'pet-photos')
WITH CHECK (bucket_id = 'pet-photos');

-- Criar política de leitura pública
CREATE POLICY "Public read access to pet-photos"
ON storage.objects
FOR SELECT
TO public
USING (bucket_id = 'pet-photos');

-- Verificar as políticas criadas
SELECT policyname, cmd, roles, qual, with_check
FROM pg_policies 
WHERE tablename = 'objects' 
AND schemaname = 'storage'
AND qual LIKE '%pet-photos%' OR with_check LIKE '%pet-photos%';