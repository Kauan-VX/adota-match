-- Migration: Create breeds table and update pets table
-- Description: Adds structured breed information with historical traits and updates pets to use breed_id

-- Create breeds table
CREATE TABLE IF NOT EXISTS public.breeds (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(100) NOT NULL,
  species VARCHAR(20) NOT NULL CHECK (species IN ('dog', 'cat', 'other')),
  description TEXT,
  
  -- Historical and behavioral traits
  historical_purpose TEXT, -- e.g., "Hunting", "Herding", "Companion"
  temperament_traits TEXT[], -- e.g., ["friendly", "alert", "protective"]
  energy_level VARCHAR(20) CHECK (energy_level IN ('baixa', 'media', 'alta')),
  size_category VARCHAR(20) CHECK (size_category IN ('pequeno', 'medio', 'grande')),
  
  -- Compatibility factors
  good_with_children BOOLEAN DEFAULT true,
  good_with_other_dogs BOOLEAN DEFAULT true,
  good_with_cats BOOLEAN DEFAULT true,
  apartment_friendly BOOLEAN DEFAULT true,
  
  -- Care requirements
  grooming_needs VARCHAR(20) CHECK (grooming_needs IN ('baixo', 'medio', 'alto')),
  shedding_level VARCHAR(20) CHECK (shedding_level IN ('baixo', 'medio', 'alto')),
  vocalization_level VARCHAR(20) CHECK (vocalization_level IN ('baixo', 'medio', 'alto')),
  exercise_needs VARCHAR(20) CHECK (exercise_needs IN ('baixo', 'medio', 'alto')),
  
  -- Experience and training
  training_difficulty VARCHAR(20) CHECK (training_difficulty IN ('facil', 'medio', 'dificil')),
  recommended_experience VARCHAR(20) CHECK (recommended_experience IN ('nenhuma', 'basica', 'intermediaria', 'avancada')),
  
  -- Health and lifespan
  common_health_issues TEXT[],
  average_lifespan_years INTEGER,
  
  -- Additional info
  fun_facts TEXT,
  care_tips TEXT,
  
  -- Meta
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create index for performance
CREATE INDEX IF NOT EXISTS idx_breeds_species ON public.breeds(species);
CREATE INDEX IF NOT EXISTS idx_breeds_active ON public.breeds(is_active);
CREATE INDEX IF NOT EXISTS idx_breeds_name ON public.breeds(name);

-- Create unique constraint to prevent duplicate breeds
CREATE UNIQUE INDEX IF NOT EXISTS idx_breeds_unique_name_species ON public.breeds(name, species);

-- Add breed_id to pets table
ALTER TABLE public.pets 
  ADD COLUMN IF NOT EXISTS breed_id UUID REFERENCES public.breeds(id),
  ADD COLUMN IF NOT EXISTS socialization_level VARCHAR(20) CHECK (socialization_level IN ('baixo', 'medio', 'alto')),
  ADD COLUMN IF NOT EXISTS training_level VARCHAR(20) CHECK (training_level IN ('nenhum', 'basico', 'intermediario', 'avancado')),
  ADD COLUMN IF NOT EXISTS vocalization_level VARCHAR(20) CHECK (vocalization_level IN ('baixo', 'medio', 'alto')),
  ADD COLUMN IF NOT EXISTS shedding_level VARCHAR(20) CHECK (shedding_level IN ('baixo', 'medio', 'alto')),
  ADD COLUMN IF NOT EXISTS grooming_frequency VARCHAR(20) CHECK (grooming_frequency IN ('semanal', 'quinzenal', 'mensal'));

-- Create index on breed_id
CREATE INDEX IF NOT EXISTS idx_pets_breed_id ON public.pets(breed_id);

-- Insert common dog breeds with detailed information
INSERT INTO public.breeds (name, species, description, historical_purpose, temperament_traits, energy_level, size_category, 
  good_with_children, good_with_other_dogs, good_with_cats, apartment_friendly, grooming_needs, shedding_level, 
  vocalization_level, exercise_needs, training_difficulty, recommended_experience, average_lifespan_years, fun_facts, care_tips) 
VALUES 
  ('SRD (Sem Raça Definida)', 'dog', 'Cão de raça mista, único e especial', 'Companhia', 
   ARRAY['variado', 'adaptavel', 'unico'], 'media', 'medio', 
   true, true, true, true, 'medio', 'medio', 'medio', 'medio', 
   'medio', 'nenhuma', 12, 
   'Cada SRD é único! Costumam ser mais saudáveis devido à diversidade genética.',
   'Observe o comportamento individual. Avaliação comportamental é essencial.'),
   
  ('Labrador Retriever', 'dog', 'Cão amigável, inteligente e extremamente leal', 'Recuperação de caça', 
   ARRAY['amigavel', 'energetico', 'inteligente', 'gentil'], 'alta', 'grande', 
   true, true, true, false, 'medio', 'alto', 'medio', 'alto', 
   'facil', 'nenhuma', 12, 
   'Uma das raças mais populares do mundo. Excelentes cães de serviço e terapia.',
   'Necessita muito exercício diário. Tendência a obesidade, controle alimentação.'),
   
  ('Golden Retriever', 'dog', 'Gentil, confiável e dedicado à família', 'Recuperação de caça', 
   ARRAY['gentil', 'amigavel', 'confiavel', 'inteligente'], 'alta', 'grande', 
   true, true, true, false, 'alto', 'alto', 'baixo', 'alto', 
   'facil', 'nenhuma', 11, 
   'Extremamente pacientes com crianças. Ótimos para terapia.',
   'Escovação regular é essencial. Necessita exercício diário vigoroso.'),
   
  ('Pastor Alemão', 'dog', 'Inteligente, corajoso e protetor da família', 'Pastoreio e proteção', 
   ARRAY['inteligente', 'leal', 'protetor', 'confiante'], 'alta', 'grande', 
   true, true, false, false, 'medio', 'alto', 'alto', 'alto', 
   'medio', 'basica', 10, 
   'Segunda raça mais inteligente. Excelente cão policial e de busca.',
   'Necessita socialização precoce. Treinamento de obediência é fundamental.'),
   
  ('Poodle', 'dog', 'Inteligente, elegante e hipoalergênico', 'Companhia e caça aquática', 
   ARRAY['inteligente', 'ativo', 'treinavel', 'alegre'], 'media', 'medio', 
   true, true, true, true, 'alto', 'baixo', 'medio', 'medio', 
   'facil', 'nenhuma', 14, 
   'Não solta pelo, ótimo para alérgicos. Altamente inteligente.',
   'Tosa profissional regular necessária. Estimulação mental é importante.'),
   
  ('Bulldog Francês', 'dog', 'Afetuoso, adaptável e brincalhão', 'Companhia', 
   ARRAY['afetuoso', 'paciente', 'sociavel', 'alegre'], 'baixa', 'pequeno', 
   true, true, true, true, 'baixo', 'medio', 'baixo', 'baixo', 
   'medio', 'nenhuma', 11, 
   'Perfeito para apartamentos. Não tolera calor extremo.',
   'Cuidado com exercícios em dias quentes. Limpeza de rugas facial diária.'),
   
  ('Beagle', 'dog', 'Curioso, amigável e determinado', 'Caça de coelhos', 
   ARRAY['curioso', 'amigavel', 'determinado', 'alegre'], 'alta', 'medio', 
   true, true, true, true, 'baixo', 'medio', 'alto', 'alto', 
   'medio', 'basica', 13, 
   'Excelente olfato. Tendem a seguir cheiros e se perder.',
   'Cerca alta é essencial. Treinamento de recall importante. Vocaliza bastante.'),
   
  ('Yorkshire Terrier', 'dog', 'Corajoso, afetuoso e cheio de energia', 'Caça de ratos', 
   ARRAY['corajoso', 'afetuoso', 'ativo', 'alerta'], 'media', 'pequeno', 
   false, false, false, true, 'alto', 'baixo', 'alto', 'medio', 
   'medio', 'nenhuma', 14, 
   'Pequeno mas destemido. Pelo hipoalergênico.',
   'Escovação diária necessária. Cuidado com crianças pequenas. Socialização importante.'),
   
  ('Shih Tzu', 'dog', 'Afetuoso, alegre e adaptável', 'Companhia da realeza chinesa', 
   ARRAY['afetuoso', 'alegre', 'confiante', 'sociavel'], 'baixa', 'pequeno', 
   true, true, true, true, 'alto', 'medio', 'baixo', 'baixo', 
   'medio', 'nenhuma', 13, 
   'Criado para ser companheiro. Adora atenção.',
   'Tosa regular necessária. Limpeza dos olhos diária. Ótimo para idosos.'),
   
  ('Border Collie', 'dog', 'Extremamente inteligente e energético', 'Pastoreio de ovelhas', 
   ARRAY['inteligente', 'energetico', 'focado', 'trabalhador'], 'alta', 'medio', 
   true, true, false, false, 'medio', 'medio', 'medio', 'alto', 
   'facil', 'intermediaria', 13, 
   'Raça mais inteligente. Necessita trabalho mental.',
   'Mínimo 2h de exercício/dia. Estimulação mental essencial. Não para iniciantes.'),
   
  ('Chihuahua', 'dog', 'Alerta, devotado e confiante', 'Companhia', 
   ARRAY['alerta', 'leal', 'corajoso', 'vivaz'], 'media', 'pequeno', 
   false, false, false, true, 'baixo', 'baixo', 'alto', 'baixo', 
   'medio', 'nenhuma', 16, 
   'Menor raça de cão. Friorento.',
   'Sensível ao frio. Socialização essencial. Cuidado com crianças pequenas.');

-- Insert common cat breeds
INSERT INTO public.breeds (name, species, description, historical_purpose, temperament_traits, energy_level, size_category,
  good_with_children, good_with_other_dogs, good_with_cats, apartment_friendly, grooming_needs, shedding_level,
  vocalization_level, exercise_needs, training_difficulty, recommended_experience, average_lifespan_years, fun_facts, care_tips)
VALUES
  ('SRD (Sem Raça Definida)', 'cat', 'Gato de raça mista, único e especial', 'Companhia e controle de pragas',
   ARRAY['variado', 'adaptavel', 'unico'], 'media', 'medio',
   true, true, true, true, 'medio', 'medio', 'medio', 'medio',
   'medio', 'nenhuma', 15,
   'Cada SRD é único! Costumam ser resilientes e saudáveis.',
   'Observar comportamento individual. Enriquecimento ambiental importante.'),
   
  ('Siamês', 'cat', 'Vocal, social e extremamente inteligente', 'Companhia e guardião de templos',
   ARRAY['vocal', 'social', 'inteligente', 'afetuoso'], 'alta', 'medio',
   true, false, true, true, 'baixo', 'baixo', 'alto', 'medio',
   'medio', 'nenhuma', 15,
   'Extremamente vocal, conversa com tutores. Muito apegado.',
   'Necessita muita interação. Não gosta de ficar sozinho. Brincadeiras diárias.'),
   
  ('Persa', 'cat', 'Calmo, dócil e companheiro tranquilo', 'Companhia',
   ARRAY['calmo', 'docil', 'afetuoso', 'tranquilo'], 'baixa', 'medio',
   true, true, true, true, 'alto', 'alto', 'baixo', 'baixo',
   'medio', 'nenhuma', 14,
   'Pelagem luxuosa. Personalidade tranquila.',
   'Escovação diária obrigatória. Limpeza facial regular. Propenso a problemas renais.'),
   
  ('Maine Coon', 'cat', 'Gentil gigante, sociável e brincalhão', 'Caça de ratos',
   ARRAY['gentil', 'sociavel', 'inteligente', 'brincalhao'], 'media', 'grande',
   true, true, true, true, 'medio', 'alto', 'baixo', 'medio',
   'facil', 'nenhuma', 13,
   'Uma das maiores raças de gato. Adora água.',
   'Escovação 2-3x por semana. Precisa de espaço vertical. Cresce até 4 anos.'),
   
  ('Bengal', 'cat', 'Energético, atlético e aventureiro', 'Companhia exótica',
   ARRAY['energetico', 'atletico', 'curioso', 'inteligente'], 'alta', 'medio',
   true, false, false, false, 'baixo', 'baixo', 'alto', 'alto',
   'medio', 'intermediaria', 14,
   'Aparência selvagem. Adora água e brincar.',
   'Necessita muito espaço e estímulo. Enriquecimento essencial. Não para iniciantes.')
ON CONFLICT (name, species) DO NOTHING;

-- Add RLS policies for breeds table
ALTER TABLE public.breeds ENABLE ROW LEVEL SECURITY;

-- Everyone can read active breeds
CREATE POLICY "Anyone can view active breeds"
  ON public.breeds FOR SELECT
  USING (is_active = true);

-- Only admins can modify breeds (you'll need to set up admin role)
CREATE POLICY "Admins can manage breeds"
  ON public.breeds FOR ALL
  USING (
    EXISTS (
      SELECT 1 FROM auth.users
      WHERE auth.uid() = id
      AND raw_user_meta_data->>'role' = 'admin'
    )
  );

-- Update function for updated_at
CREATE OR REPLACE FUNCTION update_breeds_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_breeds_timestamp
  BEFORE UPDATE ON public.breeds
  FOR EACH ROW
  EXECUTE FUNCTION update_breeds_updated_at();

-- Add comments
COMMENT ON TABLE public.breeds IS 'Structured breed information with historical traits and compatibility data';
COMMENT ON COLUMN public.breeds.historical_purpose IS 'Original purpose the breed was developed for';
COMMENT ON COLUMN public.breeds.temperament_traits IS 'Array of characteristic temperament traits';
COMMENT ON COLUMN public.breeds.recommended_experience IS 'Recommended experience level for adopters';
