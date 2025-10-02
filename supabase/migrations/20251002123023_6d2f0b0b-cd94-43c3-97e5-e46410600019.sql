-- Fix security warnings by setting search_path on all trigger functions

CREATE OR REPLACE FUNCTION public.handle_updated_at()
RETURNS TRIGGER 
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

CREATE OR REPLACE FUNCTION public.notify_new_application()
RETURNS TRIGGER 
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.notifications (user_id, type, title, message, related_id)
  SELECT i.user_id, 'new_application', 'Nova Candidatura', 
         'Você recebeu uma nova candidatura para ' || p.name, NEW.id
  FROM public.pets p
  JOIN public.institutions i ON i.id = p.institution_id
  WHERE p.id = NEW.pet_id;
  RETURN NEW;
END;
$$;

CREATE OR REPLACE FUNCTION public.notify_application_status_change()
RETURNS TRIGGER 
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF NEW.status != OLD.status THEN
    INSERT INTO public.notifications (user_id, type, title, message, related_id)
    SELECT a.user_id, 'application_status',
           CASE 
             WHEN NEW.status = 'approved' THEN 'Candidatura Aprovada!'
             WHEN NEW.status = 'rejected' THEN 'Candidatura Recusada'
             WHEN NEW.status = 'more-info-requested' THEN 'Informações Adicionais Solicitadas'
             ELSE 'Status Atualizado'
           END,
           CASE 
             WHEN NEW.status = 'approved' THEN 'Parabéns! Sua candidatura foi aprovada.'
             WHEN NEW.status = 'rejected' THEN 'Infelizmente sua candidatura não foi aprovada.'
             WHEN NEW.status = 'more-info-requested' THEN 'A instituição solicitou mais informações sobre sua candidatura.'
             ELSE 'O status da sua candidatura foi atualizado.'
           END,
           NEW.id
    FROM public.adopters a
    WHERE a.id = NEW.adopter_id;
  END IF;
  RETURN NEW;
END;
$$;

CREATE OR REPLACE FUNCTION public.notify_additional_info_response()
RETURNS TRIGGER 
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF NEW.additional_info IS DISTINCT FROM OLD.additional_info AND NEW.additional_info IS NOT NULL THEN
    INSERT INTO public.notifications (user_id, type, title, message, related_id)
    SELECT i.user_id, 'additional_info_response', 'Resposta Recebida',
           'O adotante respondeu às suas perguntas.', NEW.id
    FROM public.pets p
    JOIN public.institutions i ON i.id = p.institution_id
    WHERE p.id = NEW.pet_id;
  END IF;
  RETURN NEW;
END;
$$;