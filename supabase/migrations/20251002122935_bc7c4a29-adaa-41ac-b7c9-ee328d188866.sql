-- Create enum types
CREATE TYPE public.app_role AS ENUM ('admin', 'adopter', 'institution');
CREATE TYPE public.pet_size AS ENUM ('pequeno', 'medio', 'grande');
CREATE TYPE public.pet_energy AS ENUM ('baixa', 'media', 'alta');
CREATE TYPE public.pet_temperament AS ENUM ('calmo', 'brincalhao', 'protetor', 'independente', 'sociavel');
CREATE TYPE public.special_needs AS ENUM ('nenhuma', 'medicacao', 'dieta', 'mobilidade', 'comportamental');
CREATE TYPE public.home_type AS ENUM ('casa', 'apartamento', 'chacara', 'sitio');
CREATE TYPE public.lifestyle AS ENUM ('sedentario', 'moderado', 'ativo', 'muito-ativo');
CREATE TYPE public.experience_level AS ENUM ('nenhuma', 'basica', 'intermediaria', 'avancada');
CREATE TYPE public.application_status AS ENUM ('pending', 'approved', 'rejected', 'more-info-requested');
CREATE TYPE public.notification_type AS ENUM ('new_application', 'application_status', 'additional_info_request', 'additional_info_response', 'account_suspended', 'new_match');

-- Create profiles table
CREATE TABLE public.profiles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL UNIQUE,
  full_name TEXT NOT NULL,
  email TEXT NOT NULL,
  phone TEXT,
  avatar_url TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- Create user_roles table
CREATE TABLE public.user_roles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL,
  role app_role NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  UNIQUE(user_id, role)
);

-- Create institutions table
CREATE TABLE public.institutions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL UNIQUE,
  name TEXT NOT NULL,
  cnpj TEXT NOT NULL UNIQUE,
  address TEXT NOT NULL,
  city TEXT NOT NULL,
  state TEXT NOT NULL,
  phone TEXT NOT NULL,
  description TEXT,
  website TEXT,
  is_suspended BOOLEAN DEFAULT false,
  suspension_reason TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- Create adopters table (extended profile for adopters)
