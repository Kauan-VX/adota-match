import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";

export function useInstitutions() {
  const [institutions, setInstitutions] = useState<any[] | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchInstitutions = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from("institutions")
        .select("id, name, email, phone, avatar, cnpj, city, created_at");

      if (error) {
        console.warn("useInstitutions: supabase error", error.message);
        setInstitutions(null);
      } else {
        setInstitutions(data || []);
      }
    } catch (e) {
      console.error("useInstitutions fetch failed", e);
      setInstitutions(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchInstitutions();
  }, []);

  return {
    institutions,
    loading,
    refetch: fetchInstitutions,
  } as const;
}
