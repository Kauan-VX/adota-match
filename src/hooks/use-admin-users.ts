import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";

export function useAdminUsers() {
  const [users, setUsers] = useState<any[] | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchUsers = async () => {
    setLoading(true);
    try {
      // Try to fetch basic profile info. Assumptions: table `profiles` has `id`, `full_name`, `email`, `avatar`, `phone`, `created_at`.
      const { data, error } = await supabase
        .from("profiles")
        .select("id, full_name, email, avatar, phone, created_at");

      if (error) {
        console.warn("useAdminUsers: supabase error", error.message);
        setUsers(null);
      } else {
        setUsers(data || []);
      }
    } catch (e) {
      console.error("useAdminUsers fetch failed", e);
      setUsers(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return {
    users,
    loading,
    refetch: fetchUsers,
  } as const;
}
