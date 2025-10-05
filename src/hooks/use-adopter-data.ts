import { useEffect, useState } from "react";
import { useAuth } from "./use-auth";
import {
  fetchAdopterWithProfile,
  type AdopterWithProfile,
} from "@/lib/utils/adopter-utils";

export function useAdopterData() {
  const { user } = useAuth();
  const [adopter, setAdopter] = useState<AdopterWithProfile | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) {
      setLoading(false);
      return;
    }

    const fetchData = async () => {
      const data = await fetchAdopterWithProfile(user.id);
      setAdopter(data);
      setLoading(false);
    };

    fetchData();
  }, [user]);

  return { adopter, loading, setAdopter };
}
