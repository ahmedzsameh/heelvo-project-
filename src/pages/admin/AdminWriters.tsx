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
import { CheckCircle, XCircle, Eye, Trash2, PenTool } from 'lucide-react';
import { Label } from '@/components/ui/label';

const AdminWriters = () => {
  const [writers, setWriters] = useState<any[]>([]);
  const [pendingWriters, setPendingWriters] = useState<any[]>([]);
  const [approvedWriters, setApprovedWriters] = useState<any[]>([]);
  const [rejectedWriters, setRejectedWriters] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [detailsDialogOpen, setDetailsDialogOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [selectedWriter, setSelectedWriter] = useState<any>(null);
  const [writerToDelete, setWriterToDelete] = useState<any>(null);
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

      setWriters(writersData || []);
      setPendingWriters(writersData?.filter(w => w.approval_status === 'pending') || []);
      setApprovedWriters(writersData?.filter(w => w.approval_status === 'approved') || []);
      setRejectedWriters(writersData?.filter(w => w.approval_status === 'rejected') || []);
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

  const handleApproval = async (writerId: string, status: 'approved' | 'rejected') => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const { error } = await supabase.functions.invoke('approve-registration', {
        body: {
          profileId: writerId,
          profileType: 'writer',
          status,
          adminId: user.id,
        },
      });

      if (error) throw error;

      toast({
        title: status === 'approved' ? 'Approved' : 'Rejected',
        description: `Writer registration has been ${status}. Email notification sent.`,
      });

      loadWriters();
    } catch (error) {
      console.error('Error updating approval:', error);
      toast({
        title: 'Error',
        description: 'Failed to update approval status.',
        variant: 'destructive',
      });
    }
  };

  const handleViewDetails = (writer: any) => {
    setSelectedWriter(writer);
    setDetailsDialogOpen(true);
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

  const getStatusBadge = (status: string) => {
    const colors = {
      pending: 'bg-yellow-500',
      approved: 'bg-green-500',
      rejected: 'bg-red-500',
    };
    return <Badge className={colors[status as keyof typeof colors] || 'bg-muted'}>{status}</Badge>;
  };

  const WriterTable = ({ writers }: { writers: any[] }) => (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Name</TableHead>
          <TableHead>Specializations</TableHead>
          <TableHead>Status</TableHead>
          <TableHead>Registered</TableHead>
          <TableHead>Actions</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {writers.map((writer) => (
          <TableRow key={writer.id}>
            <TableCell className="font-medium">{writer.full_name}</TableCell>
            <TableCell>{writer.specializations?.join(', ') || 'N/A'}</TableCell>
            <TableCell>{getStatusBadge(writer.approval_status)}</TableCell>
            <TableCell>{new Date(writer.created_at).toLocaleDateString()}</TableCell>
            <TableCell>
              <div className="flex gap-2">
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => handleViewDetails(writer)}
                  className="gap-1"
                >
                  <Eye className="h-4 w-4" />
                  View
                </Button>
                {writer.approval_status === 'pending' && (
                  <>
                    <Button
                      size="sm"
                      onClick={() => handleApproval(writer.id, 'approved')}
                      className="gap-1"
                    >
                      <CheckCircle className="h-4 w-4" />
                      Approve
                    </Button>
                    <Button
                      size="sm"
                      variant="destructive"
                      onClick={() => handleApproval(writer.id, 'rejected')}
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
                  onClick={() => handleOpenDeleteDialog(writer)}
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
            <PenTool className="h-8 w-8" />
            Writer Management
          </h1>
          <p className="text-muted-foreground">View and manage writer registrations</p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Writers ({writers.length})</CardTitle>
            <CardDescription>Manage writer applications and accounts</CardDescription>
          </CardHeader>
          <CardContent>
            {loading ? (
              <p className="text-center py-8">Loading...</p>
            ) : (
              <Tabs defaultValue="pending">
                <TabsList>
                  <TabsTrigger value="pending">Pending ({pendingWriters.length})</TabsTrigger>
                  <TabsTrigger value="approved">Approved ({approvedWriters.length})</TabsTrigger>
                  <TabsTrigger value="rejected">Rejected ({rejectedWriters.length})</TabsTrigger>
                  <TabsTrigger value="all">All ({writers.length})</TabsTrigger>
                </TabsList>

                <TabsContent value="pending" className="mt-4">
                  {pendingWriters.length === 0 ? (
                    <p className="text-muted-foreground text-center py-8">No pending writer approvals</p>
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

        {/* Writer Details Dialog */}
        <Dialog open={detailsDialogOpen} onOpenChange={setDetailsDialogOpen}>
          <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Writer Details</DialogTitle>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label className="text-muted-foreground">Full Name</Label>
                  <p className="font-medium">{selectedWriter?.full_name}</p>
                </div>
                {selectedWriter?.full_name_arabic && (
                  <div>
                    <Label className="text-muted-foreground">Full Name (Arabic)</Label>
                    <p className="font-medium">{selectedWriter.full_name_arabic}</p>
                  </div>
                )}
                <div className="col-span-2">
                  <Label className="text-muted-foreground">Specializations</Label>
                  <p className="font-medium">{selectedWriter?.specializations?.join(', ') || 'N/A'}</p>
                </div>
                {selectedWriter?.bio && (
                  <div className="col-span-2">
                    <Label className="text-muted-foreground">Bio</Label>
                    <p className="font-medium">{selectedWriter.bio}</p>
                  </div>
                )}
                {selectedWriter?.bio_arabic && (
                  <div className="col-span-2">
                    <Label className="text-muted-foreground">Bio (Arabic)</Label>
                    <p className="font-medium">{selectedWriter.bio_arabic}</p>
                  </div>
                )}
                {selectedWriter?.instagram && (
                  <div>
                    <Label className="text-muted-foreground">Instagram</Label>
                    <p className="font-medium">{selectedWriter.instagram}</p>
                  </div>
                )}
                {selectedWriter?.twitter && (
                  <div>
                    <Label className="text-muted-foreground">Twitter</Label>
                    <p className="font-medium">{selectedWriter.twitter}</p>
                  </div>
                )}
                {selectedWriter?.linkedin && (
                  <div>
                    <Label className="text-muted-foreground">LinkedIn</Label>
                    <p className="font-medium">{selectedWriter.linkedin}</p>
                  </div>
                )}
                {selectedWriter?.blog_website && (
                  <div>
                    <Label className="text-muted-foreground">Blog Website</Label>
                    <p className="font-medium">{selectedWriter.blog_website}</p>
                  </div>
                )}
                <div>
                  <Label className="text-muted-foreground">Status</Label>
                  <div className="mt-1">{getStatusBadge(selectedWriter?.approval_status)}</div>
                </div>
                <div>
                  <Label className="text-muted-foreground">Registered</Label>
                  <p className="font-medium">
                    {selectedWriter?.created_at
                      ? new Date(selectedWriter.created_at).toLocaleString()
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
      </div>
    </AdminLayout>
  );
};

export default AdminWriters;
