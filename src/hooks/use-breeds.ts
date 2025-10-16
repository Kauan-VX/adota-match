import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";

export interface Breed {
  id: string;
  name: string;
  species: "dog" | "cat" | "other";
  description: string | null;
  historical_purpose: string | null;
  temperament_traits: string[] | null;
  energy_level: "baixa" | "media" | "alta" | null;
  size_category: "pequeno" | "medio" | "grande" | null;
  good_with_children: boolean;
  good_with_other_dogs: boolean;
  good_with_cats: boolean;
  apartment_friendly: boolean;
  grooming_needs: "baixo" | "medio" | "alto" | null;
  shedding_level: "baixo" | "medio" | "alto" | null;
  vocalization_level: "baixo" | "medio" | "alto" | null;
  exercise_needs: "baixo" | "medio" | "alto" | null;
  training_difficulty: "facil" | "medio" | "dificil" | null;
  recommended_experience:
    | "nenhuma"
    | "basica"
    | "intermediaria"
    | "avancada"
    | null;
  common_health_issues: string[] | null;
  average_lifespan_years: number | null;
  fun_facts: string | null;
  care_tips: string | null;
  is_active: boolean;
}

export function useBreeds(species?: "dog" | "cat" | "other") {
  const [breeds, setBreeds] = useState<Breed[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchBreeds = async () => {
      try {
        setLoading(true);
        setError(null);

        let query = supabase
          .from("breeds" as any)
          .select("*")
          .eq("is_active", true)
          .order("name");

        if (species) {
          query = query.eq("species", species);
        }

        const { data, error: fetchError } = await query;

        if (fetchError) throw fetchError;

        setBreeds((data as any[]) || []);
      } catch (err) {
        console.error("Erro ao buscar raças:", err);
        setError(err instanceof Error ? err.message : "Erro ao buscar raças");
      } finally {
        setLoading(false);
      }
    };

    fetchBreeds();

    // subscribe to realtime changes so other clients see updates immediately
    const channel = supabase
      .channel("public:breeds")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "breeds" },
        (payload: any) => {
          try {
            const eventType =
              payload.eventType || payload.type || payload.event;
            const newRow = payload.new ?? payload.record ?? null;
            const oldRow = payload.old ?? null;

            if (eventType === "INSERT") {
              if (
                newRow.is_active &&
                (!species || newRow.species === species)
              ) {
                setBreeds((prev) => {
                  const exists = prev.find((b) => b.id === newRow.id);
                  if (exists) return prev;
                  return [...prev, newRow].sort((a, b) =>
                    a.name.localeCompare(b.name)
                  );
                });
              }
            } else if (eventType === "UPDATE") {
              setBreeds((prev) => {
                return prev
                  .map((b) => (b.id === newRow.id ? { ...b, ...newRow } : b))
                  .filter((b) => (species ? b.species === species : true))
                  .filter((b) => b.is_active);
              });
            } else if (eventType === "DELETE") {
              setBreeds((prev) => prev.filter((b) => b.id !== oldRow.id));
            }
          } catch (e) {
            console.error("useBreeds realtime handler error", e);
          }
        }
      )
      .subscribe();

    return () => {
      try {
        channel.unsubscribe();
      } catch (e) {
        // ignore
      }
    };
  }, [species]);

  const refetch = async () => {
    try {
      setLoading(true);
      setError(null);

      let query = supabase
        .from("breeds" as any)
        .select("*")
        .eq("is_active", true)
        .order("name");

      if (species) {
        query = query.eq("species", species);
      }

      const { data, error: fetchError } = await query;

      if (fetchError) throw fetchError;

      setBreeds((data as any[]) || []);
    } catch (err) {
      console.error("Erro ao buscar raças:", err);
      setError(err instanceof Error ? err.message : "Erro ao buscar raças");
    } finally {
      setLoading(false);
    }
  };

  return {
    breeds,
    loading,
    error,
    refetch,
  };
}
