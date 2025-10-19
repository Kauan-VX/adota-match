import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";

/**
 * Fetch institutions and map backend fields to UI-friendly keys.
 */
export function useInstitutions() {
  const [institutions, setInstitutions] = useState<Array<
    Record<string, unknown>
  > | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchInstitutions = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from("institutions")
        .select(
          [
            "id",
            "name",
            "phone",
            "cnpj",
            "city",
            "address",
            "website",
            "description",
            "policies",
            "created_at",
            "updated_at",
            "cep",
            "street",
            "number",
            "complement",
            "neighborhood",
            "state",
            "user_id",
            "is_suspended",
            "suspension_reason",
          ].join(", ")
        );

      if (error) {
        console.warn(
          "useInstitutions: supabase error",
          (error as { message?: string })?.message || error
        );
        setInstitutions(null);
      } else {
        let rows = (data || []) as unknown as Array<Record<string, unknown>>;
        // If Edge Function not used before, try calling it first (service role)
        if (!rows || rows.length === 0) {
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
            const fnRes = await fc.functions.invoke("admin-get-institutions");
            const fnData = fnRes as EdgeFnResponse & { error?: unknown };
            const fnError = fnRes.error ?? null;
            if (!fnError && fnData?.success && Array.isArray(fnData.data)) {
              rows = fnData.data as Array<Record<string, unknown>>;
            }
          } catch (e) {
            // fallback already uses rows from previous query
          }
        }
        const mapped = rows.map((row) => ({
          id: String(row["id"] ?? ""),
          name: String(row["name"] ?? ""),
          email: row["email"] ? String(row["email"]) : null,
          phone: row["phone"] ? String(row["phone"]) : null,
          cnpj: row["cnpj"] ? String(row["cnpj"]) : null,
          city: row["city"] ? String(row["city"]) : null,
          address: row["address"] ? String(row["address"]) : null,
          street: row["street"] ? String(row["street"]) : null,
          number: row["number"] ? String(row["number"]) : null,
          complement: row["complement"] ? String(row["complement"]) : null,
          neighborhood: row["neighborhood"]
            ? String(row["neighborhood"])
            : null,
          state: row["state"] ? String(row["state"]) : null,
          cep: row["cep"] ? String(row["cep"]) : null,
          website: row["website"] ? String(row["website"]) : null,
          description: row["description"] ? String(row["description"]) : null,
          policies: row["policies"] ? String(row["policies"]) : null,
          createdAt: row["created_at"] ? String(row["created_at"]) : null,
          created_at: row["created_at"] ? String(row["created_at"]) : null,
          updated_at: row["updated_at"] ? String(row["updated_at"]) : null,
          user_id: row["user_id"] ? String(row["user_id"]) : null,
          is_suspended: !!row["is_suspended"],
          suspension_reason: row["suspension_reason"]
            ? String(row["suspension_reason"])
            : null,
          totalPets: 0,
          petsInValidation: 0,
          completedAdoptions: 0,
        }));

        setInstitutions(mapped);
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
