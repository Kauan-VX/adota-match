-- Verificar se o usuário da instituição tem registro na tabela institutions
SELECT * FROM institutions WHERE user_id = '33ba055d-963c-48f0-a78a-f85e6d0a1e6e';

-- Verificar se o usuário tem role de institution
SELECT * FROM user_roles WHERE user_id = '33ba055d-963c-48f0-a78a-f85e6d0a1e6e';

-- Se não houver instituição, precisamos criar ou verificar por que não foi criada