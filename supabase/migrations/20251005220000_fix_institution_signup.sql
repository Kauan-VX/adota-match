-- Migration: Adicionar função para criar usuário de instituição completo
-- Arquivo: 20251005220000_fix_institution_signup.sql

-- Função para criar um usuário de instituição completo (profile + role + institution)
CREATE OR REPLACE FUNCTION public.create_complete_institution_user(
  p_user_id UUID,
  p_name TEXT,
  p_email TEXT,
  p_phone TEXT DEFAULT NULL,
  p_cnpj TEXT DEFAULT NULL,
  p_cep TEXT DEFAULT NULL,
  p_street TEXT DEFAULT NULL,
  p_number TEXT DEFAULT NULL,
  p_complement TEXT DEFAULT NULL,
  p_neighborhood TEXT DEFAULT NULL,
  p_city TEXT DEFAULT NULL,
  p_state TEXT DEFAULT NULL,
  p_description TEXT DEFAULT NULL
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  result jsonb := '{}';
  profile_created boolean := false;
  role_created boolean := false;
  institution_created boolean := false;
  full_address text;
BEGIN
  -- Construir endereço completo
  full_address := CONCAT(
    COALESCE(p_street, ''), 
    CASE WHEN p_number IS NOT NULL THEN ', ' || p_number ELSE '' END,
    CASE WHEN p_complement IS NOT NULL THEN ', ' || p_complement ELSE '' END,
    CASE WHEN p_neighborhood IS NOT NULL THEN ' - ' || p_neighborhood ELSE '' END
  );

  -- 1. Criar ou atualizar profile
  INSERT INTO public.profiles (user_id, full_name, email, phone)
  VALUES (p_user_id, p_name, p_email, p_phone)
  ON CONFLICT (user_id) 
  DO UPDATE SET 
    full_name = EXCLUDED.full_name,
    email = EXCLUDED.email,
    phone = EXCLUDED.phone,
    updated_at = now();
  
  profile_created := true;

  -- 2. Criar role de instituição
  INSERT INTO public.user_roles (user_id, role)
  VALUES (p_user_id, 'institution')
  ON CONFLICT (user_id) 
  DO UPDATE SET role = 'institution';
  
  role_created := true;

  -- 3. Criar instituição (apenas se os dados mínimos estiverem presentes)
  IF p_cnpj IS NOT NULL AND p_city IS NOT NULL AND p_state IS NOT NULL THEN
    INSERT INTO public.institutions (
      user_id, name, cnpj, phone, cep, street, number, complement,
      neighborhood, city, state, address, description
    )
    VALUES (
      p_user_id, p_name, p_cnpj, p_phone, p_cep, p_street, p_number, 
      p_complement, p_neighborhood, p_city, p_state, full_address, p_description
    )
    ON CONFLICT (user_id) 
    DO UPDATE SET 
      name = EXCLUDED.name,
      cnpj = EXCLUDED.cnpj,
      phone = EXCLUDED.phone,
      cep = EXCLUDED.cep,
      street = EXCLUDED.street,
      number = EXCLUDED.number,
      complement = EXCLUDED.complement,
      neighborhood = EXCLUDED.neighborhood,
      city = EXCLUDED.city,
      state = EXCLUDED.state,
      address = EXCLUDED.address,
      description = EXCLUDED.description,
      updated_at = now();
    
    institution_created := true;
  END IF;

  -- Retornar resultado
  result := jsonb_build_object(
    'success', true,
    'profile_created', profile_created,
    'role_created', role_created,
    'institution_created', institution_created,
    'user_id', p_user_id
  );

  RETURN result;

EXCEPTION WHEN OTHERS THEN
  -- Em caso de erro, retornar detalhes
  RETURN jsonb_build_object(
    'success', false,
    'error', SQLERRM,
    'profile_created', profile_created,
    'role_created', role_created,
    'institution_created', institution_created
  );
END;
$$;

-- Política RLS para a função
ALTER FUNCTION public.create_complete_institution_user(UUID, TEXT, TEXT, TEXT, TEXT, TEXT, TEXT, TEXT, TEXT, TEXT, TEXT, TEXT, TEXT) OWNER TO postgres;

-- Garantir que usuários autenticados possam usar a função para seus próprios dados
GRANT EXECUTE ON FUNCTION public.create_complete_institution_user(UUID, TEXT, TEXT, TEXT, TEXT, TEXT, TEXT, TEXT, TEXT, TEXT, TEXT, TEXT, TEXT) TO authenticated;

-- Função helper para verificar se um usuário está completo como instituição
CREATE OR REPLACE FUNCTION public.is_institution_user_complete(p_user_id UUID)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  profile_exists boolean := false;
  role_exists boolean := false;
  institution_exists boolean := false;
  result jsonb;
BEGIN
  -- Verificar se profile existe
  SELECT EXISTS(SELECT 1 FROM public.profiles WHERE user_id = p_user_id) INTO profile_exists;
  
  -- Verificar se role existe
  SELECT EXISTS(SELECT 1 FROM public.user_roles WHERE user_id = p_user_id AND role = 'institution') INTO role_exists;
  
  -- Verificar se instituição existe
  SELECT EXISTS(SELECT 1 FROM public.institutions WHERE user_id = p_user_id) INTO institution_exists;
  
  result := jsonb_build_object(
    'user_id', p_user_id,
    'is_complete', (profile_exists AND role_exists AND institution_exists),
    'profile_exists', profile_exists,
    'role_exists', role_exists,
    'institution_exists', institution_exists
  );
  
  RETURN result;
END;
$$;

-- Política RLS para a função de verificação
ALTER FUNCTION public.is_institution_user_complete(UUID) OWNER TO postgres;
GRANT EXECUTE ON FUNCTION public.is_institution_user_complete(UUID) TO authenticated;