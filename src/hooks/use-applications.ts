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

      if (!error && data) {
        // Adicionar log para debug
        console.log("Applications data (adopter):", data);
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
          },
          compatibility: 0, // Placeholder - pode ser calculado depois
          message: app.motivation || "",
          additional_questions_requested:
            (app as any).additional_questions_requested || false,
          additional_questions_answered:
            (app as any).additional_questions_answered || false,
        }));

        console.log("Applications data (institution):", enrichedData);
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

  const refetch = () => {
    setLoading(true);
    fetchApplications();
  };

  return { applications, loading, setApplications, refetch };
}
