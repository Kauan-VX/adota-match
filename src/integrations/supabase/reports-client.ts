/**
 * Client separado para contornar tipos do Supabase que não incluem tabela "reports"
 * A tabela será criada após executar EXECUTAR_SQL_REPORTS.sql
 */

import { createClient } from "@supabase/supabase-js";

// Usar as mesmas credenciais do client.ts
const SUPABASE_URL = "https://zcuuogfjcttxwkwerhwb.supabase.co";
const SUPABASE_PUBLISHABLE_KEY =
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InpjdXVvZ2ZqY3R0eHdrd2VyaHdiIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTkzNjI4MzgsImV4cCI6MjA3NDkzODgzOH0.L0lbz-v5rXBodpzdQ5xGZMz3LxtkcBP3cDH7a4QyVDI";

// Cliente separado sem tipagem estrita para tabelas customizadas
const reportsClient = createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, {
  auth: {
    storage: localStorage,
    persistSession: true,
    autoRefreshToken: true,
  },
});

export interface Report {
  id: string;
  reporter_id: string;
  reported_user_id?: string | null;
  reported_institution_id?: string | null;
  report_type: string;
  reason: string;
  description?: string | null;
  status: "open" | "under_review" | "resolved" | "dismissed";
  admin_notes?: string | null;
  created_at: string;
  updated_at: string;
  resolved_at?: string | null;
  resolved_by?: string | null;
}

export async function fetchReports(status?: string) {
  try {
    let query = reportsClient.from("reports").select("*");

    if (status) {
      query = query.eq("status", status);
    }

    const { data, error } = await query.order("created_at", {
      ascending: false,
    });

    if (error) throw error;
    return { data: (data || []) as Report[], error: null };
  } catch (err) {
    return {
      data: [],
      error: err instanceof Error ? err.message : String(err),
    };
  }
}

export async function resolveReport(
  reportId: string,
  resolution: string,
  action: "resolved" | "dismissed" = "resolved"
) {
  try {
    const user = await reportsClient.auth.getUser();
    const userId = user.data.user?.id;

    if (!userId) {
      throw new Error("Usuário não autenticado");
    }

    const { error } = await reportsClient
      .from("reports")
      .update({
        status: action,
        admin_notes: resolution,
        resolved_at: new Date().toISOString(),
        resolved_by: userId,
        updated_at: new Date().toISOString(),
      })
      .eq("id", reportId);

    if (error) throw error;

    console.log(`[AUDIT] Denúncia ${reportId} resolvida como: ${action}`);
    return { success: true, error: null };
  } catch (err) {
    const errorMsg = err instanceof Error ? err.message : String(err);
    console.error("Erro ao resolver denúncia:", err);
    return { success: false, error: errorMsg };
  }
}

export function subscribeToReports(callback: (reports: Report[]) => void) {
  const channel = reportsClient
    .channel("reports_changes")
    .on(
      "postgres_changes",
      { event: "*", schema: "public", table: "reports" },
      async () => {
        const { data } = await fetchReports();
        callback(data);
      }
    )
    .subscribe();

  return () => {
    reportsClient.removeChannel(channel);
  };
}
