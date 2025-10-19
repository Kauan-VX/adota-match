import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";

/**
 * Hook to fetch users for admin panel.
 * Maps backend fields to UI-friendly shape expected by AdminDashboard.
 */
export function useAdminUsers() {
  const [users, setUsers] = useState<Array<Record<string, unknown>> | null>(
    null
  );
  const [loading, setLoading] = useState(true);

  const fetchUsers = async () => {
    setLoading(true);
    try {
      // Prefer calling Edge Function (service role) to bypass RLS if available
      let data: unknown[] | null = null;
      let error: unknown = null;

      try {
        type EdgeFnResponse = {
          success: boolean;
          data?: unknown;
          error?: unknown;
        };
        type FunctionsClient = {
          invoke: (
            name: string,
            opts?: unknown
          ) => Promise<EdgeFnResponse & { error?: unknown }>;
        };

        const fc = supabase as unknown as { functions: FunctionsClient };
        const fnRes = await fc.functions.invoke("admin-get-users");
        const fnData = fnRes as EdgeFnResponse & { error?: unknown };
        const fnError = fnRes.error ?? null;
        if (fnError) throw fnError;
        if (fnData?.success && Array.isArray(fnData.data)) {
          data = fnData.data as unknown[];
        }
      } catch (fnErr) {
        // function not available or failed — fallback to direct query
        // console.warn('admin-get-users function failed, falling back', fnErr);
      }

      if (!data) {
        const res = await supabase
          .from("profiles")
          .select(
            [
              "id",
              "full_name",
              "email",
              "avatar_url",
              "phone",
              "created_at",
              "updated_at",
              "cep",
              "street",
              "number",
              "complement",
              "neighborhood",
              "city",
              "state",
              "user_id",
            ].join(", ")
          );
        // Also fetch user roles
        const { data: rolesData, error: rolesError } = await supabase
          .from("user_roles")
          .select("user_id, role");

        if (rolesError) {
          console.warn(
            "useAdminUsers: error fetching roles",
            rolesError.message
          );
        }

        // res shape: { data, error }
        const resTyped = res as { data?: unknown; error?: unknown };
        data = resTyped.data as unknown[] | null;
        error = resTyped.error ?? null;

        // Merge role data if available
        if (Array.isArray(data) && Array.isArray(rolesData)) {
          data = data.map((profile: Record<string, unknown>) => {
            const roleRecord = rolesData.find(
              (r: Record<string, unknown>) => r.user_id === profile.user_id
            );
            return {
              ...profile,
              role: roleRecord?.role || null,
            };
          });
        }
      }

      if (error) {
        console.warn(
          "useAdminUsers: supabase error",
          (error as { message?: string })?.message || error
        );
        setUsers(null);
      } else {
        // Map backend fields to the UI shape used by AdminDashboard
        const rows = (data || []) as unknown as Array<Record<string, unknown>>;
        const mapped = rows.map((row) => {
          const id = String(row["id"] ?? "");
          const full_name = String(row["full_name"] ?? row["name"] ?? "");
          const email = row["email"] ? String(row["email"]) : null;
          const avatar = row["avatar_url"] ? String(row["avatar_url"]) : null;
          const phone = row["phone"] ? String(row["phone"]) : null;
          const createdAt = row["created_at"]
            ? String(row["created_at"])
            : null;

          const street = row["street"] ? String(row["street"]) : null;
          const number = row["number"] ? String(row["number"]) : null;
          const complement = row["complement"]
            ? String(row["complement"])
            : null;
          const neighborhood = row["neighborhood"]
            ? String(row["neighborhood"])
            : null;
          const city = row["city"] ? String(row["city"]) : null;
          const state = row["state"] ? String(row["state"]) : null;
          const cep = row["cep"] ? String(row["cep"]) : null;
          const updated_at = row["updated_at"]
            ? String(row["updated_at"])
            : null;
          const user_id = row["user_id"] ? String(row["user_id"]) : null;

          return {
            id,
            name: full_name,
            full_name,
            email,
            avatar,
            phone,
            createdAt,
            created_at: createdAt,
            street,
            number,
            complement,
            neighborhood,
            city,
            state,
            cep,
            updated_at,
            user_id,
            role: row["role"] ? String(row["role"]) : null,
            // UI placeholders
            applicationsInProgress: 0,
            adoptedPets: 0,
          } as Record<string, unknown>;
        });

        setUsers(mapped);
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
  }, []);

  return {
    users,
    loading,
    refetch: fetchUsers,
  } as const;
}
