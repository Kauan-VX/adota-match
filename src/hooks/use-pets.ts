import { useEffect, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';

export function usePets(institutionId?: string) {
  const [pets, setPets] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchPets = async () => {
      let query = supabase
        .from('pets')
        .select(`
          *,
          institutions:institution_id (
            id,
            name,
            city
          )
        `)
        .eq('is_available', true);

      if (institutionId) {
        query = query.eq('institution_id', institutionId);
      }

      const { data, error } = await query;

      if (!error && data) {
        setPets(data);
      }
      setLoading(false);
    };

    fetchPets();
  }, [institutionId]);

  return { pets, loading, setPets };
}
