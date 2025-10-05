-- Add foreign key constraints for better data integrity and relationships

-- Add foreign key from adopters to profiles
ALTER TABLE public.adopters 
ADD CONSTRAINT fk_adopters_profiles 
FOREIGN KEY (user_id) REFERENCES public.profiles(user_id) ON DELETE CASCADE;

-- Add foreign key from institutions to profiles
ALTER TABLE public.institutions 
ADD CONSTRAINT fk_institutions_profiles 
FOREIGN KEY (user_id) REFERENCES public.profiles(user_id) ON DELETE CASCADE;

-- Add index for better performance on the foreign key columns
CREATE INDEX IF NOT EXISTS idx_adopters_user_id ON public.adopters(user_id);
CREATE INDEX IF NOT EXISTS idx_institutions_user_id ON public.institutions(user_id);