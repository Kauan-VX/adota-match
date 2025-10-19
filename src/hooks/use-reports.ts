import { useState, useEffect } from "react";
import {
  fetchReports as fetchReportsApi,
  resolveReport as resolveReportApi,
  subscribeToReports,
  type Report,
} from "@/integrations/supabase/reports-client";

export { type Report } from "@/integrations/supabase/reports-client";

export function useReports(status?: string) {
  const [reports, setReports] = useState<Report[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const loadReports = async () => {
      try {
        setLoading(true);
        setError(null);

        const { data, error: fetchError } = await fetchReportsApi(status);

        if (fetchError) {
          setError(fetchError);
        } else {
          setReports(data);
        }
      } catch (err) {
        const errorMsg = err instanceof Error ? err.message : String(err);
        setError(errorMsg);
        console.error("Erro ao buscar denúncias:", err);
      } finally {
        setLoading(false);
      }
    };

    loadReports();

    // Subscribe to realtime changes
    const unsubscribe = subscribeToReports((updatedReports) => {
      setReports(updatedReports);
    });

    return () => {
      unsubscribe();
    };
  }, [status]);

  const resolveReport = async (
    reportId: string,
    resolution: string,
    action: "resolved" | "dismissed" = "resolved"
  ) => {
    const { success, error } = await resolveReportApi(
      reportId,
      resolution,
      action
    );

    if (success) {
      // Update local state
      setReports(
        reports.map((r) => (r.id === reportId ? { ...r, status: action } : r))
      );
    } else {
      setError(error);
    }

    return { success, error };
  };

  return { reports, loading, error, resolveReport };
}
