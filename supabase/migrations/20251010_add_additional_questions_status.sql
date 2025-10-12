-- Add status for additional questions in applications
ALTER TABLE public.applications 
ADD COLUMN IF NOT EXISTS additional_questions_requested BOOLEAN DEFAULT false,
ADD COLUMN IF NOT EXISTS additional_questions_answered BOOLEAN DEFAULT false,
ADD COLUMN IF NOT EXISTS additional_questions_requested_at TIMESTAMP WITH TIME ZONE;

-- Create index for better performance
CREATE INDEX IF NOT EXISTS idx_applications_additional_questions 
ON public.applications(additional_questions_requested, additional_questions_answered);

COMMENT ON COLUMN public.applications.additional_questions_requested IS 'Indica se a instituição solicitou informações adicionais';
COMMENT ON COLUMN public.applications.additional_questions_answered IS 'Indica se o adotante já respondeu as perguntas adicionais';
COMMENT ON COLUMN public.applications.additional_questions_requested_at IS 'Data/hora em que as perguntas foram solicitadas';
