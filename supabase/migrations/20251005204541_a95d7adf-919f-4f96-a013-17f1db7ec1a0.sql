-- Drop the overly permissive policy that allows anyone to view all profiles
DROP POLICY IF EXISTS "Users can view all profiles" ON public.profiles;

-- Create a new secure policy that restricts profile access
-- Users can view their own profile, and institutions can view profiles of adopters who applied to their pets
CREATE POLICY "Users can view own profile and institutions can view applicant profiles" 
ON public.profiles 
FOR SELECT 
USING (
  auth.uid() = user_id 
  OR EXISTS (
    SELECT 1
    FROM public.adopters a
    WHERE a.user_id = profiles.user_id
      AND public.can_institution_view_adopter(auth.uid(), a.id)
  )
);