import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";

export interface AdoptionMetric {
  month: string;
  adocoes: number;
  aplicacoes: number;
}

export interface SizeDistribution {
  name: string;
  value: number;
}

export interface InstitutionPerformance {
  name: string;
  adocoes: number;
  pets: number;
}

export interface AdoptionMetrics {
  adoptionTrend: AdoptionMetric[];
  sizeDistribution: SizeDistribution[];
  institutionPerformance: InstitutionPerformance[];
  totalAdoptions: number;
  successRate: number;
}

export function useAdoptionMetrics() {
  const [metrics, setMetrics] = useState<AdoptionMetrics | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchMetrics = async () => {
      try {
        setLoading(true);
        setError(null);

        console.log("[Analytics] Iniciando fetch de métricas...");

        // 1. Buscar adoções aprovadas dos últimos 6 meses
        const sixMonthsAgo = new Date();
        sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);

        const { data: applicationsData, error: appError } = await supabase
          .from("applications")
          .select("id, status, created_at")
          .gte("created_at", sixMonthsAgo.toISOString());

        if (appError) {
          console.error("[Analytics] Erro ao buscar applications:", appError);
          throw appError;
        }

        console.log(
          `[Analytics] Aplicações encontradas: ${applicationsData?.length || 0}`
        );

        // 2. Buscar pets por tamanho
        const { data: petsData, error: petsError } = await supabase
          .from("pets")
          .select("id, size");

        if (petsError) {
          console.error("[Analytics] Erro ao buscar pets:", petsError);
          throw petsError;
        }

        console.log(`[Analytics] Pets encontrados: ${petsData?.length || 0}`);

        // 3. Buscar instituições para performance
        const { data: institutionsData, error: instError } = await supabase
          .from("institutions")
          .select("id, name");

        if (instError) {
          console.error("[Analytics] Erro ao buscar institutions:", instError);
          throw instError;
        }

        console.log(
          `[Analytics] Instituições encontradas: ${
            institutionsData?.length || 0
          }`
        );

        // 4. Processar dados
        const adoptionTrend = processAdoptionTrend(applicationsData || []);
        const sizeDistribution = processSizeDistribution(petsData || []);

        // Para performance por instituição, vamos usar dados básicos
        // e contar pets por instituição
        const institutionPerformance = await processInstitutionPerformance(
          institutionsData || []
        );

        // Calcular totais
        const totalAdoptions = (applicationsData || []).filter(
          (app) => app.status === "approved"
        ).length;
        const totalApplications = (applicationsData || []).length;
        const successRate =
          totalApplications > 0
            ? Math.round((totalAdoptions / totalApplications) * 100)
            : 0;

        const metricsData = {
          adoptionTrend,
          sizeDistribution,
          institutionPerformance,
          totalAdoptions,
          successRate,
        };

        console.log("[Analytics] Métricas calculadas:", metricsData);
        setMetrics(metricsData);
      } catch (err) {
        const errorMsg = err instanceof Error ? err.message : String(err);
        setError(errorMsg);
        console.error("Erro ao buscar métricas:", err);

        // Fallback: Dados vazios mas estruturados
        setMetrics({
          adoptionTrend: [
            { month: "Jan", adocoes: 0, aplicacoes: 0 },
            { month: "Fev", adocoes: 0, aplicacoes: 0 },
            { month: "Mar", adocoes: 0, aplicacoes: 0 },
            { month: "Abr", adocoes: 0, aplicacoes: 0 },
            { month: "Mai", adocoes: 0, aplicacoes: 0 },
            { month: "Jun", adocoes: 0, aplicacoes: 0 },
          ],
          sizeDistribution: [
            { name: "Pequeno", value: 0 },
            { name: "Médio", value: 0 },
            { name: "Grande", value: 0 },
          ],
          institutionPerformance: [],
          totalAdoptions: 0,
          successRate: 0,
        });
      } finally {
        setLoading(false);
      }
    };

    fetchMetrics();
  }, []);

  return { metrics, loading, error };
}

// ===== HELPERS =====

function processAdoptionTrend(
  applications: Array<{ created_at: string; status: string | null }>
): AdoptionMetric[] {
  const months = ["Jan", "Fev", "Mar", "Abr", "Mai", "Jun"];
  const monthsData = months.map(() => ({
    adocoes: 0,
    aplicacoes: 0,
  }));

  const now = new Date();
  const currentMonth = now.getMonth();
  const currentYear = now.getFullYear();

  applications.forEach((app) => {
    const date = new Date(app.created_at);
    const appMonth = date.getMonth();
    const appYear = date.getFullYear();

    // Calcular diferença de meses para últimos 6 meses
    const monthDiff = (currentYear - appYear) * 12 + (currentMonth - appMonth);

    if (monthDiff >= 0 && monthDiff < 6) {
      const idx = 5 - monthDiff; // Índice inverso (mais antigo no início)
      if (idx >= 0 && idx < 6) {
        monthsData[idx].aplicacoes += 1;
        if (app.status === "approved") {
          monthsData[idx].adocoes += 1;
        }
      }
    }
  });

  return monthsData.map((data, idx) => ({
    month: months[idx],
    ...data,
  }));
}

function processSizeDistribution(
  pets: Array<{ size: string | null }>
): SizeDistribution[] {
  const distribution = {
    pequeno: 0,
    medio: 0,
    grande: 0,
  };

  pets.forEach((pet) => {
    const size = pet.size?.toLowerCase() || "medio";
    if (size in distribution) {
      distribution[size as keyof typeof distribution]++;
    }
  });

  return [
    { name: "Pequeno", value: distribution.pequeno },
    { name: "Médio", value: distribution.medio },
    { name: "Grande", value: distribution.grande },
  ];
}

async function processInstitutionPerformance(
  institutions: Array<{ id: string; name: string | null }>
): Promise<InstitutionPerformance[]> {
  if (!institutions || institutions.length === 0) return [];

  const performance: InstitutionPerformance[] = [];

  for (const inst of institutions) {
    // Contar pets por instituição
    const { count: petCount } = await supabase
      .from("pets")
      .select("id", { count: "exact", head: true })
      .eq("institution_id", inst.id);

    // Contar adoções: pets dessa instituição com aplicação aprovada
    const { data: petIds } = await supabase
      .from("pets")
      .select("id")
      .eq("institution_id", inst.id);

    let adoptionCount = 0;
    if (petIds && petIds.length > 0) {
      const { count } = await supabase
        .from("applications")
        .select("id", { count: "exact", head: true })
        .in(
          "pet_id",
          petIds.map((p: { id: string }) => p.id)
        )
        .eq("status", "approved");

      adoptionCount = count || 0;
    }

    performance.push({
      name: inst.name || "Sem nome",
      adocoes: adoptionCount,
      pets: petCount || 0,
    });
  }

  return performance;
}
