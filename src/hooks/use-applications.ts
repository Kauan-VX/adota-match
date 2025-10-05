import { useEffect, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from './use-auth';

export function useApplications(type: 'adopter' | 'institution') {
  const { user } = useAuth();
  const [applications, setApplications] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;

    const fetchApplications = async () => {
      if (type === 'adopter') {
        // Get adopter's applications
        const { data: adopterData } = await supabase
          .from('adopters')
          .select('id')
          .eq('user_id', user.id)
          .maybeSingle();

        if (!adopterData) {
          setLoading(false);
          return;
        }

        const { data, error } = await supabase
          .from('applications')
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
          .eq('adopter_id', adopterData.id);

        if (!error && data) {
          setApplications(data);
        }
      } else {
        // Get institution's applications
        const { data: institutionData } = await supabase
          .from('institutions')
          .select('id')
          .eq('user_id', user.id)
          .maybeSingle();

        if (!institutionData) {
          setLoading(false);
          return;
        }

        const { data, error } = await supabase
          .from('applications')
          .select(`
            *,
            pets!inner (
              *
            ),
            adopters (
              *,
              profiles:user_id (
                full_name,
                email,
                phone
              )
            )
          `)
          .eq('pets.institution_id', institutionData.id);

        if (!error && data) {
          setApplications(data);
        }
      }

      setLoading(false);
    };

    fetchApplications();
  }, [user, type]);

  return { applications, loading, setApplications };
}
