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

  // Space compatibility (0-100)
  const spaceRequirements = {
    pequeno: 30,
    medio: 60,
    grande: 100,
  };
  const requiredSpace = spaceRequirements[pet.size];
  factors.space = Math.min(100, (adopter.spaceM2 / requiredSpace) * 100);

  // Energy compatibility (0-100)
  const energyMatch = {
    baixa: { baixa: 100, media: 70, alta: 40 },
    media: { baixa: 60, media: 100, alta: 60 },
    alta: { baixa: 30, media: 70, alta: 100 },
  };
  const preferredEnergies = adopter.preferences.energy;
  const energyScores = preferredEnergies.map((e) => energyMatch[pet.energy][e]);
  factors.energy = Math.max(...energyScores);

  // Personality compatibility (0-100)
  const commonPersonalities = pet.personality.filter((p) =>
    adopter.preferences.personality.includes(p)
  );
  factors.personality = (commonPersonalities.length / pet.personality.length) * 100;

  // Time availability compatibility (0-100)
  const timeRequirements = {
    baixa: 4,
    media: 6,
    alta: 8,
  };
  const requiredTime = timeRequirements[pet.energy];
  const availableTime = 24 - adopter.hoursAwayPerDay;
  factors.time = Math.min(100, (availableTime / requiredTime) * 100);

  // Budget compatibility (0-100)
  const budgetRequirements = {
    pequeno: 200,
    medio: 400,
    grande: 600,
  };
  const requiredBudget = budgetRequirements[pet.size];
  factors.budget = Math.min(100, (adopter.budget / requiredBudget) * 100);

  // Weighted average (space: 25%, energy: 20%, personality: 25%, time: 20%, budget: 10%)
  const score = Math.round(
    factors.space * 0.25 +
      factors.energy * 0.2 +
      factors.personality * 0.25 +
      factors.time * 0.2 +
      factors.budget * 0.1
  );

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
