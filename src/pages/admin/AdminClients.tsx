import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import AdminLayout from '@/components/admin/AdminLayout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '@/components/ui/alert-dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import { useToast } from '@/hooks/use-toast';
import { UserPlus, Edit, Trash2, Mail } from 'lucide-react';
import { InviteDialog } from '@/components/admin/InviteDialog';
import { ResendInvitationButton } from '@/components/admin/ResendInvitationButton';
import { ResetPasswordButton } from '@/components/admin/ResetPasswordButton';

const AdminClients = () => {
  const [clients, setClients] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [inviteDialogOpen, setInviteDialogOpen] = useState(false);
  const [createDialogOpen, setCreateDialogOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [selectedClient, setSelectedClient] = useState<any>(null);
  const [clientToDelete, setClientToDelete] = useState<any>(null);
  const [formData, setFormData] = useState({
    full_name: '',
    phone_number: '',
    city: '',
    date_of_birth: '',
    wellness_interests: '',
    how_heard_about: '',
    additional_info: ''
  });
  const { toast } = useToast();

  useEffect(() => {
    loadClients();
  }, []);

  const loadClients = async () => {
    try {
      setLoading(true);
      const { data: clientProfiles, error } = await supabase
        .from('client_profiles')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;
      
      setClients(clientProfiles || []);
    } catch (error) {
      console.error('Error loading clients:', error);
      toast({
        title: 'Error',
        description: 'Failed to load clients',
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (client: any) => {
    setSelectedClient(client);
    setFormData({
      full_name: client.full_name || '',
      phone_number: client.phone_number || '',
      city: client.city || '',
      date_of_birth: client.date_of_birth || '',
      wellness_interests: Array.isArray(client.wellness_interests) ? client.wellness_interests.join(', ') : '',
      how_heard_about: client.how_heard_about || '',
      additional_info: client.additional_info || ''
    });
    setEditDialogOpen(true);
  };

  const handleCreate = () => {
    setFormData({
      full_name: '',
      phone_number: '',
      city: '',
      date_of_birth: '',
      wellness_interests: '',
      how_heard_about: '',
      additional_info: ''
    });
    setCreateDialogOpen(true);
  };

  const handleSaveEdit = async () => {
    if (!selectedClient) return;

    try {
      const { error } = await supabase
        .from('client_profiles')
        .update({
          full_name: formData.full_name,
          phone_number: formData.phone_number,
          city: formData.city,
          date_of_birth: formData.date_of_birth || null,
          wellness_interests: formData.wellness_interests ? formData.wellness_interests.split(',').map(s => s.trim()) : null,
          how_heard_about: formData.how_heard_about,
          additional_info: formData.additional_info
        })
        .eq('id', selectedClient.id);

      if (error) throw error;

      toast({
        title: 'Success',
        description: 'Client profile updated successfully',
      });

      setEditDialogOpen(false);
      setSelectedClient(null);
      loadClients();
    } catch (error) {
      console.error('Error updating client:', error);
      toast({
        title: 'Error',
        description: 'Failed to update client profile',
        variant: 'destructive',
      });
    }
  };

  const handleCreateClient = async () => {
    try {
      if (!formData.full_name) {
        toast({
          title: 'Error',
          description: 'Full name is required',
          variant: 'destructive',
        });
        return;
      }

      // Generate temporary password
      const tempPassword = Math.random().toString(36).slice(-8) + 'A1!';

      const { error } = await supabase.functions.invoke('create-user', {
        body: {
          email: formData.full_name.toLowerCase().replace(/\s+/g, '.') + '@temp.com',
          password: tempPassword,
          role: 'client',
          profileData: {
            full_name: formData.full_name,
            phone_number: formData.phone_number,
            city: formData.city,
            date_of_birth: formData.date_of_birth || null,
            wellness_interests: formData.wellness_interests ? formData.wellness_interests.split(',').map(s => s.trim()) : null,
            how_heard_about: formData.how_heard_about,
            additional_info: formData.additional_info,
          },
        },
      });

      if (error) throw error;

      toast({
        title: 'Success',
        description: 'Client created successfully',
      });

      setCreateDialogOpen(false);
      loadClients();
    } catch (error) {
      console.error('Error creating client:', error);
      toast({
        title: 'Error',
        description: 'Failed to create client',
        variant: 'destructive',
      });
    }
  };

  const handleToggleActive = async (client: any) => {
    try {
      const { error } = await supabase
        .from('client_profiles')
        .update({ is_active: !client.is_active })
        .eq('id', client.id);

      if (error) throw error;

      toast({
        title: 'Success',
        description: `Client ${!client.is_active ? 'activated' : 'deactivated'} successfully`,
      });

      loadClients();
    } catch (error) {
      console.error('Error toggling client status:', error);
      toast({
        title: 'Error',
        description: 'Failed to update client status',
        variant: 'destructive',
      });
    }
  };

  const handleOpenDeleteDialog = (client: any) => {
    setClientToDelete(client);
    setDeleteDialogOpen(true);
  };

  const handleDeleteClient = async () => {
    if (!clientToDelete) return;

    try {
      const { error } = await supabase.functions.invoke('delete-user', {
        body: { userId: clientToDelete.user_id },
      });

      if (error) throw error;

      toast({
        title: 'Success',
        description: 'Client deleted successfully',
      });

      setDeleteDialogOpen(false);
      setClientToDelete(null);
      loadClients();
    } catch (error) {
      console.error('Error deleting client:', error);
      toast({
        title: 'Error',
        description: 'Failed to delete client',
        variant: 'destructive',
      });
    }
  };

  return (
    <AdminLayout>
      <div className="container mx-auto px-4 py-8">
        <div className="mb-8 flex justify-between items-center">
          <div>
            <h1 className="text-4xl font-bold mb-2">Client Management</h1>
            <p className="text-muted-foreground">View and manage registered clients</p>
          </div>
          <div className="flex gap-2">
            <Button onClick={() => setInviteDialogOpen(true)} variant="outline" className="gap-2">
              <Mail className="h-4 w-4" />
              Send Invitation
            </Button>
            <Button onClick={handleCreate} className="gap-2">
              <UserPlus className="h-4 w-4" />
              Create New Client
            </Button>
          </div>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>All Clients ({clients.length})</CardTitle>
            <CardDescription>Manage client accounts and profiles</CardDescription>
          </CardHeader>
          <CardContent>
            {loading ? (
              <p className="text-center py-8">Loading...</p>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Full Name</TableHead>
                    <TableHead>City</TableHead>
                    <TableHead>Phone</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Joined</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {clients.map((client) => (
                    <TableRow key={client.id}>
                      <TableCell className="font-medium">{client.full_name || 'N/A'}</TableCell>
                      <TableCell>{client.city || 'N/A'}</TableCell>
                      <TableCell>{client.phone_number || 'N/A'}</TableCell>
                      <TableCell>
                        <Badge className={client.is_active ? 'bg-primary' : 'bg-muted'}>
                          {client.is_active ? 'Active' : 'Inactive'}
                        </Badge>
                      </TableCell>
                      <TableCell>{new Date(client.created_at).toLocaleDateString()}</TableCell>
                      <TableCell>
                        <div className="flex gap-2 items-center flex-wrap">
                          <ResetPasswordButton
                            userId={client.user_id}
                            email={client.email || ''}
                            userName={client.full_name || 'User'}
                          />
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => handleEdit(client)}
                            className="gap-1"
                          >
                            <Edit className="h-4 w-4" />
                            Edit
                          </Button>
                          <Switch
                            checked={client.is_active}
                            onCheckedChange={() => handleToggleActive(client)}
                          />
                          <Button
                            size="sm"
                            variant="destructive"
                            onClick={() => handleOpenDeleteDialog(client)}
                            className="gap-1"
                          >
                            <Trash2 className="h-4 w-4" />
                            Delete
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </CardContent>
        </Card>

        {/* Edit Dialog */}
        <Dialog open={editDialogOpen} onOpenChange={setEditDialogOpen}>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>Edit Client Profile</DialogTitle>
              <DialogDescription>Update client information</DialogDescription>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Full Name *</Label>
                  <Input
                    value={formData.full_name}
                    onChange={(e) => setFormData({ ...formData, full_name: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <Label>Phone Number</Label>
                  <Input
                    value={formData.phone_number}
                    onChange={(e) => setFormData({ ...formData, phone_number: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <Label>City</Label>
                  <Input
                    value={formData.city}
                    onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <Label>Date of Birth</Label>
                  <Input
                    type="date"
                    value={formData.date_of_birth}
                    onChange={(e) => setFormData({ ...formData, date_of_birth: e.target.value })}
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label>Wellness Interests (comma-separated)</Label>
                <Input
                  value={formData.wellness_interests}
                  onChange={(e) => setFormData({ ...formData, wellness_interests: e.target.value })}
                  placeholder="yoga, meditation, fitness"
                />
              </div>
              <div className="space-y-2">
                <Label>How Heard About Us</Label>
                <Input
                  value={formData.how_heard_about}
                  onChange={(e) => setFormData({ ...formData, how_heard_about: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label>Additional Information</Label>
                <Textarea
                  value={formData.additional_info}
                  onChange={(e) => setFormData({ ...formData, additional_info: e.target.value })}
                  rows={3}
                />
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setEditDialogOpen(false)}>
                Cancel
              </Button>
              <Button onClick={handleSaveEdit}>Save Changes</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* Create Dialog */}
        <Dialog open={createDialogOpen} onOpenChange={setCreateDialogOpen}>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>Create New Client</DialogTitle>
              <DialogDescription>Add a new client profile</DialogDescription>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Full Name *</Label>
                  <Input
                    value={formData.full_name}
                    onChange={(e) => setFormData({ ...formData, full_name: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <Label>Phone Number</Label>
                  <Input
                    value={formData.phone_number}
                    onChange={(e) => setFormData({ ...formData, phone_number: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <Label>City</Label>
                  <Input
                    value={formData.city}
                    onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <Label>Date of Birth</Label>
                  <Input
                    type="date"
                    value={formData.date_of_birth}
                    onChange={(e) => setFormData({ ...formData, date_of_birth: e.target.value })}
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label>Wellness Interests (comma-separated)</Label>
                <Input
                  value={formData.wellness_interests}
                  onChange={(e) => setFormData({ ...formData, wellness_interests: e.target.value })}
                  placeholder="yoga, meditation, fitness"
                />
              </div>
              <div className="space-y-2">
                <Label>How Heard About Us</Label>
                <Input
                  value={formData.how_heard_about}
                  onChange={(e) => setFormData({ ...formData, how_heard_about: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label>Additional Information</Label>
                <Textarea
                  value={formData.additional_info}
                  onChange={(e) => setFormData({ ...formData, additional_info: e.target.value })}
                  rows={3}
                />
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setCreateDialogOpen(false)}>
                Cancel
              </Button>
              <Button onClick={handleCreateClient}>Create Client</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* Delete Confirmation Dialog */}
        <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Are you sure?</AlertDialogTitle>
              <AlertDialogDescription>
                This will permanently delete the client account for {clientToDelete?.full_name}.
                This action cannot be undone.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Cancel</AlertDialogCancel>
              <AlertDialogAction onClick={handleDeleteClient}>Delete</AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>

        {/* Invite Dialog */}
        <InviteDialog
          open={inviteDialogOpen}
          onOpenChange={setInviteDialogOpen}
          role="client"
          onInviteSent={loadClients}
        />
      </div>
    </AdminLayout>
  );
};

export default AdminClients;