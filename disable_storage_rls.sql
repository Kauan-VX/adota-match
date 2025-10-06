-- Primeiro, vamos desabilitar RLS temporariamente para testar
ALTER TABLE storage.objects DISABLE ROW LEVEL SECURITY;

-- Verificar se RLS foi desabilitado
SELECT schemaname, tablename, rowsecurity 
FROM pg_tables 
WHERE tablename = 'objects' AND schemaname = 'storage';

-- Alternativamente, se quiser manter RLS habilitado, use estas políticas mais permissivas:
-- ALTER TABLE storage.objects ENABLE ROW LEVEL SECURITY;

-- DROP POLICY IF EXISTS "Anyone can view pet photos" ON storage.objects;
-- DROP POLICY IF EXISTS "Authenticated users can upload pet photos" ON storage.objects;
-- DROP POLICY IF EXISTS "Users can update own pet photos" ON storage.objects;
-- DROP POLICY IF EXISTS "Users can delete own pet photos" ON storage.objects;

-- CREATE POLICY "Allow all for pet-photos bucket"
-- ON storage.objects
-- FOR ALL
-- TO authenticated
-- USING (bucket_id = 'pet-photos')
-- WITH CHECK (bucket_id = 'pet-photos');

-- CREATE POLICY "Public access for pet-photos"
-- ON storage.objects
-- FOR SELECT
-- TO public
-- USING (bucket_id = 'pet-photos');