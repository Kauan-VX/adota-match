-- Drop the overly permissive policy that allows anonymous access
DROP POLICY IF EXISTS "Anyone can view non-suspended institutions" ON public.institutions;

-- Create a new secure policy that requires authentication
-- This prevents data harvesting by competitors and malicious actors
CREATE POLICY "Authenticated users can view non-suspended institutions"
ON public.institutions
FOR SELECT
USING (
  -- Institution owners can always view their own data (even if suspended)
  auth.uid() = user_id
  -- Authenticated users can view non-suspended institutions
  OR (auth.uid() IS NOT NULL AND is_suspended = false)
);