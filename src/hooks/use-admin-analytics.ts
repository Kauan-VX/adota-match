import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";

export function useAdminAnalytics() {
  const [metrics, setMetrics] = useState<any | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchMetrics = async () => {
    setLoading(true);
    try {
      const [{ data: users }, { data: institutions }, { data: pets }] =
        await Promise.all([
          supabase
            .from("profiles")
            .select("id", { count: "exact" })
            .maybeSingle(),
          supabase
            .from("institutions")
            .select("id", { count: "exact" })
            .maybeSingle(),
          supabase.from("pets").select("id", { count: "exact" }).maybeSingle(),
        ] as any);

      setMetrics({
        totalUsers: users?.count ?? 0,
        totalInstitutions: institutions?.count ?? 0,
        totalPets: pets?.count ?? 0,
      });
    } catch (e) {
      console.error("useAdminAnalytics failed", e);
      setMetrics(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMetrics();
  }, []);

  return { metrics, loading, refetch: fetchMetrics } as const;
}
