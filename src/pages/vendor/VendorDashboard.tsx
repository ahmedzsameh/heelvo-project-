import { useEffect, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Ticket, Calendar, Eye, Gift, Plus, FileEdit } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import VendorLayout from '@/components/vendor/VendorLayout';
import { Badge } from '@/components/ui/badge';

const VendorDashboard = () => {
  const navigate = useNavigate();
  const [vendorProfile, setVendorProfile] = useState<any>(null);
  const [stats, setStats] = useState({
    activeCoupons: 0,
    upcomingEvents: 0,
    blogViews: 0,
    activeOffers: 0,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      // Get vendor profile
      const { data: profile } = await supabase
        .from('vendor_profiles')
        .select('*')
        .eq('user_id', user.id)
        .single();

      setVendorProfile(profile);

      if (!profile) return;

      // Get stats
      const [coupons, events, blogPosts, offers] = await Promise.all([
        supabase.from('coupons').select('id', { count: 'exact' }).eq('vendor_id', profile.id).eq('is_active', true),
        supabase.from('vendor_events').select('id', { count: 'exact' }).eq('vendor_id', profile.id).gte('event_date', new Date().toISOString()),
        supabase.from('blog_posts').select('view_count').eq('author_id', profile.id).eq('author_type', 'vendor'),
        supabase.from('offers').select('id', { count: 'exact' }).eq('vendor_id', profile.id).eq('is_active', true),
      ]);

      const totalViews = blogPosts.data?.reduce((sum, post) => sum + (post.view_count || 0), 0) || 0;

      setStats({
        activeCoupons: coupons.count || 0,
        upcomingEvents: events.count || 0,
        blogViews: totalViews,
        activeOffers: offers.count || 0,
      });
    } catch (error) {
      console.error('Error loading dashboard:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <VendorLayout>
        <div className="p-6">Loading...</div>
      </VendorLayout>
    );
  }

  return (
    <VendorLayout>
      <div className="p-6 space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold">{vendorProfile?.business_name}</h1>
            <p className="text-muted-foreground">Dashboard</p>
          </div>
          <div className="flex gap-2">
            <Badge variant="outline">Active</Badge>
            <Badge className="bg-orange-500 hover:bg-orange-600">Featured</Badge>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Active Coupons</CardTitle>
              <div className="p-2 bg-purple-500 rounded-lg">
                <Ticket className="h-5 w-5 text-white" />
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.activeCoupons}</div>
              <p className="text-xs text-muted-foreground mt-1">Currently available to customers.</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Upcoming Events</CardTitle>
              <div className="p-2 bg-green-500 rounded-lg">
                <Calendar className="h-5 w-5 text-white" />
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.upcomingEvents}</div>
              <p className="text-xs text-muted-foreground mt-1">Scheduled in the next 30 days.</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">blogViews</CardTitle>
              <div className="p-2 bg-orange-500 rounded-lg">
                <Eye className="h-5 w-5 text-white" />
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.blogViews}</div>
              <p className="text-xs text-muted-foreground mt-1">Total views across all articles.</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Active Offers</CardTitle>
              <div className="p-2 bg-blue-500 rounded-lg">
                <Gift className="h-5 w-5 text-white" />
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.activeOffers}</div>
              <p className="text-xs text-muted-foreground mt-1">Current active promotions.</p>
            </CardContent>
          </Card>
        </div>

        {/* Upcoming Events Section */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <div className="flex items-center gap-2">
              <Calendar className="h-5 w-5" />
              <CardTitle>Upcoming Events</CardTitle>
            </div>
            <Button variant="link" onClick={() => navigate('/vendor/events')}>View All</Button>
          </CardHeader>
          <CardContent>
            <div className="flex flex-col items-center justify-center py-12">
              <Calendar className="h-12 w-12 text-muted-foreground mb-4" />
              <p className="text-muted-foreground mb-4">No upcoming events scheduled.</p>
              <Button onClick={() => navigate('/vendor/events')}>
                Schedule Event
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Quick Actions */}
        <Card>
          <CardHeader>
            <CardTitle>Quick Actions</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            <Button variant="outline" className="w-full justify-start" onClick={() => navigate('/vendor/offers')}>
              <Plus className="h-4 w-4 mr-2" />
              Create Offer
            </Button>
            <Button variant="outline" className="w-full justify-start" onClick={() => navigate('/vendor/coupons')}>
              <Ticket className="h-4 w-4 mr-2" />
              Create Coupon
            </Button>
            <Button variant="outline" className="w-full justify-start" onClick={() => navigate('/vendor/events')}>
              <Calendar className="h-4 w-4 mr-2" />
              Schedule Event
            </Button>
            <Button variant="outline" className="w-full justify-start" onClick={() => navigate('/vendor/blog')}>
              <FileEdit className="h-4 w-4 mr-2" />
              Write Article
            </Button>
          </CardContent>
        </Card>

        {/* Business Overview */}
        <Card>
          <CardHeader>
            <CardTitle>Business Overview</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center gap-2">
              <span className="text-yellow-500 text-xl">⭐</span>
              <span className="font-medium">4.7 rating</span>
            </div>
            <div className="space-y-2 text-sm">
              <div>
                <span className="font-medium">Category:</span>
                <span className="ml-2 text-muted-foreground">{vendorProfile?.business_category}</span>
              </div>
              <div>
                <span className="font-medium">Location:</span>
                <span className="ml-2 text-muted-foreground">{vendorProfile?.city}</span>
              </div>
              <div>
                <span className="font-medium">Contact:</span>
                <span className="ml-2 text-muted-foreground">{vendorProfile?.contact_phone}</span>
              </div>
            </div>
            <Button variant="outline" className="w-full" onClick={() => navigate('/vendor/store')}>
              Edit Profile
            </Button>
          </CardContent>
        </Card>
      </div>
    </VendorLayout>
  );
};

export default VendorDashboard;
