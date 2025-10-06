-- Inserir role de instituição para usuário que não tem role
INSERT INTO user_roles (user_id, role) 
VALUES ('33ba055d-963c-48f0-a78a-f85e6d0a1e6e', 'institution')
ON CONFLICT (user_id) DO UPDATE SET role = 'institution';

-- Verificar se a role foi criada
SELECT * FROM user_roles WHERE user_id = '33ba055d-963c-48f0-a78a-f85e6d0a1e6e';