export type PetSize = 'pequeno' | 'medio' | 'grande';
export type PetEnergy = 'baixa' | 'media' | 'alta';
export type PetPersonality = 'calmo' | 'brincalhao' | 'independente' | 'afetuoso' | 'protetor' | 'sociavel';
export type ApplicationStatus = 'aguardando' | 'aprovado' | 'recusado' | 'mais-info';
export type PetSpecialNeeds = 'nenhuma' | 'medicacao' | 'dieta-especial' | 'mobilidade-reduzida' | 'cuidados-especiais';
export type PetTemperament = 'docil' | 'timido' | 'alerta' | 'dominante' | 'submisso';

export interface Pet {
  id: string;
  name: string;
  age: number;
  size: PetSize;
  energy: PetEnergy;
  personality: PetPersonality[];
  temperament: PetTemperament;
  breed?: string;
  description: string;
  city: string;
  photos: string[];
  institutionId: string;
  institutionName: string;
  castrated: boolean;
  vaccinated: boolean;
  specialNeeds: PetSpecialNeeds;
  goodWithKids: boolean;
  goodWithOtherPets: boolean;
  adaptableToApartment: boolean;
  requiresExperience: boolean;
  createdAt: string;
}

export interface AdopterProfile {
  id: string;
  name: string;
  email: string;
  phone?: string;
  avatar?: string;
  homeType: 'apartamento' | 'casa' | 'sitio';
  spaceM2: number;
  hasYard: boolean;
  hoursAwayPerDay: number;
  hasKids: boolean;
  kidsAges?: string;
  hasElderly: boolean;
  hasOtherPets: boolean;
  otherPetsDescription?: string;
  allergies: boolean;
  budget: number;
  preferences: {
    size: PetSize[];
    energy: PetEnergy[];
    personality: PetPersonality[];
    temperament: PetTemperament[];
  };
  location: string;
  experienceLevel: 'nenhuma' | 'basica' | 'intermediaria' | 'avancada';
  lifestyle: 'sedentario' | 'moderado' | 'ativo' | 'muito-ativo';
  createdAt: string;
}

export interface Institution {
  id: string;
  name: string;
  cnpj: string;
  email: string;
  phone: string;
  address: string;
  cep: string;
  street: string;
  number: string;
  complement?: string;
  neighborhood: string;
  city: string;
  state: string;
  description: string;
  policies: string;
  avatar?: string;
  createdAt: string;
}

export interface Match {
  id: string;
  petId: string;
  adopterId: string;
  compatibility: number;
  factors: {
    space: number;
    energy: number;
    personality: number;
    time: number;
    budget: number;
  };
  createdAt: string;
}

export interface Application {
  id: string;
  petId: string;
  pet: Pet;
  adopterId: string;
  adopter: AdopterProfile;
  institutionId: string;
  status: ApplicationStatus;
  compatibility: number;
  message: string;
  createdAt: string;
  updatedAt: string;
}
