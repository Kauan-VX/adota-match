import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";

/**
 * Fetch basic admin metrics: counts of users, institutions and pets.
 */
export function useAdminAnalytics() {
  const [metrics, setMetrics] = useState<Record<string, number> | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchMetrics = async () => {
    setLoading(true);
    try {
      // Use count: 'exact' via separate queries to ensure correct counts
      const { count: usersCount, error: usersErr } = await supabase
        .from("profiles")
        .select("id", { count: "exact", head: true });

      if (usersErr) throw usersErr;

      const { count: instCount, error: instErr } = await supabase
        .from("institutions")
        .select("id", { count: "exact", head: true });

      if (instErr) throw instErr;

      const { count: petsCount, error: petsErr } = await supabase
        .from("pets")
        .select("id", { count: "exact", head: true });

      if (petsErr) throw petsErr;

      setMetrics({
        totalUsers: usersCount ?? 0,
        totalInstitutions: instCount ?? 0,
        totalPets: petsCount ?? 0,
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
