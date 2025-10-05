import { useEffect, useState } from "react";
import { useAuth } from "./use-auth";
import {
  fetchAdopterWithProfile,
  updateAdopterProfile,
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

  const updateProfile = async (profileData: any, adopterData: any) => {
    if (!user) return { success: false, error: "User not authenticated" };
    
    const result = await updateAdopterProfile(user.id, profileData, adopterData);
    
    if (result.success) {
      // Refresh adopter data
      const updatedData = await fetchAdopterWithProfile(user.id);
      setAdopter(updatedData);
    }
    
    return result;
  };

  return { adopter, loading, setAdopter, updateProfile };
}
