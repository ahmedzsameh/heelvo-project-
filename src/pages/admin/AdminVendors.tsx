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
import { useToast } from '@/hooks/use-toast';
import { CheckCircle, XCircle, Eye, Trash2, Building2 } from 'lucide-react';
import { Label } from '@/components/ui/label';

const AdminVendors = () => {
  const [vendors, setVendors] = useState<any[]>([]);
  const [pendingVendors, setPendingVendors] = useState<any[]>([]);
  const [approvedVendors, setApprovedVendors] = useState<any[]>([]);
  const [rejectedVendors, setRejectedVendors] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [detailsDialogOpen, setDetailsDialogOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [selectedVendor, setSelectedVendor] = useState<any>(null);
  const [vendorToDelete, setVendorToDelete] = useState<any>(null);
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

      setVendors(vendorsData || []);
      setPendingVendors(vendorsData?.filter(v => v.approval_status === 'pending') || []);
      setApprovedVendors(vendorsData?.filter(v => v.approval_status === 'approved') || []);
      setRejectedVendors(vendorsData?.filter(v => v.approval_status === 'rejected') || []);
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

  const handleApproval = async (vendorId: string, status: 'approved' | 'rejected') => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const { error } = await supabase.functions.invoke('approve-registration', {
        body: {
          profileId: vendorId,
          profileType: 'vendor',
          status,
          adminId: user.id,
        },
      });

      if (error) throw error;

      toast({
        title: status === 'approved' ? 'Approved' : 'Rejected',
        description: `Vendor registration has been ${status}. Email notification sent.`,
      });

      loadVendors();
    } catch (error) {
      console.error('Error updating approval:', error);
      toast({
        title: 'Error',
        description: 'Failed to update approval status.',
        variant: 'destructive',
      });
    }
  };

  const handleViewDetails = (vendor: any) => {
    setSelectedVendor(vendor);
    setDetailsDialogOpen(true);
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

  const getStatusBadge = (status: string) => {
    const colors = {
      pending: 'bg-yellow-500',
      approved: 'bg-green-500',
      rejected: 'bg-red-500',
    };
    return <Badge className={colors[status as keyof typeof colors] || 'bg-muted'}>{status}</Badge>;
  };

  const VendorTable = ({ vendors }: { vendors: any[] }) => (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Business Name</TableHead>
          <TableHead>Contact Person</TableHead>
          <TableHead>Category</TableHead>
          <TableHead>Status</TableHead>
          <TableHead>Registered</TableHead>
          <TableHead>Actions</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {vendors.map((vendor) => (
          <TableRow key={vendor.id}>
            <TableCell className="font-medium">{vendor.business_name}</TableCell>
            <TableCell>{vendor.contact_person_name}</TableCell>
            <TableCell>{vendor.business_category}</TableCell>
            <TableCell>{getStatusBadge(vendor.approval_status)}</TableCell>
            <TableCell>{new Date(vendor.created_at).toLocaleDateString()}</TableCell>
            <TableCell>
              <div className="flex gap-2">
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => handleViewDetails(vendor)}
                  className="gap-1"
                >
                  <Eye className="h-4 w-4" />
                  View
                </Button>
                {vendor.approval_status === 'pending' && (
                  <>
                    <Button
                      size="sm"
                      onClick={() => handleApproval(vendor.id, 'approved')}
                      className="gap-1"
                    >
                      <CheckCircle className="h-4 w-4" />
                      Approve
                    </Button>
                    <Button
                      size="sm"
                      variant="destructive"
                      onClick={() => handleApproval(vendor.id, 'rejected')}
                      className="gap-1"
                    >
                      <XCircle className="h-4 w-4" />
                      Reject
                    </Button>
                  </>
                )}
                <Button
                  size="sm"
                  variant="destructive"
                  onClick={() => handleOpenDeleteDialog(vendor)}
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
  );

  return (
    <AdminLayout>
      <div className="container mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-4xl font-bold mb-2 flex items-center gap-2">
            <Building2 className="h-8 w-8" />
            Vendor Management
          </h1>
          <p className="text-muted-foreground">View and manage vendor registrations</p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Vendors ({vendors.length})</CardTitle>
            <CardDescription>Manage vendor applications and accounts</CardDescription>
          </CardHeader>
          <CardContent>
            {loading ? (
              <p className="text-center py-8">Loading...</p>
            ) : (
              <Tabs defaultValue="pending">
                <TabsList>
                  <TabsTrigger value="pending">Pending ({pendingVendors.length})</TabsTrigger>
                  <TabsTrigger value="approved">Approved ({approvedVendors.length})</TabsTrigger>
                  <TabsTrigger value="rejected">Rejected ({rejectedVendors.length})</TabsTrigger>
                  <TabsTrigger value="all">All ({vendors.length})</TabsTrigger>
                </TabsList>

                <TabsContent value="pending" className="mt-4">
                  {pendingVendors.length === 0 ? (
                    <p className="text-muted-foreground text-center py-8">No pending vendor approvals</p>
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

        {/* Vendor Details Dialog */}
        <Dialog open={detailsDialogOpen} onOpenChange={setDetailsDialogOpen}>
          <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Vendor Details</DialogTitle>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label className="text-muted-foreground">Business Name</Label>
                  <p className="font-medium">{selectedVendor?.business_name}</p>
                </div>
                <div>
                  <Label className="text-muted-foreground">Category</Label>
                  <p className="font-medium">{selectedVendor?.business_category}</p>
                </div>
                <div>
                  <Label className="text-muted-foreground">Contact Person</Label>
                  <p className="font-medium">{selectedVendor?.contact_person_name}</p>
                </div>
                <div>
                  <Label className="text-muted-foreground">Contact Email</Label>
                  <p className="font-medium">{selectedVendor?.contact_email}</p>
                </div>
                <div>
                  <Label className="text-muted-foreground">Contact Phone</Label>
                  <p className="font-medium">{selectedVendor?.contact_phone}</p>
                </div>
                <div>
                  <Label className="text-muted-foreground">City</Label>
                  <p className="font-medium">{selectedVendor?.city}</p>
                </div>
                <div className="col-span-2">
                  <Label className="text-muted-foreground">Business Address</Label>
                  <p className="font-medium">{selectedVendor?.business_address}</p>
                </div>
                <div className="col-span-2">
                  <Label className="text-muted-foreground">Registration Number</Label>
                  <p className="font-medium">{selectedVendor?.registration_number}</p>
                </div>
                {selectedVendor?.website && (
                  <div className="col-span-2">
                    <Label className="text-muted-foreground">Website</Label>
                    <p className="font-medium">{selectedVendor.website}</p>
                  </div>
                )}
                {selectedVendor?.business_description && (
                  <div className="col-span-2">
                    <Label className="text-muted-foreground">Description</Label>
                    <p className="font-medium">{selectedVendor.business_description}</p>
                  </div>
                )}
                <div>
                  <Label className="text-muted-foreground">Status</Label>
                  <div className="mt-1">{getStatusBadge(selectedVendor?.approval_status)}</div>
                </div>
                <div>
                  <Label className="text-muted-foreground">Registered</Label>
                  <p className="font-medium">
                    {selectedVendor?.created_at
                      ? new Date(selectedVendor.created_at).toLocaleString()
                      : 'N/A'}
                  </p>
                </div>
              </div>
            </div>
            <DialogFooter>
              <Button onClick={() => setDetailsDialogOpen(false)}>Close</Button>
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
      </div>
    </AdminLayout>
  );
};

export default AdminVendors;
