import { useEffect, useState, useCallback } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "./use-auth";

interface Application {
  id: string;
  adopter_id: string;
  pet_id: string;
  status: string;
  created_at: string;
  pets?: {
    id: string;
    name: string;
    institutions?: {
      name: string;
      city: string;
    };
  };
}

export function useApplications(type: "adopter" | "institution") {
  const { user } = useAuth();
  const [applications, setApplications] = useState<Application[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchApplications = useCallback(async () => {
    if (!user) return;

    if (type === "adopter") {
      // Get adopter's applications
      const { data: adopterData } = await supabase
        .from("adopters")
        .select("id")
        .eq("user_id", user.id)
        .maybeSingle();

      if (!adopterData) {
        setLoading(false);
        return;
      }

      const { data, error } = await supabase
        .from("applications")
        .select(
          `
            *,
            pets (
              *,
              institutions:institution_id (
                name,
                city
              )
            )
          `
        )
        .eq("adopter_id", adopterData.id);

      if (error) {
        console.error("❌ ERRO ao buscar applications (adopter):", error);
        console.error("   Code:", error.code);
        console.error("   Message:", error.message);
      }

      if (!error && data) {
        // Adicionar log para debug
        console.log(
          "✅ Applications refetched (adopter):",
          data.length,
          "applications"
        );
        console.log("📋 Raw adopter applications:", data);

        // Log detalhado de CADA aplicação
        data.forEach((app) => {
          console.log(`
🔎 App ID: ${app.id}
   Pet: ${app.pets?.name}
   Photos array: ${JSON.stringify(app.pets?.photos)}
   Photos[0]: ${app.pets?.photos?.[0]}
   Questions answered: ${(app as any).additional_questions_answered}
          `);
        });

        setApplications(data);
      }
    } else {
      // Get institution's applications
      const { data: institutionData } = await supabase
        .from("institutions")
        .select("id")
        .eq("user_id", user.id)
        .maybeSingle();

      if (!institutionData) {
        setLoading(false);
        return;
      }

      const { data, error } = await supabase
        .from("applications")
        .select(
          `
            *,
            pets!inner (*),
            adopters!inner (*)
          `
        )
        .eq("pets.institution_id", institutionData.id);

      if (!error && data && data.length > 0) {
        // Buscar informações dos profiles separadamente
        const userIds = data.map((app) => app.adopters.user_id);
        const { data: profilesData } = await supabase
          .from("profiles")
          .select("user_id, full_name, email, phone, avatar_url, city")
          .in("user_id", userIds);

        // Combinar os dados e transformar para o formato esperado
        const enrichedData = data.map((app) => ({
          ...app,
          adopter: {
            id: app.adopters.id,
            name:
              profilesData?.find((p) => p.user_id === app.adopters.user_id)
                ?.full_name || "",
            email:
              profilesData?.find((p) => p.user_id === app.adopters.user_id)
                ?.email || "",
            phone:
              profilesData?.find((p) => p.user_id === app.adopters.user_id)
                ?.phone || "",
            avatar:
              profilesData?.find((p) => p.user_id === app.adopters.user_id)
                ?.avatar_url || "",
            location:
              profilesData?.find((p) => p.user_id === app.adopters.user_id)
                ?.city || "",
            homeType: app.adopters.home_type || "",
            spaceM2: app.adopters.space_m2 || 0,
            hasYard: app.adopters.has_yard || false,
            hasKids: app.adopters.has_kids || false,
            hasOtherPets: app.adopters.has_other_pets || false,
            hoursAwayPerDay: app.adopters.hours_away_per_day || 0,
            budget: app.adopters.budget || 0,
            experienceLevel: app.adopters.experience_level || "",
            lifestyle: app.adopters.lifestyle || "",
          },
          pet: {
            id: app.pets.id,
            name: app.pets.name,
            photos: app.pets.photos || [],
          },
          compatibility: app.compatibility_score || 0, // Usar score do banco de dados
          message: app.motivation || "",
          additional_questions_requested:
            (app as any).additional_questions_requested || false,
          additional_questions_answered:
            (app as any).additional_questions_answered || false,
          additional_questions: (app as any).additional_questions || [],
        }));

        console.log("📊 Raw applications data:", data);
        console.log("Applications data (institution):", enrichedData);
        console.log(
          "�️ Verificar FOTOS dos pets:",
          enrichedData.map((e) => ({
            id: e.id,
            pet_name: e.pet.name,
            pet_photos: e.pet.photos,
          }))
        );
        console.log(
          "�🔍 Verificar additional_questions:",
          enrichedData.map((e) => ({
            id: e.id,
            additional_questions_answered: e.additional_questions_answered,
            additional_questions_count:
              (e.additional_questions as any[])?.length || 0,
            additional_questions_sample: (e.additional_questions as any[])?.[0],
          }))
        );
        setApplications(enrichedData as any);
      } else {
        setApplications([]);
      }
    }

    setLoading(false);
  }, [user, type]);

  useEffect(() => {
    fetchApplications();
  }, [fetchApplications]);

  const refetch = async () => {
    setLoading(true);
    await fetchApplications();
    setLoading(false);
  };

  return { applications, loading, setApplications, refetch };
}
