-- Verificar dados na tabela user_roles
SELECT 
  COUNT(*) as total_roles,
  COUNT(DISTINCT user_id) as usuarios_com_role,
  COUNT(CASE WHEN role = 'adopter' THEN 1 END) as total_adopters,
  COUNT(CASE WHEN role = 'institution' THEN 1 END) as total_institutions,
  COUNT(CASE WHEN role = 'admin' THEN 1 END) as total_admins
FROM public.user_roles;

-- Ver primeiros 10 registros
SELECT user_id, role FROM public.user_roles LIMIT 10;

-- Verificar RLS em user_roles
SELECT 
  schemaname,
  tablename,
  policyname,
  cmd,
  qual,
  permissive
FROM pg_policies 
WHERE tablename = 'user_roles'
ORDER BY policyname;

-- Verificar se há políticas select bloqueando a leitura
SELECT 
  tablename,
  COUNT(*) as total_policies,
  COUNT(CASE WHEN cmd = 'SELECT' THEN 1 END) as select_policies
FROM pg_policies 
WHERE tablename = 'user_roles'
GROUP BY tablename;
