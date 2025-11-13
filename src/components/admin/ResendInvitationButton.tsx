import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { RefreshCw } from 'lucide-react';

interface ResendInvitationButtonProps {
  email: string;
  role: 'client' | 'vendor' | 'writer';
  onResent?: () => void;
}

export const ResendInvitationButton = ({ email, role, onResent }: ResendInvitationButtonProps) => {
  const [hasPendingInvite, setHasPendingInvite] = useState(false);
  const [loading, setLoading] = useState(false);
  const [checking, setChecking] = useState(true);
  const { toast } = useToast();

  useEffect(() => {
    checkPendingInvitation();
  }, [email]);

  const checkPendingInvitation = async () => {
    try {
      setChecking(true);
      const { data, error } = await supabase
        .from('invitations')
        .select('id')
        .eq('email', email)
        .eq('status', 'pending')
        .maybeSingle();

      if (error) throw error;
      setHasPendingInvite(!!data);
    } catch (error) {
      console.error('Error checking invitation:', error);
    } finally {
      setChecking(false);
    }
  };

  const handleResend = async () => {
    try {
      setLoading(true);
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) {
        toast({
          title: 'Error',
          description: 'You must be logged in',
          variant: 'destructive',
        });
        return;
      }

      const { error } = await supabase.functions.invoke('send-invitation', {
        body: {
          email,
          role,
          profileData: {},
        },
      });

      if (error) throw error;

      toast({
        title: 'Success',
        description: 'Invitation resent successfully',
      });

      onResent?.();
      await checkPendingInvitation();
    } catch (error: any) {
      console.error('Error resending invitation:', error);
      toast({
        title: 'Error',
        description: error.message || 'Failed to resend invitation',
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };

  if (checking) return null;
  if (!hasPendingInvite) return null;

  return (
    <Button
      size="sm"
      variant="outline"
      onClick={handleResend}
      disabled={loading}
      className="gap-1"
    >
      <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
      Resend Invite
    </Button>
  );
};
