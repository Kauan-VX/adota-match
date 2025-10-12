import "https://deno.land/x/xhr@0.1.0/mod.ts";
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.58.0";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
};

interface CompatibilityFactors {
  space: number;
  energy: number;
  personality: number;
  time: number;
  budget: number;
}

function calculateNumericScore(
  pet: any,
  adopter: any,
  breed: any
): { score: number; factors: CompatibilityFactors } {
  const factors: CompatibilityFactors = {
    space: 0,
    energy: 0,
    personality: 0,
    time: 0,
    budget: 0,
  };

  // Space compatibility
  const spaceRequirements: Record<string, number> = {
    pequeno: 30,
    medio: 60,
    grande: 100,
  };
  let requiredSpace = spaceRequirements[pet.size as string];
  if (adopter.has_yard) requiredSpace *= 0.7;
  if (!pet.adaptable_to_apartment && adopter.home_type === "apartamento") {
    factors.space = Math.min(50, (adopter.space_m2 / requiredSpace) * 100);
  } else {
    factors.space = Math.min(100, (adopter.space_m2 / requiredSpace) * 100);
  }

  // Energy compatibility
  const energyMatch: Record<string, Record<string, number>> = {
    baixa: { baixa: 100, media: 70, alta: 40 },
    media: { baixa: 60, media: 100, alta: 60 },
    alta: { baixa: 30, media: 70, alta: 100 },
  };
  const energyScores = adopter.preferred_energy.map(
    (e: string) => energyMatch[pet.energy as string][e]
  );
  factors.energy = Math.max(...energyScores);

  const lifestyleBonus: Record<string, Record<string, number>> = {
    sedentario: { baixa: 10, media: 0, alta: -10 },
    moderado: { baixa: 5, media: 10, alta: 5 },
    ativo: { baixa: 0, media: 5, alta: 10 },
    "muito-ativo": { baixa: -10, media: 0, alta: 15 },
  };
  factors.energy = Math.max(
    0,
    Math.min(
      100,
      factors.energy +
        lifestyleBonus[adopter.lifestyle as string][pet.energy as string]
    )
  );

  // Personality compatibility
  const commonPersonalities = pet.personality.filter((p: string) =>
    adopter.preferred_personality.includes(p)
  );
  let personalityScore =
    (commonPersonalities.length / Math.max(pet.personality.length, 1)) * 100;
  if (adopter.preferred_temperament.includes(pet.temperament)) {
    personalityScore = Math.min(100, personalityScore + 15);
  }
  factors.personality = personalityScore;

  // Time availability
  const timeRequirements: Record<string, number> = {
    baixa: 4,
    media: 6,
    alta: 8,
  };
  const requiredTime = timeRequirements[pet.energy as string];
  const availableTime = 24 - adopter.hours_away_per_day;
  factors.time = Math.min(100, (availableTime / requiredTime) * 100);

  // Budget compatibility
  const budgetRequirements: Record<string, number> = {
    pequeno: 200,
    medio: 400,
    grande: 600,
  };
  let requiredBudget = budgetRequirements[pet.size as string];
  if (pet.special_needs !== "nenhuma") requiredBudget *= 1.5;

  // Considerar necessidades de grooming da raça
  if (breed && breed.grooming_needs === "alto") {
    requiredBudget *= 1.3;
  }

  factors.budget = Math.min(100, (adopter.budget / requiredBudget) * 100);

  // Penalties baseadas no pet individual
  let penalties = 0;
  if (pet.good_with_kids === false && adopter.has_kids) penalties += 20;
  if (pet.good_with_other_pets === false && adopter.has_other_pets)
    penalties += 15;
  if (pet.requires_experience && adopter.experience_level === "nenhuma")
    penalties += 15;

  // Penalties e bônus baseados na raça (se disponível)
  if (breed) {
    // Penalidade se raça não é boa com crianças mas adotante tem crianças
    if (breed.good_with_children === false && adopter.has_kids) penalties += 25;

    // Penalidade se raça não é boa com outros cães mas adotante tem outros pets
    if (breed.good_with_other_dogs === false && adopter.has_other_pets)
      penalties += 20;

    // Penalidade se raça não é adequada para apartamento mas adotante mora em apartamento
    if (
      breed.apartment_friendly === false &&
      adopter.home_type === "apartamento"
    )
      penalties += 15;

    // Penalidade severa se raça requer experiência avançada mas adotante é iniciante
    if (
      breed.recommended_experience === "avancada" &&
      adopter.experience_level === "nenhuma"
    ) {
      penalties += 30;
    } else if (
      breed.recommended_experience === "intermediaria" &&
      adopter.experience_level === "nenhuma"
    ) {
      penalties += 20;
    }

    // NOVOS CAMPOS: Penalidades baseadas em tolerâncias
    // Latidos: se raça late muito mas adotante tem baixa tolerância
    if (
      breed.barking_level === "alto" &&
      adopter.barking_tolerance === "baixa"
    ) {
      penalties += 15;
    } else if (
      breed.barking_level === "medio" &&
      adopter.barking_tolerance === "baixa"
    ) {
      penalties += 8;
    }

    // Queda de pelo: se raça solta muito pelo mas adotante tem baixa tolerância
    if (
      breed.shedding_level === "alto" &&
      adopter.shedding_tolerance === "baixa"
    ) {
      penalties += 15;
    } else if (
      breed.shedding_level === "medio" &&
      adopter.shedding_tolerance === "baixa"
    ) {
      penalties += 8;
    }

    // Bônus se adotante tem alta tolerância a pelos (facilita cuidados)
    if (adopter.shedding_tolerance === "alta") {
      penalties = Math.max(0, penalties - 5);
    }

    // Exercício: se raça precisa muito exercício mas adotante tem pouco tempo disponível
    if (
      breed.exercise_needs === "intenso" &&
      adopter.exercise_time_available < 1.5
    ) {
      penalties += 20;
    } else if (
      breed.exercise_needs === "moderado" &&
      adopter.exercise_time_available < 1
    ) {
      penalties += 10;
    }

    // Bônus se adotante tem muito tempo para exercícios
    if (
      adopter.exercise_time_available >= 2 &&
      breed.exercise_needs === "intenso"
    ) {
      penalties = Math.max(0, penalties - 10);
    }

    // Ambiente social: raças mais sociáveis se dão melhor em ambientes agitados
    if (breed.temperament_traits && adopter.social_environment) {
      const isSocialBreed = breed.temperament_traits.some((t: string) =>
        ["sociavel", "amigavel", "extrovertido"].includes(t.toLowerCase())
      );
      const isShyBreed = breed.temperament_traits.some((t: string) =>
        ["timido", "reservado", "independente"].includes(t.toLowerCase())
      );

      if (isShyBreed && adopter.social_environment === "agitado") {
        penalties += 10;
      } else if (isSocialBreed && adopter.social_environment === "calmo") {
        penalties += 5; // Menor penalidade, pet pode se adaptar
      }
    }

    // Bônus se experiência do adotante corresponde ou excede a recomendação
    const experienceLevels = ["nenhuma", "basica", "intermediaria", "avancada"];
    const adopterExpIndex = experienceLevels.indexOf(adopter.experience_level);
    const breedExpIndex = experienceLevels.indexOf(
      breed.recommended_experience
    );
    if (adopterExpIndex >= breedExpIndex) {
      // Reduzir penalidades se adotante tem experiência adequada
      penalties = Math.max(0, penalties - 10);
    }
  }

  // Weighted average
  let score = Math.round(
    factors.space * 0.25 +
      factors.energy * 0.2 +
      factors.personality * 0.25 +
      factors.time * 0.2 +
      factors.budget * 0.1
  );

  score = Math.max(0, score - penalties);

  return { score, factors };
}

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const openaiApiKey = Deno.env.get("OPENAI_API_KEY");

    if (!openaiApiKey) {
      throw new Error("OPENAI_API_KEY não configurada");
    }

    const supabase = createClient(supabaseUrl, supabaseKey);

    const { adopter_id, pet_ids } = await req.json();

    if (!adopter_id || !pet_ids || !Array.isArray(pet_ids)) {
      return new Response(
        JSON.stringify({ error: "adopter_id e pet_ids são obrigatórios" }),
        {
          status: 400,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        }
      );
    }

    // Buscar dados do adotante
    const { data: adopter, error: adopterError } = await supabase
      .from("adopters")
      .select("*")
      .eq("id", adopter_id)
      .single();

    if (adopterError || !adopter) {
      console.error("Erro ao buscar adotante:", adopterError);
      return new Response(
        JSON.stringify({ error: "Adotante não encontrado" }),
        {
          status: 404,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        }
      );
    }

    // Buscar dados dos pets com informações da raça
    const { data: pets, error: petsError } = await supabase
      .from("pets")
      .select(
        `
        *,
        breed:breed_id (
          id,
          name,
          species,
          description,
          historical_purpose,
          temperament_traits,
          energy_level,
          size_category,
          good_with_children,
          good_with_other_dogs,
          good_with_cats,
          apartment_friendly,
          grooming_needs,
          shedding_level,
          vocalization_level,
          exercise_needs,
          training_difficulty,
          recommended_experience,
          average_lifespan_years,
          fun_facts,
          care_tips
        )
      `
      )
      .in("id", pet_ids);

    if (petsError || !pets || pets.length === 0) {
      console.error("Erro ao buscar pets:", petsError);
      return new Response(JSON.stringify({ error: "Nenhum pet encontrado" }), {
        status: 404,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const matches = [];

    for (const pet of pets) {
      // Extrair dados da raça se disponível
      const breed = pet.breed || null;

      // Calcular score numérico com dados da raça
      const { score: numericScore, factors } = calculateNumericScore(
        pet,
        adopter,
        breed
      );

      // Preparar informações da raça para o prompt
      const breedInfo = breed
        ? `
INFORMAÇÕES DA RAÇA (${breed.name}):
- Propósito histórico: ${breed.historical_purpose || "Não especificado"}
- Temperamento característico: ${
            breed.temperament_traits?.join(", ") || "Variado"
          }
- Nível de energia típico: ${breed.energy_level || "Não especificado"}
- Adequado para crianças: ${breed.good_with_children ? "Sim" : "Não"}
- Convive com outros cães: ${breed.good_with_other_dogs ? "Sim" : "Não"}
- Adaptável a apartamento: ${breed.apartment_friendly ? "Sim" : "Não"}
- Grooming necessário: ${breed.grooming_needs || "Não especificado"}
- Queda de pelo: ${breed.shedding_level || "Não especificado"}
- Vocalização: ${breed.vocalization_level || "Não especificado"}
- Exercício necessário: ${breed.exercise_needs || "Não especificado"}
- Dificuldade treinamento: ${breed.training_difficulty || "Não especificado"}
- Experiência recomendada: ${breed.recommended_experience || "Nenhuma"}
- Dicas de cuidado: ${breed.care_tips || "Consulte veterinário"}
`
        : "";

      // Preparar prompt aprimorado para ChatGPT
      const prompt = `Você é um especialista em comportamento animal. Analise esta compatibilidade considerando características da raça e do indivíduo:

ADOTANTE:
- Moradia: ${adopter.home_type}, ${adopter.space_m2}m²${
        adopter.has_yard ? " com quintal" : ""
      }
- Tem crianças: ${adopter.has_kids ? "Sim" : "Não"}
- Tem outros pets: ${adopter.has_other_pets ? "Sim" : "Não"}
- Estilo de vida: ${adopter.lifestyle}
- Horas fora/dia: ${adopter.hours_away_per_day}h
- Orçamento: R$ ${adopter.budget}/mês
- Experiência: ${adopter.experience_level}

NOVOS DADOS DO ADOTANTE:
- Tempo disponível para exercícios: ${adopter.exercise_time_available || 1}h/dia
- Tolerância a latidos: ${adopter.barking_tolerance || "média"}
- Tolerância a queda de pelo: ${adopter.shedding_tolerance || "média"}
- Motivo da adoção: ${adopter.adoption_reason || "Não informado"}
- Ambiente social: ${adopter.social_environment || "moderado"}
- Acesso a veterinário: ${adopter.has_nearby_vet ? "Sim" : "Não"}
- Plano de saúde pet: ${adopter.has_pet_insurance ? "Sim/Pretende" : "Não"}

PET:
- Nome: ${pet.name}
- Raça: ${breed?.name || "SRD"}
- Idade: ${pet.age_years} anos
- Porte: ${pet.size}
- Energia: ${pet.energy}
- Temperamento: ${pet.temperament}
- Personalidade: ${pet.personality?.join(", ")}
- Necessidades especiais: ${pet.special_needs}
- Socialização: ${pet.socialization_level || "Avaliar"}
- Treinamento: ${pet.training_level || "Avaliar"}
${breedInfo}
SCORE: ${numericScore}/100

Forneça análise breve (máximo 3 parágrafos):
1. Pontos positivos (considerando raça, indivíduo E perfil completo do adotante)
2. Desafios potenciais (baseado em estudos da raça, tolerâncias e disponibilidade)
3. Recomendações práticas (considere tempo disponível, ambiente social, acesso veterinário)

Seja objetivo e realista.`;

      try {
        const openaiResponse = await fetch(
          "https://api.openai.com/v1/chat/completions",
          {
            method: "POST",
            headers: {
              Authorization: `Bearer ${openaiApiKey}`,
              "Content-Type": "application/json",
            },
            body: JSON.stringify({
              model: "gpt-4o-mini",
              messages: [
                {
                  role: "system",
                  content:
                    "Você é um especialista em comportamento animal e matchmaking de adoção de pets. Forneça análises objetivas e práticas.",
                },
                {
                  role: "user",
                  content: prompt,
                },
              ],
              temperature: 0.7,
              max_tokens: 500,
            }),
          }
        );

        if (!openaiResponse.ok) {
          const errorText = await openaiResponse.text();
          console.error(
            "Erro na API OpenAI:",
            openaiResponse.status,
            errorText
          );
          throw new Error(`Erro na API OpenAI: ${openaiResponse.status}`);
        }

        const aiData = await openaiResponse.json();
        const aiAnalysis = aiData.choices[0].message.content;

        // Verificar se já existe um match
        const { data: existingMatch } = await supabase
          .from("matches")
          .select("id")
          .eq("pet_id", pet.id)
          .eq("adopter_id", adopter_id)
          .single();

        if (existingMatch) {
          // Atualizar match existente
          const { error: updateError } = await supabase
            .from("matches")
            .update({
              compatibility_score: numericScore,
              ai_analysis: aiAnalysis,
              factors: factors,
            })
            .eq("id", existingMatch.id);

          if (updateError) {
            console.error("Erro ao atualizar match:", updateError);
          }
        } else {
          // Criar novo match
          const { data: newMatch, error: insertError } = await supabase
            .from("matches")
            .insert({
              pet_id: pet.id,
              adopter_id: adopter_id,
              compatibility_score: numericScore,
              ai_analysis: aiAnalysis,
              factors: factors,
            })
            .select()
            .single();

          if (insertError) {
            console.error("Erro ao criar match:", insertError);
          } else if (newMatch && numericScore >= 70) {
            // Criar notificação para matches bons
            await supabase.from("notifications").insert({
              user_id: adopter.user_id,
              type: "new_match",
              title: "Novo Match Encontrado!",
              message: `Encontramos um ótimo match para você: ${pet.name} (${numericScore}% de compatibilidade)`,
              related_id: newMatch.id,
            });
          }
        }

        matches.push({
          pet_id: pet.id,
          pet_name: pet.name,
          compatibility_score: numericScore,
          ai_analysis: aiAnalysis,
          factors: factors,
        });
      } catch (aiError) {
        console.error("Erro ao processar IA para pet", pet.id, ":", aiError);

        // Em caso de erro da IA, salvar apenas o score numérico
        const { data: existingMatch } = await supabase
          .from("matches")
          .select("id")
          .eq("pet_id", pet.id)
          .eq("adopter_id", adopter_id)
          .single();

        if (existingMatch) {
          await supabase
            .from("matches")
            .update({
              compatibility_score: numericScore,
              factors: factors,
            })
            .eq("id", existingMatch.id);
        } else {
          await supabase.from("matches").insert({
            pet_id: pet.id,
            adopter_id: adopter_id,
            compatibility_score: numericScore,
            factors: factors,
          });
        }

        matches.push({
          pet_id: pet.id,
          pet_name: pet.name,
          compatibility_score: numericScore,
          ai_analysis: "Análise da IA temporariamente indisponível",
          factors: factors,
        });
      }
    }

    return new Response(JSON.stringify({ matches }), {
      status: 200,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (error) {
    console.error("Erro no edge function calculate-match:", error);
    return new Response(
      JSON.stringify({
        error:
          error instanceof Error ? error.message : "Erro ao calcular matches",
      }),
      {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      }
    );
  }
});
