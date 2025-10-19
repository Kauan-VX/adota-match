import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";

export function usePets(institutionId?: string) {
  const [pets, setPets] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchPets = async () => {
    setLoading(true);
    let query = supabase
      .from("pets")
      .select(
        `
        *,
        institutions:institution_id (
          id,
          name,
          city
        ),
        breeds:breed_id (
          id,
          name
        )
      `
      )
      .eq("is_available", true);

    if (institutionId) {
      query = query.eq("institution_id", institutionId);
    }

    const { data, error } = await query;

    if (!error && data) {
      setPets(data);
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchPets();
  }, [institutionId]);

  return { pets, loading, setPets, refetch: fetchPets };
}
