-- Inserir role para usuário existente que não tem role
INSERT INTO user_roles (user_id, role) 
VALUES ('b18afbab-6c56-44cf-80ce-a55cdc3c3129', 'adopter')
ON CONFLICT (user_id) DO UPDATE SET role = 'adopter';

-- Verificar se a role foi criada
SELECT * FROM user_roles WHERE user_id = 'b18afbab-6c56-44cf-80ce-a55cdc3c3129';