import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";

interface SuspendResult {
  success: boolean;
  error?: Error | string;
}

export function useSuspendAccount() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const suspend = async (
    userId: string | null,
    institutionId: string | null,
    reason: string
  ): Promise<SuspendResult> => {
    setLoading(true);
    setError(null);

    try {
      if (!userId && !institutionId) {
        throw new Error("Usuário ou instituição deve ser fornecido");
      }

      if (!reason || reason.trim().length === 0) {
        throw new Error("Motivo da suspensão é obrigatório");
      }

      if (userId) {
        // Suspender usuário (atualizar profiles)
        const { error: updateError } = await supabase
          .from("profiles")
          .update({
            is_suspended: true,
            suspension_reason: reason,
            updated_at: new Date().toISOString(),
          })
          .eq("id", userId);

        if (updateError) throw updateError;

        console.log(`[AUDIT] Usuário ${userId} suspenso: ${reason}`);
      } else if (institutionId) {
        // Suspender instituição
        const { error: updateError } = await supabase
          .from("institutions")
          .update({
            is_suspended: true,
            suspension_reason: reason,
            updated_at: new Date().toISOString(),
          })
          .eq("id", institutionId);

        if (updateError) throw updateError;

        console.log(`[AUDIT] Instituição ${institutionId} suspensa: ${reason}`);
      }

      return { success: true };
    } catch (err) {
      const errorMsg = err instanceof Error ? err.message : String(err);
      setError(errorMsg);
      console.error("Erro ao suspender:", err);
      return { success: false, error: err as Error | string };
    } finally {
      setLoading(false);
    }
  };

  const reactivate = async (
    userId: string | null,
    institutionId: string | null
  ): Promise<SuspendResult> => {
    setLoading(true);
    setError(null);

    try {
      if (!userId && !institutionId) {
        throw new Error("Usuário ou instituição deve ser fornecido");
      }

      if (userId) {
        const { error: updateError } = await supabase
          .from("profiles")
          .update({
            is_suspended: false,
            suspension_reason: null,
            updated_at: new Date().toISOString(),
          })
          .eq("id", userId);

        if (updateError) throw updateError;
        console.log(`[AUDIT] Usuário ${userId} reativado`);
      } else if (institutionId) {
        const { error: updateError } = await supabase
          .from("institutions")
          .update({
            is_suspended: false,
            suspension_reason: null,
            updated_at: new Date().toISOString(),
          })
          .eq("id", institutionId);

        if (updateError) throw updateError;
        console.log(`[AUDIT] Instituição ${institutionId} reativada`);
      }

      return { success: true };
    } catch (err) {
      const errorMsg = err instanceof Error ? err.message : String(err);
      setError(errorMsg);
      console.error("Erro ao reativar:", err);
      return { success: false, error: err as Error | string };
    } finally {
      setLoading(false);
    }
  };

  return { suspend, reactivate, loading, error };
}
