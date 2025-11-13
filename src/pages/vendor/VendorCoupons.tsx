import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Plus, MoreVertical } from 'lucide-react';
import VendorLayout from '@/components/vendor/VendorLayout';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';

const VendorCoupons = () => {
  const navigate = useNavigate();
  const [coupons, setCoupons] = useState<any[]>([]);
  const [redemptions, setRedemptions] = useState<any[]>([]);
  const [showRedemptionList, setShowRedemptionList] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadCoupons();
  }, []);

  const loadCoupons = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const { data: profile } = await supabase
        .from('vendor_profiles')
        .select('id')
        .eq('user_id', user.id)
        .single();

      if (!profile) return;

      const { data } = await supabase
        .from('coupons')
        .select('*')
        .eq('vendor_id', profile.id)
        .order('created_at', { ascending: false });

      setCoupons(data || []);
    } catch (error) {
      console.error('Error loading coupons:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadRedemptions = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const { data: profile } = await supabase
        .from('vendor_profiles')
        .select('id')
        .eq('user_id', user.id)
        .single();

      if (!profile) return;

      const { data } = await supabase
        .from('coupon_redemptions')
        .select(`
          *,
          coupons!inner(
            title,
            code,
            vendor_id
          )
        `)
        .eq('coupons.vendor_id', profile.id)
        .order('redeemed_at', { ascending: false });

      setRedemptions(data || []);
    } catch (error) {
      console.error('Error loading redemptions:', error);
    }
  };

  const handleShowRedemptions = () => {
    loadRedemptions();
    setShowRedemptionList(true);
  };

  return (
    <VendorLayout>
      <div className="p-6 space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold flex items-center gap-2">
              <span>🎟️</span> Manage Coupons
            </h1>
            <p className="text-muted-foreground">Create and manage discount coupons for your customers</p>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" onClick={handleShowRedemptions}>
              <span className="mr-2">📋</span>
              Redemption List
            </Button>
            <Button 
              className="bg-green-600 hover:bg-green-700"
              onClick={() => navigate('/vendor/coupons/new')}
            >
              <Plus className="h-4 w-4 mr-2" />
              Create Coupon
            </Button>
          </div>
        </div>

        {/* Coupons Grid */}
        {loading ? (
          <div>Loading...</div>
        ) : coupons.length === 0 ? (
          <Card>
            <CardContent className="flex flex-col items-center justify-center py-12">
              <p className="text-muted-foreground mb-4">No coupons yet</p>
              <Button 
                className="bg-green-600 hover:bg-green-700"
                onClick={() => navigate('/vendor/coupons/new')}
              >
                <Plus className="h-4 w-4 mr-2" />
                Create Your First Coupon
              </Button>
            </CardContent>
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {coupons.map((coupon) => (
              <Card key={coupon.id}>
                <CardContent className="p-6">
                  <div className="flex items-start justify-between mb-4">
                    <div>
                      <h3 className="font-bold text-lg mb-1">{coupon.title}</h3>
                      <Badge className="bg-green-600">Active</Badge>
                    </div>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon" className="h-8 w-8">
                          <MoreVertical className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem onClick={() => navigate(`/vendor/coupons/edit/${coupon.id}`)}>
                          <span className="mr-2">✏️</span>
                          Edit
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => navigator.clipboard.writeText(coupon.code)}>
                          <span className="mr-2">📋</span>
                          Copy Code
                        </DropdownMenuItem>
                        <DropdownMenuItem className="text-destructive">
                          <span className="mr-2">🗑️</span>
                          Delete
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>

                  <div className="space-y-3 text-sm">
                    <div>
                      <span className="text-muted-foreground">Code:</span>
                      <p className="font-mono font-semibold">{coupon.code}</p>
                    </div>
                    <div className="flex justify-between py-2 border-t">
                      <span className="text-muted-foreground">Valid from:</span>
                      <span className="text-green-600">{new Date(coupon.valid_from).toLocaleDateString()}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Valid until:</span>
                      <span className="text-orange-600">{new Date(coupon.valid_until).toLocaleDateString()}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Uses:</span>
                      <span>{coupon.used_count}/{coupon.quantity}</span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}

        {/* Redemption List Dialog */}
        <Dialog open={showRedemptionList} onOpenChange={setShowRedemptionList}>
          <DialogContent className="max-w-4xl">
            <DialogHeader>
              <DialogTitle>Coupon Redemption List</DialogTitle>
              <p className="text-sm text-muted-foreground">Here is a list of all coupons redeemed for your business.</p>
            </DialogHeader>
            <div className="mt-4">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Voucher</TableHead>
                    <TableHead>Client</TableHead>
                    <TableHead>Redeemed At</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {redemptions.map((redemption) => (
                    <TableRow key={redemption.id}>
                      <TableCell>
                        <div>
                          <p className="font-medium">{redemption.coupons.title}</p>
                          <p className="text-xs text-muted-foreground">{redemption.coupons.code}</p>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div>
                          <p className="font-medium">Client Name</p>
                          <p className="text-xs text-muted-foreground">{redemption.client_email || 'N/A'}</p>
                        </div>
                      </TableCell>
                      <TableCell>
                        {new Date(redemption.redeemed_at).toLocaleDateString()}<br />
                        <span className="text-xs text-muted-foreground">
                          {new Date(redemption.redeemed_at).toLocaleTimeString()}
                        </span>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
              {redemptions.length === 0 && (
                <div className="text-center py-8 text-muted-foreground">
                  No redemptions yet
                </div>
              )}
            </div>
            <div className="flex justify-between mt-4">
              <Button variant="outline" onClick={() => setShowRedemptionList(false)}>
                Close
              </Button>
              <Button variant="outline">
                <span className="mr-2">⬇️</span>
                Export to CSV
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>
    </VendorLayout>
  );
};

export default VendorCoupons;
