import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
};

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  try {
    const { breedName, species } = await req.json();

    if (!breedName || !species) {
      throw new Error("Nome da raça e espécie são obrigatórios");
    }

    console.log(`🐾 Completando informações para: ${breedName} (${species})`);

    // Chamar OpenAI para gerar informações completas
    const openAIResponse = await fetch(
      "https://api.openai.com/v1/chat/completions",
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${Deno.env.get("OPENAI_API_KEY")}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          model: "gpt-4o-mini",
          messages: [
            {
              role: "system",
              content: `Você é um especialista em raças de animais de estimação. Sua tarefa é fornecer informações precisas, científicas e completas sobre a raça solicitada.

IMPORTANTE: Retorne APENAS um objeto JSON válido, sem markdown, sem explicações extras. Use exatamente este formato:

{
  "size_category": "pequeno|medio|grande",
  "historical_purpose": "string com 100-200 caracteres",
  "temperament_traits": ["trait1", "trait2", "trait3", "trait4", "trait5"],
  "energy_level": "baixo|medio|alto",
  "exercise_needs": "minimo|moderado|intenso",
  "grooming_needs": "baixo|medio|alto",
  "training_difficulty": "facil|medio|dificil",
  "good_with_children": true|false,
  "good_with_other_pets": true|false,
  "apartment_friendly": true|false,
  "barking_level": "baixo|medio|alto",
  "health_considerations": "string com principais preocupações de saúde",
  "lifespan_min": number,
  "lifespan_max": number,
  "weight_min": number,
  "weight_max": number,
  "origin_country": "string",
  "recognition_status": "reconhecida|emergente|experimental",
  "recommended_experience": "iniciante|intermediario|avancada",
  "care_tips": "string com 150-250 caracteres de dicas práticas",
  "fun_facts": "string com 100-150 caracteres de curiosidades"
}`,
            },
            {
              role: "user",
              content: `Forneça informações completas sobre a raça: ${breedName}
Espécie: ${species === "dog" ? "Cão" : species === "cat" ? "Gato" : "Outro"}

Considere:
- Se for "SRD" (Sem Raça Definida) ou "Vira-lata", adapte as informações para ser genérica mas positiva
- Seja preciso com dados numéricos (peso, expectativa de vida)
- Use valores realistas baseados em estudos veterinários
- Para temperamento, liste 5 traços principais
- Para "good_with_children", "good_with_other_pets", "apartment_friendly", seja honesto (true/false)
- Em português do Brasil

Retorne APENAS o JSON, sem formatação markdown.`,
            },
          ],
          temperature: 0.3,
          max_tokens: 1000,
        }),
      }
    );

    if (!openAIResponse.ok) {
      const errorData = await openAIResponse.text();
      console.error("Erro na API OpenAI:", errorData);
      throw new Error(`Erro ao chamar OpenAI: ${openAIResponse.status}`);
    }

    const openAIData = await openAIResponse.json();
    const aiContent = openAIData.choices[0].message.content.trim();

    console.log("📝 Resposta da IA:", aiContent);

    // Remover possíveis marcadores de código markdown
    let cleanedContent = aiContent
      .replace(/```json\n?/g, "")
      .replace(/```\n?/g, "")
      .trim();

    // Parse do JSON retornado pela IA
    const breedData = JSON.parse(cleanedContent);

    // Validar campos obrigatórios
    const requiredFields = [
      "size_category",
      "energy_level",
      "exercise_needs",
      "grooming_needs",
      "training_difficulty",
      "good_with_children",
      "good_with_other_pets",
      "apartment_friendly",
      "barking_level",
      "lifespan_min",
      "lifespan_max",
      "weight_min",
      "weight_max",
      "recommended_experience",
    ];

    for (const field of requiredFields) {
      if (breedData[field] === undefined || breedData[field] === null) {
        throw new Error(`Campo obrigatório ausente: ${field}`);
      }
    }

    // Adicionar campos fixos
    const completeBreedData = {
      name: breedName,
      species: species,
      is_active: true,
      created_at: new Date().toISOString(),
      ...breedData,
    };

    console.log("✅ Dados completos gerados:", completeBreedData);

    return new Response(
      JSON.stringify({
        success: true,
        data: completeBreedData,
        message: `Informações da raça ${breedName} geradas com sucesso!`,
      }),
      {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
        status: 200,
      }
    );
  } catch (error) {
    console.error("❌ Erro ao processar raça:", error);
    return new Response(
      JSON.stringify({
        success: false,
        error: error.message,
      }),
      {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
        status: 400,
      }
    );
  }
});
