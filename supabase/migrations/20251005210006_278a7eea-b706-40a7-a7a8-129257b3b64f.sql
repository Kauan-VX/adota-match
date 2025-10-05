-- First, delete duplicate adopter role for users who have institution role
DELETE FROM user_roles 
WHERE user_id IN (
  SELECT user_id 
  FROM user_roles 
  WHERE role = 'institution'
) 
AND role = 'adopter';

-- Add unique constraint to prevent multiple roles per user
ALTER TABLE user_roles 
ADD CONSTRAINT user_roles_user_id_unique UNIQUE (user_id);