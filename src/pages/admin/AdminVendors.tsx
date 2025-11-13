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

const AdminVendors = () => {
  const [vendors, setVendors] = useState<any[]>([]);
  const [pendingVendors, setPendingVendors] = useState<any[]>([]);
  const [approvedVendors, setApprovedVendors] = useState<any[]>([]);
  const [rejectedVendors, setRejectedVendors] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [inviteDialogOpen, setInviteDialogOpen] = useState(false);
  const [createDialogOpen, setCreateDialogOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [selectedVendor, setSelectedVendor] = useState<any>(null);
  const [vendorToDelete, setVendorToDelete] = useState<any>(null);
  const [formData, setFormData] = useState({
    business_name: '',
    business_category: '',
    business_description: '',
    business_address: '',
    city: '',
    contact_person_name: '',
    contact_email: '',
    contact_phone: '',
    registration_number: '',
    website: ''
  });
  const { toast } = useToast();

  useEffect(() => {
    loadVendors();
  }, []);

  const loadVendors = async () => {
    try {
      setLoading(true);
      const { data: vendorsData, error } = await supabase
        .from('vendor_profiles')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;

      // Get user emails
      const vendorsWithEmails = await Promise.all(
        (vendorsData || []).map(async (vendor) => {
          const { data: { user } } = await supabase.auth.admin.getUserById(vendor.user_id);
          return {
            ...vendor,
            email: user?.email || vendor.contact_email
          };
        })
      );

      setVendors(vendorsWithEmails);
      setPendingVendors(vendorsWithEmails?.filter(v => v.approval_status === 'pending') || []);
      setApprovedVendors(vendorsWithEmails?.filter(v => v.approval_status === 'approved') || []);
      setRejectedVendors(vendorsWithEmails?.filter(v => v.approval_status === 'rejected') || []);
    } catch (error) {
      console.error('Error loading vendors:', error);
      toast({
        title: 'Error',
        description: 'Failed to load vendors',
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };

  const handleApproveVendor = async (vendor: any) => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const { error } = await supabase.functions.invoke('approve-registration', {
        body: {
          profileId: vendor.id,
          profileType: 'vendor',
          status: 'approved',
          adminId: user.id,
        },
      });

      if (error) throw error;

      toast({
        title: 'Approved',
        description: 'Vendor registration approved',
      });

      loadVendors();
    } catch (error) {
      console.error('Error approving vendor:', error);
      toast({
        title: 'Error',
        description: 'Failed to approve vendor',
        variant: 'destructive',
      });
    }
  };

  const handleRejectVendor = async (vendor: any) => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const { error } = await supabase.functions.invoke('approve-registration', {
        body: {
          profileId: vendor.id,
          profileType: 'vendor',
          status: 'rejected',
          adminId: user.id,
        },
      });

      if (error) throw error;

      toast({
        title: 'Rejected',
        description: 'Vendor registration rejected',
      });

      loadVendors();
    } catch (error) {
      console.error('Error rejecting vendor:', error);
      toast({
        title: 'Error',
        description: 'Failed to reject vendor',
        variant: 'destructive',
      });
    }
  };

  const handleEdit = (vendor: any) => {
    setSelectedVendor(vendor);
    setFormData({
      business_name: vendor.business_name || '',
      business_category: vendor.business_category || '',
      business_description: vendor.business_description || '',
      business_address: vendor.business_address || '',
      city: vendor.city || '',
      contact_person_name: vendor.contact_person_name || '',
      contact_email: vendor.contact_email || '',
      contact_phone: vendor.contact_phone || '',
      registration_number: vendor.registration_number || '',
      website: vendor.website || ''
    });
    setEditDialogOpen(true);
  };

  const handleCreate = () => {
    setFormData({
      business_name: '',
      business_category: '',
      business_description: '',
      business_address: '',
      city: '',
      contact_person_name: '',
      contact_email: '',
      contact_phone: '',
      registration_number: '',
      website: ''
    });
    setCreateDialogOpen(true);
  };

  const handleSaveEdit = async () => {
    if (!selectedVendor) return;

    try {
      const { error } = await supabase
        .from('vendor_profiles')
        .update(formData)
        .eq('id', selectedVendor.id);

      if (error) throw error;

      toast({
        title: 'Success',
        description: 'Vendor profile updated successfully',
      });

      setEditDialogOpen(false);
      setSelectedVendor(null);
      loadVendors();
    } catch (error) {
      console.error('Error updating vendor:', error);
      toast({
        title: 'Error',
        description: 'Failed to update vendor profile',
        variant: 'destructive',
      });
    }
  };

  const handleCreateVendor = async () => {
    try {
      if (!formData.business_name || !formData.contact_email || !formData.contact_person_name) {
        toast({
          title: 'Error',
          description: 'Business name, contact email, and contact person are required',
          variant: 'destructive',
        });
        return;
      }

      const tempPassword = Math.random().toString(36).slice(-8) + 'A1!';

      const { error } = await supabase.functions.invoke('create-user', {
        body: {
          email: formData.contact_email,
          password: tempPassword,
          role: 'vendor',
          profileData: {
            business_name: formData.business_name,
            business_category: formData.business_category,
            business_description: formData.business_description,
            business_address: formData.business_address,
            city: formData.city,
            contact_person_name: formData.contact_person_name,
            contact_phone: formData.contact_phone,
            registration_number: formData.registration_number,
            website: formData.website,
          },
        },
      });

      if (error) throw error;

      toast({
        title: 'Success',
        description: 'Vendor created successfully',
      });

      setCreateDialogOpen(false);
      loadVendors();
    } catch (error) {
      console.error('Error creating vendor:', error);
      toast({
        title: 'Error',
        description: 'Failed to create vendor',
        variant: 'destructive',
      });
    }
  };

  const handleToggleActive = async (vendor: any) => {
    try {
      const { error } = await supabase
        .from('vendor_profiles')
        .update({ is_active: !vendor.is_active })
        .eq('id', vendor.id);

      if (error) throw error;

      toast({
        title: 'Success',
        description: `Vendor ${!vendor.is_active ? 'activated' : 'deactivated'} successfully`,
      });

      loadVendors();
    } catch (error) {
      console.error('Error toggling vendor status:', error);
      toast({
        title: 'Error',
        description: 'Failed to update vendor status',
        variant: 'destructive',
      });
    }
  };

  const handleOpenDeleteDialog = (vendor: any) => {
    setVendorToDelete(vendor);
    setDeleteDialogOpen(true);
  };

  const handleDeleteVendor = async () => {
    if (!vendorToDelete) return;

    try {
      const { error } = await supabase.functions.invoke('delete-user', {
        body: { userId: vendorToDelete.user_id },
      });

      if (error) throw error;

      toast({
        title: 'Success',
        description: 'Vendor deleted successfully',
      });

      setDeleteDialogOpen(false);
      setVendorToDelete(null);
      loadVendors();
    } catch (error) {
      console.error('Error deleting vendor:', error);
      toast({
        title: 'Error',
        description: 'Failed to delete vendor',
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

  const VendorTable = ({ vendors }: { vendors: any[] }) => (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Business Name</TableHead>
          <TableHead>Category</TableHead>
          <TableHead>Contact</TableHead>
          <TableHead>Approval</TableHead>
          <TableHead>Status</TableHead>
          <TableHead>Actions</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {vendors.map((vendor) => (
          <TableRow key={vendor.id}>
            <TableCell className="font-medium">{vendor.business_name}</TableCell>
            <TableCell>{vendor.business_category}</TableCell>
            <TableCell>{vendor.contact_email}</TableCell>
            <TableCell>
              <Badge className={getStatusBadgeColor(vendor.approval_status)}>
                {vendor.approval_status}
              </Badge>
            </TableCell>
            <TableCell>
              <Badge className={vendor.is_active ? 'bg-primary' : 'bg-muted'}>
                {vendor.is_active ? 'Active' : 'Inactive'}
              </Badge>
            </TableCell>
            <TableCell>
              <div className="flex gap-2 items-center flex-wrap">
                {vendor.email && (
                  <>
                    <ResendInvitationButton 
                      email={vendor.email}
                      role="vendor"
                      onResent={loadVendors}
                    />
                    <ResetPasswordButton
                      userId={vendor.user_id}
                      email={vendor.email}
                      userName={vendor.business_name}
                    />
                  </>
                )}
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => handleEdit(vendor)}
                >
                  <Edit className="h-4 w-4" />
                </Button>
                {vendor.approval_status === 'pending' && (
                  <>
                    <Button
                      size="sm"
                      variant="default"
                      onClick={() => handleApproveVendor(vendor)}
                    >
                      <Check className="h-4 w-4" />
                    </Button>
                    <Button
                      size="sm"
                      variant="destructive"
                      onClick={() => handleRejectVendor(vendor)}
                    >
                      <X className="h-4 w-4" />
                    </Button>
                  </>
                )}
                <Switch
                  checked={vendor.is_active}
                  onCheckedChange={() => handleToggleActive(vendor)}
                />
                <Button
                  size="sm"
                  variant="destructive"
                  onClick={() => handleOpenDeleteDialog(vendor)}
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
            <h1 className="text-4xl font-bold mb-2">Vendor Management</h1>
            <p className="text-muted-foreground">Review and manage vendor applications</p>
          </div>
          <div className="flex gap-2">
            <Button onClick={() => setInviteDialogOpen(true)} variant="outline" className="gap-2">
              <Mail className="h-4 w-4" />
              Send Invitation
            </Button>
            <Button onClick={handleCreate} className="gap-2">
              <UserPlus className="h-4 w-4" />
              Create New Vendor
            </Button>
          </div>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Vendors</CardTitle>
            <CardDescription>Manage vendor registrations and approvals</CardDescription>
          </CardHeader>
          <CardContent>
            {loading ? (
              <p className="text-center py-8">Loading...</p>
            ) : (
              <Tabs defaultValue="pending">
                <TabsList className="grid w-full grid-cols-4">
                  <TabsTrigger value="pending">Pending ({pendingVendors.length})</TabsTrigger>
                  <TabsTrigger value="approved">Approved ({approvedVendors.length})</TabsTrigger>
                  <TabsTrigger value="rejected">Rejected ({rejectedVendors.length})</TabsTrigger>
                  <TabsTrigger value="all">All ({vendors.length})</TabsTrigger>
                </TabsList>

                <TabsContent value="pending" className="mt-4">
                  {pendingVendors.length === 0 ? (
                    <p className="text-muted-foreground text-center py-8">No pending vendors</p>
                  ) : (
                    <VendorTable vendors={pendingVendors} />
                  )}
                </TabsContent>

                <TabsContent value="approved" className="mt-4">
                  {approvedVendors.length === 0 ? (
                    <p className="text-muted-foreground text-center py-8">No approved vendors</p>
                  ) : (
                    <VendorTable vendors={approvedVendors} />
                  )}
                </TabsContent>

                <TabsContent value="rejected" className="mt-4">
                  {rejectedVendors.length === 0 ? (
                    <p className="text-muted-foreground text-center py-8">No rejected vendors</p>
                  ) : (
                    <VendorTable vendors={rejectedVendors} />
                  )}
                </TabsContent>

                <TabsContent value="all" className="mt-4">
                  <VendorTable vendors={vendors} />
                </TabsContent>
              </Tabs>
            )}
          </CardContent>
        </Card>

        {/* Edit Dialog */}
        <Dialog open={editDialogOpen} onOpenChange={setEditDialogOpen}>
          <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Edit Vendor Profile</DialogTitle>
              <DialogDescription>Update vendor information</DialogDescription>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Business Name *</Label>
                  <Input
                    value={formData.business_name}
                    onChange={(e) => setFormData({ ...formData, business_name: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <Label>Business Category *</Label>
                  <Input
                    value={formData.business_category}
                    onChange={(e) => setFormData({ ...formData, business_category: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <Label>Contact Person *</Label>
                  <Input
                    value={formData.contact_person_name}
                    onChange={(e) => setFormData({ ...formData, contact_person_name: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <Label>Contact Email *</Label>
                  <Input
                    type="email"
                    value={formData.contact_email}
                    onChange={(e) => setFormData({ ...formData, contact_email: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <Label>Contact Phone *</Label>
                  <Input
                    value={formData.contact_phone}
                    onChange={(e) => setFormData({ ...formData, contact_phone: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <Label>Registration Number *</Label>
                  <Input
                    value={formData.registration_number}
                    onChange={(e) => setFormData({ ...formData, registration_number: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <Label>City *</Label>
                  <Input
                    value={formData.city}
                    onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <Label>Website</Label>
                  <Input
                    value={formData.website}
                    onChange={(e) => setFormData({ ...formData, website: e.target.value })}
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label>Business Address *</Label>
                <Input
                  value={formData.business_address}
                  onChange={(e) => setFormData({ ...formData, business_address: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label>Business Description</Label>
                <Textarea
                  value={formData.business_description}
                  onChange={(e) => setFormData({ ...formData, business_description: e.target.value })}
                  rows={4}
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
          <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Create New Vendor</DialogTitle>
              <DialogDescription>Add a new vendor profile</DialogDescription>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Business Name *</Label>
                  <Input
                    value={formData.business_name}
                    onChange={(e) => setFormData({ ...formData, business_name: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <Label>Business Category *</Label>
                  <Input
                    value={formData.business_category}
                    onChange={(e) => setFormData({ ...formData, business_category: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <Label>Contact Person *</Label>
                  <Input
                    value={formData.contact_person_name}
                    onChange={(e) => setFormData({ ...formData, contact_person_name: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <Label>Contact Email *</Label>
                  <Input
                    type="email"
                    value={formData.contact_email}
                    onChange={(e) => setFormData({ ...formData, contact_email: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <Label>Contact Phone *</Label>
                  <Input
                    value={formData.contact_phone}
                    onChange={(e) => setFormData({ ...formData, contact_phone: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <Label>Registration Number *</Label>
                  <Input
                    value={formData.registration_number}
                    onChange={(e) => setFormData({ ...formData, registration_number: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <Label>City *</Label>
                  <Input
                    value={formData.city}
                    onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <Label>Website</Label>
                  <Input
                    value={formData.website}
                    onChange={(e) => setFormData({ ...formData, website: e.target.value })}
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label>Business Address *</Label>
                <Input
                  value={formData.business_address}
                  onChange={(e) => setFormData({ ...formData, business_address: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label>Business Description</Label>
                <Textarea
                  value={formData.business_description}
                  onChange={(e) => setFormData({ ...formData, business_description: e.target.value })}
                  rows={3}
                />
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setCreateDialogOpen(false)}>
                Cancel
              </Button>
              <Button onClick={handleCreateVendor}>Create Vendor</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* Delete Confirmation Dialog */}
        <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Are you sure?</AlertDialogTitle>
              <AlertDialogDescription>
                This will permanently delete the vendor account for {vendorToDelete?.business_name}.
                This action cannot be undone.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Cancel</AlertDialogCancel>
              <AlertDialogAction onClick={handleDeleteVendor}>Delete</AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>

        {/* Invite Dialog */}
        <InviteDialog
          open={inviteDialogOpen}
          onOpenChange={setInviteDialogOpen}
          role="vendor"
          onInviteSent={loadVendors}
        />
      </div>
    </AdminLayout>
  );
};

export default AdminVendors;