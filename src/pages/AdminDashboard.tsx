import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Users, Building2, PenTool, UserCheck, Clock, CheckCircle, XCircle, UserCog, Trash2 } from 'lucide-react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '@/components/ui/alert-dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import type { Database } from '@/integrations/supabase/types';

type AppRole = Database['public']['Enums']['app_role'];

const AdminDashboard = () => {
  const [stats, setStats] = useState({
    totalUsers: 0,
    clients: 0,
    vendors: 0,
    writers: 0,
    pendingApprovals: 0,
  });
  const [users, setUsers] = useState<any[]>([]);
  const [pendingVendors, setPendingVendors] = useState<any[]>([]);
  const [pendingWriters, setPendingWriters] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [roleDialogOpen, setRoleDialogOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [selectedUser, setSelectedUser] = useState<any>(null);
  const [userToDelete, setUserToDelete] = useState<any>(null);
  const [selectedNewRole, setSelectedNewRole] = useState<AppRole | null>(null);
  const { toast } = useToast();

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    try {
      // Check if current user is admin
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        console.log('No user found');
        setLoading(false);
        return;
      }

      const { data: roleData } = await supabase
        .from('user_roles')
        .select('role')
        .eq('user_id', user.id)
        .single();

      console.log('Current user role:', roleData?.role);

      // Fetch user roles count
      const { data: roles, error: rolesError } = await supabase
        .from('user_roles')
        .select('role');

      if (rolesError) throw rolesError;

      const clients = roles?.filter(r => r.role === 'client').length || 0;
      const vendors = roles?.filter(r => r.role === 'vendor').length || 0;
      const writers = roles?.filter(r => r.role === 'writer').length || 0;

      // Fetch pending vendors
      const { data: vendorsData, error: vendorsError } = await supabase
        .from('vendor_profiles')
        .select('*')
        .eq('approval_status', 'pending')
        .order('created_at', { ascending: false });

      if (vendorsError) {
        console.error('Error fetching vendors:', vendorsError);
      }

      // Fetch pending writers
      const { data: writersData, error: writersError } = await supabase
        .from('writer_profiles')
        .select('*')
        .eq('approval_status', 'pending')
        .order('created_at', { ascending: false });

      if (writersError) {
        console.error('Error fetching writers:', writersError);
      }

      console.log('Pending vendors:', vendorsData);
      console.log('Pending writers:', writersData);

      const pendingCount = (vendorsData?.length || 0) + (writersData?.length || 0);

      setStats({
        totalUsers: roles?.length || 0,
        clients,
        vendors,
        writers,
        pendingApprovals: pendingCount,
      });

      setPendingVendors(vendorsData || []);
      setPendingWriters(writersData || []);

      // Fetch users with profiles
      const { data: profiles, error: profilesError } = await supabase
        .from('profiles')
        .select('*')
        .order('created_at', { ascending: false });

      if (profilesError) throw profilesError;

      // Fetch roles for each user
      const usersWithRoles = await Promise.all(
        (profiles || []).map(async (profile) => {
          const { data: roleData } = await supabase
            .from('user_roles')
            .select('role')
            .eq('user_id', profile.id)
            .single();

          return {
            ...profile,
            role: roleData?.role || 'N/A',
          };
        })
      );

      setUsers(usersWithRoles);
    } catch (error) {
      console.error('Error loading dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleApproval = async (
    profileId: string, 
    profileType: 'vendor' | 'writer', 
    status: 'approved' | 'rejected',
    profileData: any
  ) => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      // Call edge function to handle approval and email
      const { data, error } = await supabase.functions.invoke('approve-registration', {
        body: {
          profileId,
          profileType,
          status,
          adminId: user.id,
        },
      });

      if (error) throw error;

      toast({
        title: status === 'approved' ? 'Approved' : 'Rejected',
        description: `${profileType === 'vendor' ? 'Vendor' : 'Writer'} registration has been ${status}. Email notification sent.`,
      });

      // Reload data
      loadDashboardData();
    } catch (error) {
      console.error('Error updating approval:', error);
      toast({
        title: 'Error',
        description: 'Failed to update approval status.',
        variant: 'destructive',
      });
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

  const handleOpenRoleDialog = (user: any) => {
    setSelectedUser(user);
    setSelectedNewRole(user.role !== 'N/A' ? user.role : null);
    setRoleDialogOpen(true);
  };

  const handleAssignRole = async () => {
    if (!selectedUser || !selectedNewRole) return;

    try {
      const { data: { user: currentUser } } = await supabase.auth.getUser();
      if (!currentUser) return;

      // Check if user already has a role
      const { data: existingRole } = await supabase
        .from('user_roles')
        .select('*')
        .eq('user_id', selectedUser.id)
        .single();

      if (existingRole) {
        // Update existing role
        const { error } = await supabase
          .from('user_roles')
          .update({ role: selectedNewRole })
          .eq('user_id', selectedUser.id);

        if (error) throw error;
      } else {
        // Insert new role
        const { error } = await supabase
          .from('user_roles')
          .insert({ user_id: selectedUser.id, role: selectedNewRole });

        if (error) throw error;
      }

      toast({
        title: 'Success',
        description: `Role ${existingRole ? 'updated' : 'assigned'} successfully`,
      });

      setRoleDialogOpen(false);
      setSelectedUser(null);
      setSelectedNewRole(null);
      loadDashboardData();
    } catch (error) {
      console.error('Error managing role:', error);
      toast({
        title: 'Error',
        description: 'Failed to manage user role',
        variant: 'destructive',
      });
    }
  };

  const handleOpenDeleteDialog = (user: any) => {
    setUserToDelete(user);
    setDeleteDialogOpen(true);
  };

  const handleDeleteUser = async () => {
    if (!userToDelete) return;

    try {
      const { data: { user: currentUser } } = await supabase.auth.getUser();
      if (!currentUser) return;

      // Prevent self-deletion
      if (userToDelete.id === currentUser.id) {
        toast({
          title: 'Error',
          description: 'You cannot delete your own account',
          variant: 'destructive',
        });
        setDeleteDialogOpen(false);
        setUserToDelete(null);
        return;
      }

      // Call edge function to delete user
      const { data, error } = await supabase.functions.invoke('delete-user', {
        body: { userId: userToDelete.id },
      });

      if (error) throw error;

      toast({
        title: 'Success',
        description: 'User deleted successfully',
      });

      setDeleteDialogOpen(false);
      setUserToDelete(null);
      loadDashboardData();
    } catch (error) {
      console.error('Error deleting user:', error);
      toast({
        title: 'Error',
        description: 'Failed to delete user',
        variant: 'destructive',
      });
    }
  };

  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <main className="flex-1 container mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-4xl font-bold mb-2">Admin Dashboard</h1>
          <p className="text-muted-foreground">Manage users and monitor platform activity</p>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-5 gap-6 mb-8">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Total Users</CardTitle>
              <Users className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.totalUsers}</div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Pending Approvals</CardTitle>
              <Clock className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.pendingApprovals}</div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Clients</CardTitle>
              <UserCheck className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.clients}</div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Vendors</CardTitle>
              <Building2 className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.vendors}</div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Writers</CardTitle>
              <PenTool className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.writers}</div>
            </CardContent>
          </Card>
        </div>

        {/* Pending Approvals Section */}
        {stats.pendingApprovals > 0 && (
          <Card className="mb-8">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Clock className="h-5 w-5" />
                Pending Approvals ({stats.pendingApprovals})
              </CardTitle>
              <CardDescription>Review and approve new vendor and writer registrations</CardDescription>
            </CardHeader>
            <CardContent>
              <Tabs defaultValue="vendors">
                <TabsList>
                  <TabsTrigger value="vendors">Pending Vendors ({pendingVendors.length})</TabsTrigger>
                  <TabsTrigger value="writers">Pending Writers ({pendingWriters.length})</TabsTrigger>
                </TabsList>

                <TabsContent value="vendors" className="mt-4">
                  {pendingVendors.length === 0 ? (
                    <p className="text-muted-foreground text-center py-8">No pending vendor approvals</p>
                  ) : (
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Business Name</TableHead>
                          <TableHead>Contact Person</TableHead>
                          <TableHead>Category</TableHead>
                          <TableHead>Registered</TableHead>
                          <TableHead>Actions</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {pendingVendors.map((vendor) => (
                          <TableRow key={vendor.id}>
                            <TableCell className="font-medium">{vendor.business_name}</TableCell>
                            <TableCell>{vendor.contact_person_name}</TableCell>
                            <TableCell>{vendor.business_category}</TableCell>
                            <TableCell>{new Date(vendor.created_at).toLocaleDateString()}</TableCell>
                            <TableCell>
                              <div className="flex gap-2">
                                <Button
                                  size="sm"
                                  onClick={() => handleApproval(vendor.id, 'vendor', 'approved', vendor)}
                                  className="gap-1"
                                >
                                  <CheckCircle className="h-4 w-4" />
                                  Approve
                                </Button>
                                <Button
                                  size="sm"
                                  variant="destructive"
                                  onClick={() => handleApproval(vendor.id, 'vendor', 'rejected', vendor)}
                                  className="gap-1"
                                >
                                  <XCircle className="h-4 w-4" />
                                  Reject
                                </Button>
                              </div>
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  )}
                </TabsContent>

                <TabsContent value="writers" className="mt-4">
                  {pendingWriters.length === 0 ? (
                    <p className="text-muted-foreground text-center py-8">No pending writer approvals</p>
                  ) : (
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Name</TableHead>
                          <TableHead>Specializations</TableHead>
                          <TableHead>Registered</TableHead>
                          <TableHead>Actions</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {pendingWriters.map((writer) => (
                          <TableRow key={writer.id}>
                            <TableCell className="font-medium">{writer.full_name}</TableCell>
                            <TableCell>{writer.specializations?.join(', ') || 'N/A'}</TableCell>
                            <TableCell>{new Date(writer.created_at).toLocaleDateString()}</TableCell>
                            <TableCell>
                              <div className="flex gap-2">
                                <Button
                                  size="sm"
                                  onClick={() => handleApproval(writer.id, 'writer', 'approved', writer)}
                                  className="gap-1"
                                >
                                  <CheckCircle className="h-4 w-4" />
                                  Approve
                                </Button>
                                <Button
                                  size="sm"
                                  variant="destructive"
                                  onClick={() => handleApproval(writer.id, 'writer', 'rejected', writer)}
                                  className="gap-1"
                                >
                                  <XCircle className="h-4 w-4" />
                                  Reject
                                </Button>
                              </div>
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  )}
                </TabsContent>
              </Tabs>
            </CardContent>
          </Card>
        )}

        {/* Users Table */}
        <Card>
          <CardHeader>
            <CardTitle>User Management</CardTitle>
            <CardDescription>View and manage all registered users</CardDescription>
          </CardHeader>
          <CardContent>
            <Tabs defaultValue="all">
              <TabsList>
                <TabsTrigger value="all">All Users</TabsTrigger>
                <TabsTrigger value="client">Clients</TabsTrigger>
                <TabsTrigger value="vendor">Vendors</TabsTrigger>
                <TabsTrigger value="writer">Writers</TabsTrigger>
              </TabsList>

              <TabsContent value="all" className="mt-4">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Name</TableHead>
                      <TableHead>Role</TableHead>
                      <TableHead>Joined</TableHead>
                      <TableHead>Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {users.map((user) => (
                      <TableRow key={user.id}>
                        <TableCell className="font-medium">
                          {user.display_name || 'N/A'}
                        </TableCell>
                        <TableCell>
                          <Badge className={getRoleBadgeColor(user.role)}>
                            {user.role}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          {new Date(user.created_at).toLocaleDateString()}
                        </TableCell>
                        <TableCell>
                          <div className="flex gap-2">
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => handleOpenRoleDialog(user)}
                              className="gap-1"
                            >
                              <UserCog className="h-4 w-4" />
                              {user.role === 'N/A' ? 'Assign Role' : 'Change Role'}
                            </Button>
                            <Button
                              size="sm"
                              variant="destructive"
                              onClick={() => handleOpenDeleteDialog(user)}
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
              </TabsContent>

              {['client', 'vendor', 'writer'].map((roleFilter) => (
                <TabsContent key={roleFilter} value={roleFilter} className="mt-4">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Name</TableHead>
                        <TableHead>Joined</TableHead>
                        <TableHead>Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {users
                        .filter((user) => user.role === roleFilter)
                        .map((user) => (
                          <TableRow key={user.id}>
                            <TableCell className="font-medium">
                              {user.display_name || 'N/A'}
                            </TableCell>
                            <TableCell>
                              {new Date(user.created_at).toLocaleDateString()}
                            </TableCell>
                            <TableCell>
                              <div className="flex gap-2">
                                <Button
                                  size="sm"
                                  variant="outline"
                                  onClick={() => handleOpenRoleDialog(user)}
                                  className="gap-1"
                                >
                                  <UserCog className="h-4 w-4" />
                                  Change Role
                                </Button>
                                <Button
                                  size="sm"
                                  variant="destructive"
                                  onClick={() => handleOpenDeleteDialog(user)}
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
                </TabsContent>
              ))}
            </Tabs>
          </CardContent>
        </Card>

        {/* Role Assignment Dialog */}
        <Dialog open={roleDialogOpen} onOpenChange={setRoleDialogOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>
                {selectedUser?.role === 'N/A' ? 'Assign Role' : 'Change User Role'}
              </DialogTitle>
              <DialogDescription>
                {selectedUser?.role === 'N/A' 
                  ? `Assign a role to ${selectedUser?.display_name || 'this user'}`
                  : `Change the role for ${selectedUser?.display_name || 'this user'}`
                }
              </DialogDescription>
            </DialogHeader>
            
            <div className="py-4">
              <Select
                value={selectedNewRole || undefined}
                onValueChange={(value) => setSelectedNewRole(value as AppRole)}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select a role" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="client">Client</SelectItem>
                  <SelectItem value="vendor">Vendor</SelectItem>
                  <SelectItem value="writer">Writer</SelectItem>
                  <SelectItem value="admin">Admin</SelectItem>
                </SelectContent>
              </Select>
              
              {selectedNewRole && selectedUser?.role !== 'N/A' && (
                <div className="mt-4 p-3 bg-muted rounded-lg">
                  <p className="text-sm">
                    <span className="font-semibold">Current Role:</span>{' '}
                    <Badge className={getRoleBadgeColor(selectedUser.role)}>
                      {selectedUser.role}
                    </Badge>
                  </p>
                  <p className="text-sm mt-2">
                    <span className="font-semibold">New Role:</span>{' '}
                    <Badge className={getRoleBadgeColor(selectedNewRole)}>
                      {selectedNewRole}
                    </Badge>
                  </p>
                </div>
              )}
            </div>

            <DialogFooter>
              <Button
                variant="outline"
                onClick={() => {
                  setRoleDialogOpen(false);
                  setSelectedUser(null);
                  setSelectedNewRole(null);
                }}
              >
                Cancel
              </Button>
              <Button
                onClick={handleAssignRole}
                disabled={!selectedNewRole}
              >
                {selectedUser?.role === 'N/A' ? 'Assign Role' : 'Update Role'}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* Delete User Confirmation Dialog */}
        <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Are you sure?</AlertDialogTitle>
              <AlertDialogDescription>
                This will permanently delete the user account for{' '}
                <strong>{userToDelete?.display_name || 'this user'}</strong> and all associated data.
                This action cannot be undone.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel onClick={() => {
                setDeleteDialogOpen(false);
                setUserToDelete(null);
              }}>
                Cancel
              </AlertDialogCancel>
              <AlertDialogAction
                onClick={handleDeleteUser}
                className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              >
                Delete User
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </main>
      <Footer />
    </div>
  );
};

export default AdminDashboard;
