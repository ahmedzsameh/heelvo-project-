import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import AdminLayout from '@/components/admin/AdminLayout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '@/components/ui/alert-dialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useToast } from '@/hooks/use-toast';
import { Mail, X, RefreshCw, Clock } from 'lucide-react';

const AdminInvitations = () => {
  const [invitations, setInvitations] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [cancelDialogOpen, setCancelDialogOpen] = useState(false);
  const [expireDialogOpen, setExpireDialogOpen] = useState(false);
  const [selectedInvitation, setSelectedInvitation] = useState<any>(null);
  const { toast } = useToast();

  useEffect(() => {
    loadInvitations();
  }, []);

  const loadInvitations = async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('invitations')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;
      setInvitations(data || []);
    } catch (error) {
      console.error('Error loading invitations:', error);
      toast({
        title: 'Error',
        description: 'Failed to load invitations',
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };

  const handleResendInvitation = async (invitation: any) => {
    try {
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
          email: invitation.email,
          role: invitation.role,
          profileData: invitation.profile_data || {},
        },
      });

      if (error) throw error;

      toast({
        title: 'Success',
        description: 'Invitation resent successfully',
      });

      loadInvitations();
    } catch (error: any) {
      console.error('Error resending invitation:', error);
      toast({
        title: 'Error',
        description: error.message || 'Failed to resend invitation',
        variant: 'destructive',
      });
    }
  };

  const handleCancelInvitation = async () => {
    if (!selectedInvitation) return;

    try {
      const { error } = await supabase
        .from('invitations')
        .update({ status: 'rejected' })
        .eq('id', selectedInvitation.id);

      if (error) throw error;

      toast({
        title: 'Success',
        description: 'Invitation cancelled',
      });

      setCancelDialogOpen(false);
      setSelectedInvitation(null);
      loadInvitations();
    } catch (error) {
      console.error('Error cancelling invitation:', error);
      toast({
        title: 'Error',
        description: 'Failed to cancel invitation',
        variant: 'destructive',
      });
    }
  };

  const handleExpireInvitation = async () => {
    if (!selectedInvitation) return;

    try {
      const { error } = await supabase
        .from('invitations')
        .update({ status: 'expired' })
        .eq('id', selectedInvitation.id);

      if (error) throw error;

      toast({
        title: 'Success',
        description: 'Invitation marked as expired',
      });

      setExpireDialogOpen(false);
      setSelectedInvitation(null);
      loadInvitations();
    } catch (error) {
      console.error('Error expiring invitation:', error);
      toast({
        title: 'Error',
        description: 'Failed to expire invitation',
        variant: 'destructive',
      });
    }
  };

  const getStatusBadgeColor = (status: string) => {
    switch (status) {
      case 'pending':
        return 'bg-yellow-500';
      case 'accepted':
        return 'bg-green-500';
      case 'expired':
        return 'bg-gray-500';
      case 'rejected':
        return 'bg-red-500';
      default:
        return 'bg-muted';
    }
  };

  const roleLabels = {
    client: 'Client',
    vendor: 'Vendor',
    writer: 'Writer'
  };

  const pendingInvitations = invitations.filter(i => i.status === 'pending');
  const acceptedInvitations = invitations.filter(i => i.status === 'accepted');
  const expiredInvitations = invitations.filter(i => i.status === 'expired');
  const rejectedInvitations = invitations.filter(i => i.status === 'rejected');

  const InvitationTable = ({ invitations }: { invitations: any[] }) => (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Email</TableHead>
          <TableHead>Role</TableHead>
          <TableHead>Status</TableHead>
          <TableHead>Sent</TableHead>
          <TableHead>Expires</TableHead>
          <TableHead>Actions</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {invitations.map((invitation) => (
          <TableRow key={invitation.id}>
            <TableCell className="font-medium">{invitation.email}</TableCell>
            <TableCell>
              <Badge variant="outline">{roleLabels[invitation.role as keyof typeof roleLabels]}</Badge>
            </TableCell>
            <TableCell>
              <Badge className={getStatusBadgeColor(invitation.status)}>
                {invitation.status}
              </Badge>
            </TableCell>
            <TableCell>{new Date(invitation.created_at).toLocaleDateString()}</TableCell>
            <TableCell>
              {invitation.status === 'pending' && new Date(invitation.expires_at) < new Date() ? (
                <span className="text-destructive">Expired</span>
              ) : (
                new Date(invitation.expires_at).toLocaleDateString()
              )}
            </TableCell>
            <TableCell>
              <div className="flex gap-2">
                {invitation.status === 'pending' && (
                  <>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => handleResendInvitation(invitation)}
                      className="gap-1"
                    >
                      <RefreshCw className="h-4 w-4" />
                      Resend
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => {
                        setSelectedInvitation(invitation);
                        setExpireDialogOpen(true);
                      }}
                      className="gap-1"
                    >
                      <Clock className="h-4 w-4" />
                      Expire
                    </Button>
                    <Button
                      size="sm"
                      variant="destructive"
                      onClick={() => {
                        setSelectedInvitation(invitation);
                        setCancelDialogOpen(true);
                      }}
                      className="gap-1"
                    >
                      <X className="h-4 w-4" />
                      Cancel
                    </Button>
                  </>
                )}
                {invitation.status === 'expired' && (
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => handleResendInvitation(invitation)}
                    className="gap-1"
                  >
                    <RefreshCw className="h-4 w-4" />
                    Resend
                  </Button>
                )}
              </div>
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );

  return (
    <AdminLayout>
      <div className="container mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-4xl font-bold mb-2">Invitation Management</h1>
          <p className="text-muted-foreground">Track and manage all user invitations</p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>All Invitations ({invitations.length})</CardTitle>
            <CardDescription>View and manage invitation status</CardDescription>
          </CardHeader>
          <CardContent>
            {loading ? (
              <p className="text-center py-8">Loading...</p>
            ) : (
              <Tabs defaultValue="pending">
                <TabsList className="grid w-full grid-cols-5">
                  <TabsTrigger value="pending">Pending ({pendingInvitations.length})</TabsTrigger>
                  <TabsTrigger value="accepted">Accepted ({acceptedInvitations.length})</TabsTrigger>
                  <TabsTrigger value="expired">Expired ({expiredInvitations.length})</TabsTrigger>
                  <TabsTrigger value="rejected">Cancelled ({rejectedInvitations.length})</TabsTrigger>
                  <TabsTrigger value="all">All ({invitations.length})</TabsTrigger>
                </TabsList>

                <TabsContent value="pending" className="mt-4">
                  {pendingInvitations.length === 0 ? (
                    <p className="text-muted-foreground text-center py-8">No pending invitations</p>
                  ) : (
                    <InvitationTable invitations={pendingInvitations} />
                  )}
                </TabsContent>

                <TabsContent value="accepted" className="mt-4">
                  {acceptedInvitations.length === 0 ? (
                    <p className="text-muted-foreground text-center py-8">No accepted invitations</p>
                  ) : (
                    <InvitationTable invitations={acceptedInvitations} />
                  )}
                </TabsContent>

                <TabsContent value="expired" className="mt-4">
                  {expiredInvitations.length === 0 ? (
                    <p className="text-muted-foreground text-center py-8">No expired invitations</p>
                  ) : (
                    <InvitationTable invitations={expiredInvitations} />
                  )}
                </TabsContent>

                <TabsContent value="rejected" className="mt-4">
                  {rejectedInvitations.length === 0 ? (
                    <p className="text-muted-foreground text-center py-8">No cancelled invitations</p>
                  ) : (
                    <InvitationTable invitations={rejectedInvitations} />
                  )}
                </TabsContent>

                <TabsContent value="all" className="mt-4">
                  <InvitationTable invitations={invitations} />
                </TabsContent>
              </Tabs>
            )}
          </CardContent>
        </Card>

        {/* Cancel Confirmation Dialog */}
        <AlertDialog open={cancelDialogOpen} onOpenChange={setCancelDialogOpen}>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Cancel Invitation?</AlertDialogTitle>
              <AlertDialogDescription>
                This will cancel the invitation for {selectedInvitation?.email}. They will not be able to use this invitation link.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>No, Keep It</AlertDialogCancel>
              <AlertDialogAction onClick={handleCancelInvitation}>Yes, Cancel</AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>

        {/* Expire Confirmation Dialog */}
        <AlertDialog open={expireDialogOpen} onOpenChange={setExpireDialogOpen}>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Mark as Expired?</AlertDialogTitle>
              <AlertDialogDescription>
                This will mark the invitation for {selectedInvitation?.email} as expired. You can resend it later if needed.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Cancel</AlertDialogCancel>
              <AlertDialogAction onClick={handleExpireInvitation}>Mark Expired</AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </div>
    </AdminLayout>
  );
};

export default AdminInvitations;
