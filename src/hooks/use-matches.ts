import { useEffect, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from './use-auth';

export function useMatches() {
  const { user } = useAuth();
  const [matches, setMatches] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;

    const fetchMatches = async () => {
      // Get adopter ID
      const { data: adopterData } = await supabase
        .from('adopters')
        .select('id')
        .eq('user_id', user.id)
        .maybeSingle();

      if (!adopterData) {
        setLoading(false);
        return;
      }

      // Get matches with pet details
      const { data, error } = await supabase
        .from('matches')
        .select(`
          *,
          pets (
            *,
            institutions:institution_id (
              name,
              city
            )
          )
        `)
        .eq('adopter_id', adopterData.id)
        .order('compatibility_score', { ascending: false });

      if (!error && data) {
        setMatches(data);
      }
      setLoading(false);
    };

    fetchMatches();
  }, [user]);

  return { matches, loading, setMatches };
}
