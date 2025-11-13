import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import AdminLayout from '@/components/admin/AdminLayout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '@/components/ui/alert-dialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import { useToast } from '@/hooks/use-toast';
import { Check, X, Edit, Trash2, UserPlus, Mail } from 'lucide-react';
import { InviteDialog } from '@/components/admin/InviteDialog';
import { ResendInvitationButton } from '@/components/admin/ResendInvitationButton';
import { ResetPasswordButton } from '@/components/admin/ResetPasswordButton';

const AdminWriters = () => {
  const [writers, setWriters] = useState<any[]>([]);
  const [pendingWriters, setPendingWriters] = useState<any[]>([]);
  const [approvedWriters, setApprovedWriters] = useState<any[]>([]);
  const [rejectedWriters, setRejectedWriters] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [inviteDialogOpen, setInviteDialogOpen] = useState(false);
  const [createDialogOpen, setCreateDialogOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [selectedWriter, setSelectedWriter] = useState<any>(null);
  const [writerToDelete, setWriterToDelete] = useState<any>(null);
  const [formData, setFormData] = useState({
    full_name: '',
    full_name_arabic: '',
    bio: '',
    bio_arabic: '',
    specializations: '',
    instagram: '',
    twitter: '',
    linkedin: '',
    blog_website: ''
  });
  const { toast } = useToast();

  useEffect(() => {
    loadWriters();
  }, []);

  const loadWriters = async () => {
    try {
      setLoading(true);
      const { data: writersData, error } = await supabase
        .from('writer_profiles')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;

      // Get user emails
      const writersWithEmails = await Promise.all(
        (writersData || []).map(async (writer) => {
          const { data: { user } } = await supabase.auth.admin.getUserById(writer.user_id);
          return {
            ...writer,
            email: user?.email || null
          };
        })
      );

      setWriters(writersWithEmails);
      setPendingWriters(writersWithEmails?.filter(w => w.approval_status === 'pending') || []);
      setApprovedWriters(writersWithEmails?.filter(w => w.approval_status === 'approved') || []);
      setRejectedWriters(writersWithEmails?.filter(w => w.approval_status === 'rejected') || []);
    } catch (error) {
      console.error('Error loading writers:', error);
      toast({
        title: 'Error',
        description: 'Failed to load writers',
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };

  const handleApproveWriter = async (writer: any) => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const { error } = await supabase.functions.invoke('approve-registration', {
        body: {
          profileId: writer.id,
          profileType: 'writer',
          status: 'approved',
          adminId: user.id,
        },
      });

      if (error) throw error;

      toast({
        title: 'Approved',
        description: 'Writer registration approved',
      });

      loadWriters();
    } catch (error) {
      console.error('Error approving writer:', error);
      toast({
        title: 'Error',
        description: 'Failed to approve writer',
        variant: 'destructive',
      });
    }
  };

  const handleRejectWriter = async (writer: any) => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const { error } = await supabase.functions.invoke('approve-registration', {
        body: {
          profileId: writer.id,
          profileType: 'writer',
          status: 'rejected',
          adminId: user.id,
        },
      });

      if (error) throw error;

      toast({
        title: 'Rejected',
        description: 'Writer registration rejected',
      });

      loadWriters();
    } catch (error) {
      console.error('Error rejecting writer:', error);
      toast({
        title: 'Error',
        description: 'Failed to reject writer',
        variant: 'destructive',
      });
    }
  };

  const handleEdit = (writer: any) => {
    setSelectedWriter(writer);
    setFormData({
      full_name: writer.full_name || '',
      full_name_arabic: writer.full_name_arabic || '',
      bio: writer.bio || '',
      bio_arabic: writer.bio_arabic || '',
      specializations: Array.isArray(writer.specializations) ? writer.specializations.join(', ') : '',
      instagram: writer.instagram || '',
      twitter: writer.twitter || '',
      linkedin: writer.linkedin || '',
      blog_website: writer.blog_website || ''
    });
    setEditDialogOpen(true);
  };

  const handleCreate = () => {
    setFormData({
      full_name: '',
      full_name_arabic: '',
      bio: '',
      bio_arabic: '',
      specializations: '',
      instagram: '',
      twitter: '',
      linkedin: '',
      blog_website: ''
    });
    setCreateDialogOpen(true);
  };

  const handleSaveEdit = async () => {
    if (!selectedWriter) return;

    try {
      const { error } = await supabase
        .from('writer_profiles')
        .update({
          full_name: formData.full_name,
          full_name_arabic: formData.full_name_arabic,
          bio: formData.bio,
          bio_arabic: formData.bio_arabic,
          specializations: formData.specializations ? formData.specializations.split(',').map(s => s.trim()) : null,
          instagram: formData.instagram,
          twitter: formData.twitter,
          linkedin: formData.linkedin,
          blog_website: formData.blog_website
        })
        .eq('id', selectedWriter.id);

      if (error) throw error;

      toast({
        title: 'Success',
        description: 'Writer profile updated successfully',
      });

      setEditDialogOpen(false);
      setSelectedWriter(null);
      loadWriters();
    } catch (error) {
      console.error('Error updating writer:', error);
      toast({
        title: 'Error',
        description: 'Failed to update writer profile',
        variant: 'destructive',
      });
    }
  };

  const handleCreateWriter = async () => {
    try {
      if (!formData.full_name) {
        toast({
          title: 'Error',
          description: 'Full name is required',
          variant: 'destructive',
        });
        return;
      }

      const tempEmail = formData.full_name.toLowerCase().replace(/\s+/g, '.') + '@temp.com';
      const tempPassword = Math.random().toString(36).slice(-8) + 'A1!';

      const { error } = await supabase.functions.invoke('create-user', {
        body: {
          email: tempEmail,
          password: tempPassword,
          role: 'writer',
          profileData: {
            full_name: formData.full_name,
            full_name_arabic: formData.full_name_arabic,
            bio: formData.bio,
            bio_arabic: formData.bio_arabic,
            specializations: formData.specializations ? formData.specializations.split(',').map(s => s.trim()) : null,
            instagram: formData.instagram,
            twitter: formData.twitter,
            linkedin: formData.linkedin,
            blog_website: formData.blog_website,
          },
        },
      });

      if (error) throw error;

      toast({
        title: 'Success',
        description: 'Writer created successfully',
      });

      setCreateDialogOpen(false);
      loadWriters();
    } catch (error) {
      console.error('Error creating writer:', error);
      toast({
        title: 'Error',
        description: 'Failed to create writer',
        variant: 'destructive',
      });
    }
  };

  const handleToggleActive = async (writer: any) => {
    try {
      const { error } = await supabase
        .from('writer_profiles')
        .update({ is_active: !writer.is_active })
        .eq('id', writer.id);

      if (error) throw error;

      toast({
        title: 'Success',
        description: `Writer ${!writer.is_active ? 'activated' : 'deactivated'} successfully`,
      });

      loadWriters();
    } catch (error) {
      console.error('Error toggling writer status:', error);
      toast({
        title: 'Error',
        description: 'Failed to update writer status',
        variant: 'destructive',
      });
    }
  };

  const handleOpenDeleteDialog = (writer: any) => {
    setWriterToDelete(writer);
    setDeleteDialogOpen(true);
  };

  const handleDeleteWriter = async () => {
    if (!writerToDelete) return;

    try {
      const { error } = await supabase.functions.invoke('delete-user', {
        body: { userId: writerToDelete.user_id },
      });

      if (error) throw error;

      toast({
        title: 'Success',
        description: 'Writer deleted successfully',
      });

      setDeleteDialogOpen(false);
      setWriterToDelete(null);
      loadWriters();
    } catch (error) {
      console.error('Error deleting writer:', error);
      toast({
        title: 'Error',
        description: 'Failed to delete writer',
        variant: 'destructive',
      });
    }
  };

  const getStatusBadgeColor = (status: string) => {
    switch (status) {
      case 'pending':
        return 'bg-yellow-500';
      case 'approved':
        return 'bg-green-500';
      case 'rejected':
        return 'bg-red-500';
      default:
        return 'bg-muted';
    }
  };

  const WriterTable = ({ writers }: { writers: any[] }) => (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Full Name</TableHead>
          <TableHead>Specializations</TableHead>
          <TableHead>Approval</TableHead>
          <TableHead>Status</TableHead>
          <TableHead>Actions</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {writers.map((writer) => (
          <TableRow key={writer.id}>
            <TableCell className="font-medium">{writer.full_name}</TableCell>
            <TableCell>
              {Array.isArray(writer.specializations) 
                ? writer.specializations.join(', ') 
                : 'N/A'}
            </TableCell>
            <TableCell>
              <Badge className={getStatusBadgeColor(writer.approval_status)}>
                {writer.approval_status}
              </Badge>
            </TableCell>
            <TableCell>
              <Badge className={writer.is_active ? 'bg-primary' : 'bg-muted'}>
                {writer.is_active ? 'Active' : 'Inactive'}
              </Badge>
            </TableCell>
            <TableCell>
              <div className="flex gap-2 items-center flex-wrap">
                {writer.email && (
                  <>
                    <ResendInvitationButton 
                      email={writer.email}
                      role="writer"
                      onResent={loadWriters}
                    />
                    <ResetPasswordButton
                      userId={writer.user_id}
                      email={writer.email}
                      userName={writer.full_name}
                    />
                  </>
                )}
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => handleEdit(writer)}
                >
                  <Edit className="h-4 w-4" />
                </Button>
                {writer.approval_status === 'pending' && (
                  <>
                    <Button
                      size="sm"
                      variant="default"
                      onClick={() => handleApproveWriter(writer)}
                    >
                      <Check className="h-4 w-4" />
                    </Button>
                    <Button
                      size="sm"
                      variant="destructive"
                      onClick={() => handleRejectWriter(writer)}
                    >
                      <X className="h-4 w-4" />
                    </Button>
                  </>
                )}
                <Switch
                  checked={writer.is_active}
                  onCheckedChange={() => handleToggleActive(writer)}
                />
                <Button
                  size="sm"
                  variant="destructive"
                  onClick={() => handleOpenDeleteDialog(writer)}
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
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
        <div className="mb-8 flex justify-between items-center">
          <div>
            <h1 className="text-4xl font-bold mb-2">Writer Management</h1>
            <p className="text-muted-foreground">Review and manage writer applications</p>
          </div>
          <div className="flex gap-2">
            <Button onClick={() => setInviteDialogOpen(true)} variant="outline" className="gap-2">
              <Mail className="h-4 w-4" />
              Send Invitation
            </Button>
            <Button onClick={handleCreate} className="gap-2">
              <UserPlus className="h-4 w-4" />
              Create New Writer
            </Button>
          </div>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Writers</CardTitle>
            <CardDescription>Manage writer registrations and approvals</CardDescription>
          </CardHeader>
          <CardContent>
            {loading ? (
              <p className="text-center py-8">Loading...</p>
            ) : (
              <Tabs defaultValue="pending">
                <TabsList className="grid w-full grid-cols-4">
                  <TabsTrigger value="pending">Pending ({pendingWriters.length})</TabsTrigger>
                  <TabsTrigger value="approved">Approved ({approvedWriters.length})</TabsTrigger>
                  <TabsTrigger value="rejected">Rejected ({rejectedWriters.length})</TabsTrigger>
                  <TabsTrigger value="all">All ({writers.length})</TabsTrigger>
                </TabsList>

                <TabsContent value="pending" className="mt-4">
                  {pendingWriters.length === 0 ? (
                    <p className="text-muted-foreground text-center py-8">No pending writers</p>
                  ) : (
                    <WriterTable writers={pendingWriters} />
                  )}
                </TabsContent>

                <TabsContent value="approved" className="mt-4">
                  {approvedWriters.length === 0 ? (
                    <p className="text-muted-foreground text-center py-8">No approved writers</p>
                  ) : (
                    <WriterTable writers={approvedWriters} />
                  )}
                </TabsContent>

                <TabsContent value="rejected" className="mt-4">
                  {rejectedWriters.length === 0 ? (
                    <p className="text-muted-foreground text-center py-8">No rejected writers</p>
                  ) : (
                    <WriterTable writers={rejectedWriters} />
                  )}
                </TabsContent>

                <TabsContent value="all" className="mt-4">
                  <WriterTable writers={writers} />
                </TabsContent>
              </Tabs>
            )}
          </CardContent>
        </Card>

        {/* Edit Dialog */}
        <Dialog open={editDialogOpen} onOpenChange={setEditDialogOpen}>
          <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Edit Writer Profile</DialogTitle>
              <DialogDescription>Update writer information</DialogDescription>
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
                  <Label>Full Name (Arabic)</Label>
                  <Input
                    value={formData.full_name_arabic}
                    onChange={(e) => setFormData({ ...formData, full_name_arabic: e.target.value })}
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label>Bio</Label>
                <Textarea
                  value={formData.bio}
                  onChange={(e) => setFormData({ ...formData, bio: e.target.value })}
                  rows={3}
                />
              </div>
              <div className="space-y-2">
                <Label>Bio (Arabic)</Label>
                <Textarea
                  value={formData.bio_arabic}
                  onChange={(e) => setFormData({ ...formData, bio_arabic: e.target.value })}
                  rows={3}
                />
              </div>
              <div className="space-y-2">
                <Label>Specializations (comma-separated)</Label>
                <Input
                  value={formData.specializations}
                  onChange={(e) => setFormData({ ...formData, specializations: e.target.value })}
                  placeholder="wellness, yoga, meditation"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Instagram</Label>
                  <Input
                    value={formData.instagram}
                    onChange={(e) => setFormData({ ...formData, instagram: e.target.value })}
                    placeholder="https://instagram.com/..."
                  />
                </div>
                <div className="space-y-2">
                  <Label>Twitter</Label>
                  <Input
                    value={formData.twitter}
                    onChange={(e) => setFormData({ ...formData, twitter: e.target.value })}
                    placeholder="https://twitter.com/..."
                  />
                </div>
                <div className="space-y-2">
                  <Label>LinkedIn</Label>
                  <Input
                    value={formData.linkedin}
                    onChange={(e) => setFormData({ ...formData, linkedin: e.target.value })}
                    placeholder="https://linkedin.com/..."
                  />
                </div>
                <div className="space-y-2">
                  <Label>Blog Website</Label>
                  <Input
                    value={formData.blog_website}
                    onChange={(e) => setFormData({ ...formData, blog_website: e.target.value })}
                    placeholder="https://..."
                  />
                </div>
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
          <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Create New Writer</DialogTitle>
              <DialogDescription>Add a new writer profile</DialogDescription>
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
                  <Label>Full Name (Arabic)</Label>
                  <Input
                    value={formData.full_name_arabic}
                    onChange={(e) => setFormData({ ...formData, full_name_arabic: e.target.value })}
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label>Bio</Label>
                <Textarea
                  value={formData.bio}
                  onChange={(e) => setFormData({ ...formData, bio: e.target.value })}
                  rows={3}
                />
              </div>
              <div className="space-y-2">
                <Label>Bio (Arabic)</Label>
                <Textarea
                  value={formData.bio_arabic}
                  onChange={(e) => setFormData({ ...formData, bio_arabic: e.target.value })}
                  rows={3}
                />
              </div>
              <div className="space-y-2">
                <Label>Specializations (comma-separated)</Label>
                <Input
                  value={formData.specializations}
                  onChange={(e) => setFormData({ ...formData, specializations: e.target.value })}
                  placeholder="wellness, yoga, meditation"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Instagram</Label>
                  <Input
                    value={formData.instagram}
                    onChange={(e) => setFormData({ ...formData, instagram: e.target.value })}
                    placeholder="https://instagram.com/..."
                  />
                </div>
                <div className="space-y-2">
                  <Label>Twitter</Label>
                  <Input
                    value={formData.twitter}
                    onChange={(e) => setFormData({ ...formData, twitter: e.target.value })}
                    placeholder="https://twitter.com/..."
                  />
                </div>
                <div className="space-y-2">
                  <Label>LinkedIn</Label>
                  <Input
                    value={formData.linkedin}
                    onChange={(e) => setFormData({ ...formData, linkedin: e.target.value })}
                    placeholder="https://linkedin.com/..."
                  />
                </div>
                <div className="space-y-2">
                  <Label>Blog Website</Label>
                  <Input
                    value={formData.blog_website}
                    onChange={(e) => setFormData({ ...formData, blog_website: e.target.value })}
                    placeholder="https://..."
                  />
                </div>
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setCreateDialogOpen(false)}>
                Cancel
              </Button>
              <Button onClick={handleCreateWriter}>Create Writer</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* Delete Confirmation Dialog */}
        <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Are you sure?</AlertDialogTitle>
              <AlertDialogDescription>
                This will permanently delete the writer account for {writerToDelete?.full_name}.
                This action cannot be undone.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Cancel</AlertDialogCancel>
              <AlertDialogAction onClick={handleDeleteWriter}>Delete</AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>

        {/* Invite Dialog */}
        <InviteDialog
          open={inviteDialogOpen}
          onOpenChange={setInviteDialogOpen}
          role="writer"
          onInviteSent={loadWriters}
        />
      </div>
    </AdminLayout>
  );
};

export default AdminWriters;