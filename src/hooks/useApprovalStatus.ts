import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useUserRole } from './useUserRole';

export const useApprovalStatus = () => {
  const { role } = useUserRole();
  const [approvalStatus, setApprovalStatus] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchApprovalStatus = async () => {
      if (!role || (role !== 'vendor' && role !== 'writer')) {
        setApprovalStatus('approved'); // Clients and admins don't need approval
        setLoading(false);
        return;
      }

      try {
        const { data: { user } } = await supabase.auth.getUser();
        
        if (!user) {
          setApprovalStatus(null);
          setLoading(false);
          return;
        }

        const tableName = role === 'vendor' ? 'vendor_profiles' : 'writer_profiles';
        
        if (role === 'vendor') {
          const { data, error } = await supabase
            .from('vendor_profiles')
            .select('approval_status')
            .eq('user_id', user.id)
            .maybeSingle();

          if (error) {
            console.error('Error fetching approval status:', error);
            setApprovalStatus(null);
          } else {
            setApprovalStatus(data?.approval_status || null);
          }
        } else {
          const { data, error } = await supabase
            .from('writer_profiles')
            .select('approval_status')
            .eq('user_id', user.id)
            .maybeSingle();

          if (error) {
            console.error('Error fetching approval status:', error);
            setApprovalStatus(null);
          } else {
            setApprovalStatus(data?.approval_status || null);
          }
        }
      } catch (error) {
        console.error('Error in fetchApprovalStatus:', error);
        setApprovalStatus(null);
      } finally {
        setLoading(false);
      }
    };

    fetchApprovalStatus();
  }, [role]);

  return { approvalStatus, loading };
};
