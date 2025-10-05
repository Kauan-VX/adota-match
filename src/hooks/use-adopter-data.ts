import { useEffect, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from './use-auth';

export function useAdopterData() {
  const { user } = useAuth();
  const [adopter, setAdopter] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;

    const fetchAdopter = async () => {
      const { data, error } = await supabase
        .from('adopters')
        .select('*')
        .eq('user_id', user.id)
        .maybeSingle();

      if (!error && data) {
        setAdopter(data);
      }
      setLoading(false);
    };

    fetchAdopter();
  }, [user]);

  return { adopter, loading, setAdopter };
}
