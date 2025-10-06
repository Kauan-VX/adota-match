-- Criar registro de instituição para o usuário que tem role mas não tem instituição
INSERT INTO institutions (
  user_id, 
  name, 
  cnpj, 
  phone, 
  cep, 
  street, 
  number, 
  neighborhood, 
  city, 
  state, 
  address,
  created_at
) VALUES (
  '33ba055d-963c-48f0-a78a-f85e6d0a1e6e',
  'Patinhas Felizes', -- Nome da instituição (você pode alterar)
  '12.345.678/0001-90', -- CNPJ fictício (você pode alterar)
  '(21) 96742-3852', -- Telefone do user metadata
  '20000-000', -- CEP fictício
  'Rua Exemplo', -- Rua fictícia
  '123', -- Número fictício
  'Centro', -- Bairro fictício
  'Rio de Janeiro', -- Cidade fictícia
  'RJ', -- Estado fictício
  'Rua Exemplo, 123 - Centro', -- Endereço completo
  NOW()
);

-- Verificar se foi criado
SELECT * FROM institutions WHERE user_id = '33ba055d-963c-48f0-a78a-f85e6d0a1e6e';