-- 🔴 PROBLEMA ENCONTRADO: Política DELETE existente usa JOIN com auth.users
-- Isso não funciona porque o usuário não pode acessar auth.users

-- ✅ SOLUÇÃO: Usar has_role() como na política de UPDATE

-- 1. Remover a política antiga que não funciona
DROP POLICY IF EXISTS "Allow admins to delete institutions" ON public.institutions;

-- 2. Criar nova política que FUNCIONA (usa has_role)
CREATE POLICY "admin_delete_institutions"
ON public.institutions
FOR DELETE
USING (
  has_role(auth.uid(), 'admin'::app_role)
);

-- 3. Verificar que a política foi criada corretamente
SELECT 
  policyname,
  cmd,
  qual,
  permissive
FROM pg_policies 
WHERE tablename = 'institutions'
AND cmd = 'DELETE'
ORDER BY policyname;

-- 4. Teste manual (execute como admin):
-- DELETE FROM public.institutions WHERE id = 'seu-uuid-aqui';

