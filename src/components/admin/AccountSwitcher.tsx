import { useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Users, RefreshCw, Loader2 } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import type { Database } from '@/integrations/supabase/types';

type AppRole = Database['public']['Enums']['app_role'];

interface UserWithRole {
  id: string;
  email: string;
  display_name: string | null;
  role: AppRole | 'N/A';
  created_at: string;
}

export const AccountSwitcher = () => {
  const [open, setOpen] = useState(false);
  const [users, setUsers] = useState<UserWithRole[]>([]);
  const [loading, setLoading] = useState(false);
  const [switchingTo, setSwitchingTo] = useState<string | null>(null);
  const { toast } = useToast();

  const loadUsers = async () => {
    setLoading(true);
    try {
      // Fetch profiles
      const { data: profiles, error: profilesError } = await supabase
        .from('profiles')
        .select('id, display_name, created_at')
        .order('created_at', { ascending: false })
        .limit(20);

      if (profilesError) throw profilesError;

      // Fetch roles for each user
      const usersWithRoles = await Promise.all(
        (profiles || []).map(async (profile) => {
          const { data: roleData } = await supabase
            .from('user_roles')
            .select('role')
            .eq('user_id', profile.id)
            .maybeSingle();

          // Get email from auth (via edge function since we can't access auth.users directly)
          return {
            id: profile.id,
            email: profile.display_name || 'N/A', // We'll use display_name as fallback
            display_name: profile.display_name,
            role: roleData?.role || 'N/A' as AppRole | 'N/A',
            created_at: profile.created_at,
          };
        })
      );

      setUsers(usersWithRoles);
    } catch (error) {
      console.error('Error loading users:', error);
      toast({
        title: 'Error',
        description: 'Failed to load users',
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };

  const handleSwitchAccount = async (userId: string) => {
    setSwitchingTo(userId);
    try {
      // Call edge function to generate a sign-in link
      const { data, error } = await supabase.functions.invoke('switch-account', {
        body: { targetUserId: userId },
      });

      if (error) throw error;

      if (data?.sessionToken) {
        // Sign out current user
        await supabase.auth.signOut();
        
        // Sign in with the new session token
        const { error: signInError } = await supabase.auth.setSession({
          access_token: data.sessionToken.access_token,
          refresh_token: data.sessionToken.refresh_token,
        });

        if (signInError) throw signInError;

        toast({
          title: 'Success',
          description: 'Switched account successfully',
        });

        setOpen(false);
        
        // Reload the page to update all auth state
        window.location.reload();
      }
    } catch (error: any) {
      console.error('Error switching account:', error);
      toast({
        title: 'Error',
        description: error.message || 'Failed to switch account',
        variant: 'destructive',
      });
    } finally {
      setSwitchingTo(null);
    }
  };

  const getRoleBadgeColor = (role: string) => {
    switch (role) {
      case 'admin':
        return 'bg-destructive';
      case 'vendor':
        return 'bg-secondary';
      case 'writer':
        return 'bg-accent';
      case 'client':
        return 'bg-primary';
      default:
        return 'bg-muted';
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button
          variant="outline"
          size="sm"
          className="gap-2"
          onClick={loadUsers}
        >
          <Users className="h-4 w-4" />
          <span className="hidden sm:inline">Switch Account</span>
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-3xl max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Switch Test Account</DialogTitle>
          <DialogDescription>
            Select an account to switch to. This will log you out and sign you in as the selected user.
          </DialogDescription>
        </DialogHeader>

        {loading ? (
          <div className="flex items-center justify-center py-8">
            <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
          </div>
        ) : (
          <div className="mt-4">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>User</TableHead>
                  <TableHead>Role</TableHead>
                  <TableHead>Joined</TableHead>
                  <TableHead>Action</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {users.map((user) => (
                  <TableRow key={user.id}>
                    <TableCell>
                      <div>
                        <div className="font-medium">{user.display_name || 'N/A'}</div>
                        <div className="text-xs text-muted-foreground">{user.id.slice(0, 8)}...</div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge className={getRoleBadgeColor(user.role)}>
                        {user.role}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-sm text-muted-foreground">
                      {new Date(user.created_at).toLocaleDateString()}
                    </TableCell>
                    <TableCell>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => handleSwitchAccount(user.id)}
                        disabled={switchingTo !== null}
                        className="gap-1"
                      >
                        {switchingTo === user.id ? (
                          <>
                            <Loader2 className="h-3 w-3 animate-spin" />
                            Switching...
                          </>
                        ) : (
                          <>
                            <RefreshCw className="h-3 w-3" />
                            Switch
                          </>
                        )}
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>

            {users.length === 0 && (
              <div className="text-center py-8 text-muted-foreground">
                No users found
              </div>
            )}
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
};
