import { supabase } from "@/integrations/supabase/client";

export type AdopterWithProfile = {
  id: string;
  user_id: string;
  home_type: string;
  space_m2: number;
  has_yard: boolean;
  has_kids: boolean;
  has_other_pets: boolean;
  has_elderly: boolean;
  lifestyle: string;
  hours_away_per_day: number;
  budget: number;
  experience_level: string;
  preferred_energy: string[];
  preferred_personality: string[];
  preferred_temperament: string[];
  allergies: boolean;
  is_suspended: boolean;
  suspension_reason?: string;
  created_at: string;
  updated_at: string;
  profiles?: {
    full_name: string;
    email: string;
    phone?: string;
    avatar_url?: string;
    city?: string;
    state?: string;
    cep?: string;
    street?: string;
    number?: string;
    complement?: string;
    neighborhood?: string;
  };
};

export async function fetchAdopterWithProfile(
  userId: string
): Promise<AdopterWithProfile | null> {
  try {
    // Get adopter data
    const { data: adopterData, error: adopterError } = await supabase
      .from("adopters")
      .select("*")
      .eq("user_id", userId)
      .maybeSingle();

    if (adopterError) {
      console.error("Erro ao buscar dados do adotante:", adopterError);
      return null;
    }

    if (!adopterData) {
      return null;
    }

    // Get profile data
    const { data: profileData, error: profileError } = await supabase
      .from("profiles")
      .select(
        "full_name, email, phone, avatar_url, city, state, cep, street, number, complement, neighborhood"
      )
      .eq("user_id", userId)
      .maybeSingle();

    if (profileError) {
      console.error("Erro ao buscar dados do perfil:", profileError);
      // Don't return null here, continue with adopter data only
    }

    // Combine the data
    return {
      ...adopterData,
      profiles: profileData || undefined,
    };
  } catch (error) {
    console.error("Erro inesperado ao buscar dados do adotante:", error);
    return null;
  }
}

export async function updateAdopterProfile(
  userId: string,
  profileData: {
    full_name?: string;
    email?: string;
    phone?: string;
    avatar_url?: string;
    city?: string;
    state?: string;
    cep?: string;
    street?: string;
    number?: string;
    complement?: string;
    neighborhood?: string;
  },
  adopterData: {
    home_type?: "apartamento" | "casa" | "sitio";
    space_m2?: number;
    has_yard?: boolean;
    has_kids?: boolean;
    has_other_pets?: boolean;
    has_elderly?: boolean;
    lifestyle?: "sedentario" | "moderado" | "ativo" | "muito-ativo";
    hours_away_per_day?: number;
    budget?: number;
    experience_level?: "nenhuma" | "basica" | "intermediaria" | "avancada";
    preferred_energy?: string[];
    preferred_personality?: string[];
    preferred_temperament?: string[];
    allergies?: boolean;
  }
): Promise<{ success: boolean; error?: string }> {
  try {
    // Update profiles table
    if (Object.keys(profileData).length > 0) {
      const { error: profileError } = await supabase
        .from("profiles")
        .update(profileData)
        .eq("user_id", userId);

      if (profileError) {
        console.error("Erro ao atualizar perfil:", profileError);
        return { success: false, error: profileError.message };
      }
    }

    // Update adopters table
    if (Object.keys(adopterData).length > 0) {
      const { error: adopterError } = await supabase
        .from("adopters")
        .update(adopterData)
        .eq("user_id", userId);

      if (adopterError) {
        console.error("Erro ao atualizar dados do adotante:", adopterError);
        return { success: false, error: adopterError.message };
      }
    }

    return { success: true };
  } catch (error: any) {
    console.error("Erro inesperado ao atualizar perfil:", error);
    return { success: false, error: error.message };
  }
}
