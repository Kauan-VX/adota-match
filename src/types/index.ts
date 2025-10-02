export type PetSize = 'pequeno' | 'medio' | 'grande';
export type PetEnergy = 'baixa' | 'media' | 'alta';
export type PetPersonality = 'calmo' | 'brincalhao' | 'independente' | 'afetuoso' | 'protetor' | 'sociavel';
export type ApplicationStatus = 'aguardando' | 'aprovado' | 'recusado' | 'mais-info';

export interface Pet {
  id: string;
  name: string;
  age: number;
  size: PetSize;
  energy: PetEnergy;
  personality: PetPersonality[];
  breed?: string;
  description: string;
  city: string;
  photos: string[];
  institutionId: string;
  institutionName: string;
  createdAt: string;
}

export interface AdopterProfile {
  id: string;
  name: string;
  email: string;
  phone?: string;
  homeType: 'apartamento' | 'casa' | 'sitio';
  spaceM2: number;
  hoursAwayPerDay: number;
  hasKids: boolean;
  hasElderly: boolean;
  allergies: boolean;
  budget: number;
  preferences: {
    size: PetSize[];
    energy: PetEnergy[];
    personality: PetPersonality[];
  };
  location: string;
  createdAt: string;
}

export interface Institution {
  id: string;
  name: string;
  cnpj: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  description: string;
  policies: string;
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