CREATE TABLE public.adopters (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL UNIQUE,
  home_type home_type NOT NULL,
  space_m2 INTEGER NOT NULL,
  has_yard BOOLEAN DEFAULT false,
  has_kids BOOLEAN DEFAULT false,
  has_other_pets BOOLEAN DEFAULT false,
  lifestyle lifestyle NOT NULL,
  hours_away_per_day INTEGER NOT NULL,
  budget INTEGER NOT NULL,
  experience_level experience_level NOT NULL,
  preferred_energy TEXT[] DEFAULT '{}',
  preferred_personality TEXT[] DEFAULT '{}',
  preferred_temperament TEXT[] DEFAULT '{}',
  is_suspended BOOLEAN DEFAULT false,
  suspension_reason TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- Create pets table
CREATE TABLE public.pets (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  institution_id UUID NOT NULL REFERENCES public.institutions(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  species TEXT NOT NULL,
  breed TEXT,
  age_years INTEGER NOT NULL,
  age_months INTEGER DEFAULT 0,
  size pet_size NOT NULL,
  energy pet_energy NOT NULL,
  temperament pet_temperament NOT NULL,
  personality TEXT[] DEFAULT '{}',
  description TEXT,
  special_needs special_needs DEFAULT 'nenhuma',
  special_needs_description TEXT,
  good_with_kids BOOLEAN DEFAULT true,
  good_with_other_pets BOOLEAN DEFAULT true,
  requires_experience BOOLEAN DEFAULT false,
  adaptable_to_apartment BOOLEAN DEFAULT true,
  vaccinated BOOLEAN DEFAULT true,
  neutered BOOLEAN DEFAULT true,
  photos TEXT[] DEFAULT '{}',
  is_available BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- Create applications table
CREATE TABLE public.applications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  pet_id UUID NOT NULL REFERENCES public.pets(id) ON DELETE CASCADE,
  adopter_id UUID NOT NULL REFERENCES public.adopters(id) ON DELETE CASCADE,
  status application_status DEFAULT 'pending',
  motivation TEXT NOT NULL,
  additional_info TEXT,
  additional_questions JSONB,
  compatibility_score INTEGER,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  UNIQUE(pet_id, adopter_id)
);

-- Create matches table (AI-generated matches)
CREATE TABLE public.matches (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  pet_id UUID NOT NULL REFERENCES public.pets(id) ON DELETE CASCADE,
  adopter_id UUID NOT NULL REFERENCES public.adopters(id) ON DELETE CASCADE,
  compatibility_score INTEGER NOT NULL,
  ai_analysis TEXT,
  factors JSONB,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  UNIQUE(pet_id, adopter_id)
);

-- Create notifications table
CREATE TABLE public.notifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL,
  type notification_type NOT NULL,
  title TEXT NOT NULL,
  message TEXT NOT NULL,
  related_id UUID,
  is_read BOOLEAN DEFAULT false,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- Enable RLS on all tables
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.institutions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.adopters ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.pets ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.applications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.matches ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;

-- Create security definer function to check roles
CREATE OR REPLACE FUNCTION public.has_role(_user_id UUID, _role app_role)
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.user_roles
    WHERE user_id = _user_id AND role = _role
  )
$$;

-- RLS Policies for profiles
CREATE POLICY "Users can view all profiles"
  ON public.profiles FOR SELECT
  USING (true);

CREATE POLICY "Users can update own profile"
  ON public.profiles FOR UPDATE
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own profile"
  ON public.profiles FOR INSERT
  WITH CHECK (auth.uid() = user_id);

-- RLS Policies for user_roles
CREATE POLICY "Users can view own roles"
  ON public.user_roles FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Admins can manage all roles"
  ON public.user_roles FOR ALL
  USING (public.has_role(auth.uid(), 'admin'));

-- RLS Policies for institutions
CREATE POLICY "Anyone can view non-suspended institutions"
  ON public.institutions FOR SELECT
  USING (is_suspended = false OR auth.uid() = user_id);

CREATE POLICY "Institutions can update own data"
  ON public.institutions FOR UPDATE
  USING (auth.uid() = user_id);

CREATE POLICY "Institutions can insert own data"
  ON public.institutions FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Admins can suspend institutions"
  ON public.institutions FOR UPDATE
  USING (public.has_role(auth.uid(), 'admin'));

-- RLS Policies for adopters
CREATE POLICY "Institutions can view adopters who applied"
  ON public.adopters FOR SELECT
  USING (
    public.has_role(auth.uid(), 'institution') AND EXISTS (
      SELECT 1 FROM public.applications a
      JOIN public.pets p ON p.id = a.pet_id
      JOIN public.institutions i ON i.id = p.institution_id
      WHERE i.user_id = auth.uid() AND a.adopter_id = public.adopters.id
    )
    OR auth.uid() = user_id
  );

CREATE POLICY "Adopters can update own data"
  ON public.adopters FOR UPDATE
  USING (auth.uid() = user_id);

CREATE POLICY "Adopters can insert own data"
  ON public.adopters FOR INSERT
  WITH CHECK (auth.uid() = user_id);

-- RLS Policies for pets
CREATE POLICY "Anyone can view available pets"
  ON public.pets FOR SELECT
  USING (is_available = true OR EXISTS (
    SELECT 1 FROM public.institutions i
    WHERE i.id = pets.institution_id AND i.user_id = auth.uid()
  ));

CREATE POLICY "Institutions can manage own pets"
  ON public.pets FOR ALL
  USING (EXISTS (
    SELECT 1 FROM public.institutions i
    WHERE i.id = pets.institution_id AND i.user_id = auth.uid()
  ));

-- RLS Policies for applications
CREATE POLICY "Adopters can view own applications"
  ON public.applications FOR SELECT
  USING (EXISTS (
    SELECT 1 FROM public.adopters a
    WHERE a.id = applications.adopter_id AND a.user_id = auth.uid()
  ));

CREATE POLICY "Institutions can view applications for their pets"
  ON public.applications FOR SELECT
  USING (EXISTS (
    SELECT 1 FROM public.pets p
    JOIN public.institutions i ON i.id = p.institution_id
    WHERE p.id = applications.pet_id AND i.user_id = auth.uid()
  ));

CREATE POLICY "Adopters can create applications"
  ON public.applications FOR INSERT
  WITH CHECK (EXISTS (
    SELECT 1 FROM public.adopters a
    WHERE a.id = adopter_id AND a.user_id = auth.uid()
  ));

CREATE POLICY "Institutions can update applications for their pets"
  ON public.applications FOR UPDATE
  USING (EXISTS (
    SELECT 1 FROM public.pets p
    JOIN public.institutions i ON i.id = p.institution_id
    WHERE p.id = applications.pet_id AND i.user_id = auth.uid()
  ));

-- RLS Policies for matches
CREATE POLICY "Adopters can view own matches"
  ON public.matches FOR SELECT
  USING (EXISTS (
    SELECT 1 FROM public.adopters a
    WHERE a.id = matches.adopter_id AND a.user_id = auth.uid()
  ));

CREATE POLICY "System can insert matches"
  ON public.matches FOR INSERT
  WITH CHECK (true);

-- RLS Policies for notifications
CREATE POLICY "Users can view own notifications"
  ON public.notifications FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can update own notifications"
  ON public.notifications FOR UPDATE
  USING (auth.uid() = user_id);

CREATE POLICY "System can insert notifications"
  ON public.notifications FOR INSERT
  WITH CHECK (true);

-- Create function to update updated_at timestamp
CREATE OR REPLACE FUNCTION public.handle_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create triggers for updated_at
CREATE TRIGGER set_updated_at_profiles
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

CREATE TRIGGER set_updated_at_institutions
  BEFORE UPDATE ON public.institutions
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

CREATE TRIGGER set_updated_at_adopters
  BEFORE UPDATE ON public.adopters
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

CREATE TRIGGER set_updated_at_pets
  BEFORE UPDATE ON public.pets
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

CREATE TRIGGER set_updated_at_applications
  BEFORE UPDATE ON public.applications
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

-- Create notification triggers
CREATE OR REPLACE FUNCTION public.notify_new_application()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.notifications (user_id, type, title, message, related_id)
  SELECT i.user_id, 'new_application', 'Nova Candidatura', 
         'Você recebeu uma nova candidatura para ' || p.name, NEW.id
  FROM public.pets p
  JOIN public.institutions i ON i.id = p.institution_id
  WHERE p.id = NEW.pet_id;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER trigger_notify_new_application
  AFTER INSERT ON public.applications
  FOR EACH ROW EXECUTE FUNCTION public.notify_new_application();

CREATE OR REPLACE FUNCTION public.notify_application_status_change()
RETURNS TRIGGER AS $$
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
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER trigger_notify_application_status
  AFTER UPDATE ON public.applications
  FOR EACH ROW EXECUTE FUNCTION public.notify_application_status_change();

CREATE OR REPLACE FUNCTION public.notify_additional_info_response()
RETURNS TRIGGER AS $$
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
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER trigger_notify_info_response
  AFTER UPDATE ON public.applications
  FOR EACH ROW EXECUTE FUNCTION public.notify_additional_info_response();

-- Create indexes for better performance
CREATE INDEX idx_profiles_user_id ON public.profiles(user_id);
CREATE INDEX idx_user_roles_user_id ON public.user_roles(user_id);
CREATE INDEX idx_institutions_user_id ON public.institutions(user_id);
CREATE INDEX idx_adopters_user_id ON public.adopters(user_id);
CREATE INDEX idx_pets_institution_id ON public.pets(institution_id);
CREATE INDEX idx_pets_is_available ON public.pets(is_available);
CREATE INDEX idx_applications_pet_id ON public.applications(pet_id);
CREATE INDEX idx_applications_adopter_id ON public.applications(adopter_id);
CREATE INDEX idx_matches_pet_id ON public.matches(pet_id);
CREATE INDEX idx_matches_adopter_id ON public.matches(adopter_id);
CREATE INDEX idx_notifications_user_id ON public.notifications(user_id);
CREATE INDEX idx_notifications_is_read ON public.notifications(is_read);