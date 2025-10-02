-- Drop the existing problematic policy
DROP POLICY IF EXISTS "Institutions can view adopters who applied" ON public.adopters;

-- Create a security definer function to check if an institution can view an adopter
CREATE OR REPLACE FUNCTION public.can_institution_view_adopter(_user_id uuid, _adopter_id uuid)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM applications a
    JOIN pets p ON p.id = a.pet_id
    JOIN institutions i ON i.id = p.institution_id
    WHERE i.user_id = _user_id 
      AND a.adopter_id = _adopter_id
  )
$$;

-- Create new policy using the security definer function
CREATE POLICY "Institutions can view adopters who applied" 
ON public.adopters
FOR SELECT 
USING (
  public.can_institution_view_adopter(auth.uid(), id) 
  OR auth.uid() = user_id
);