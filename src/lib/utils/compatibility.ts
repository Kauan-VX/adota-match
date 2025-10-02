import { Pet, AdopterProfile } from '@/types';

interface CompatibilityFactors {
  space: number;
  energy: number;
  personality: number;
  time: number;
  budget: number;
}

export function calculateCompatibility(
  pet: Pet,
  adopter: AdopterProfile
): { score: number; factors: CompatibilityFactors } {
  const factors: CompatibilityFactors = {
    space: 0,
    energy: 0,
    personality: 0,
    time: 0,
    budget: 0,
  };

  // Space compatibility (0-100) - considera quintal e tipo de moradia
  const spaceRequirements = {
    pequeno: 30,
    medio: 60,
    grande: 100,
  };
  let requiredSpace = spaceRequirements[pet.size];
  if (adopter.hasYard) requiredSpace *= 0.7; // Quintal reduz necessidade de espaço interno
  if (!pet.adaptableToApartment && adopter.homeType === 'apartamento') {
    factors.space = Math.min(50, (adopter.spaceM2 / requiredSpace) * 100); // Penaliza se não se adapta
  } else {
    factors.space = Math.min(100, (adopter.spaceM2 / requiredSpace) * 100);
  }

  // Energy compatibility (0-100) - considera lifestyle do adotante
  const energyMatch = {
    baixa: { baixa: 100, media: 70, alta: 40 },
    media: { baixa: 60, media: 100, alta: 60 },
    alta: { baixa: 30, media: 70, alta: 100 },
  };
  const preferredEnergies = adopter.preferences.energy;
  const energyScores = preferredEnergies.map((e) => energyMatch[pet.energy][e]);
  factors.energy = Math.max(...energyScores);
  
  // Bonus por lifestyle compatível
  const lifestyleBonus = {
    sedentario: { baixa: 10, media: 0, alta: -10 },
    moderado: { baixa: 5, media: 10, alta: 5 },
    ativo: { baixa: 0, media: 5, alta: 10 },
    'muito-ativo': { baixa: -10, media: 0, alta: 15 },
  };
  factors.energy = Math.max(0, Math.min(100, factors.energy + lifestyleBonus[adopter.lifestyle][pet.energy]));

  // Personality & Temperament compatibility (0-100)
  const commonPersonalities = pet.personality.filter((p) =>
    adopter.preferences.personality.includes(p)
  );
  let personalityScore = (commonPersonalities.length / Math.max(pet.personality.length, 1)) * 100;
  
  // Considera temperamento
  if (adopter.preferences.temperament.includes(pet.temperament)) {
    personalityScore = Math.min(100, personalityScore + 15);
  }
  factors.personality = personalityScore;

  // Time availability compatibility (0-100)
  const timeRequirements = {
    baixa: 4,
    media: 6,
    alta: 8,
  };
  const requiredTime = timeRequirements[pet.energy];
  const availableTime = 24 - adopter.hoursAwayPerDay;
  factors.time = Math.min(100, (availableTime / requiredTime) * 100);

  // Budget compatibility (0-100) - considera necessidades especiais
  const budgetRequirements = {
    pequeno: 200,
    medio: 400,
    grande: 600,
  };
  let requiredBudget = budgetRequirements[pet.size];
  if (pet.specialNeeds !== 'nenhuma') requiredBudget *= 1.5; // Necessidades especiais aumentam custo
  factors.budget = Math.min(100, (adopter.budget / requiredBudget) * 100);

  // Penalidades por incompatibilidades críticas
  let penalties = 0;
  if (pet.goodWithKids === false && adopter.hasKids) penalties += 20;
  if (pet.goodWithOtherPets === false && adopter.hasOtherPets) penalties += 15;
  if (pet.requiresExperience && adopter.experienceLevel === 'nenhuma') penalties += 15;

  // Weighted average (space: 25%, energy: 20%, personality: 25%, time: 20%, budget: 10%)
  let score = Math.round(
    factors.space * 0.25 +
      factors.energy * 0.2 +
      factors.personality * 0.25 +
      factors.time * 0.2 +
      factors.budget * 0.1
  );

  // Aplica penalidades
  score = Math.max(0, score - penalties);

  return { score, factors };
}

export function getCompatibilityColor(score: number): string {
  if (score >= 80) return 'success';
  if (score >= 60) return 'warning';
  return 'destructive';
}

export function getCompatibilityLabel(score: number): string {
  if (score >= 90) return 'Excelente Match';
  if (score >= 80) return 'Ótimo Match';
  if (score >= 70) return 'Bom Match';
  if (score >= 60) return 'Match Razoável';
  return 'Match Baixo';
}
