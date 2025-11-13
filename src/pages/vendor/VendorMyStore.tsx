import { useEffect, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { MapPin, Phone, Mail, Eye, EyeOff } from 'lucide-react';
import VendorLayout from '@/components/vendor/VendorLayout';

const VendorMyStore = () => {
  const [vendorProfile, setVendorProfile] = useState<any>(null);
  const [showPin, setShowPin] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadVendorProfile();
  }, []);

  const loadVendorProfile = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const { data: profile } = await supabase
        .from('vendor_profiles')
        .select('*')
        .eq('user_id', user.id)
        .single();

      setVendorProfile(profile);
    } catch (error) {
      console.error('Error loading vendor profile:', error);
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
          <h1 className="text-3xl font-bold">My Store Profile</h1>
          <Button onClick={() => window.location.href = '/vendor/store/edit'}>
            <span className="mr-2">✏️</span>
            Edit Profile
          </Button>
        </div>

        {/* Hero Section */}
        <Card>
          <div className="h-48 bg-gradient-to-r from-orange-400 to-pink-400 rounded-t-lg relative">
            <div className="absolute bottom-4 left-4 bg-white p-3 rounded-lg shadow-lg">
              <div className="text-2xl font-bold text-primary">Logo</div>
            </div>
          </div>
          <CardContent className="pt-16">
            <div className="flex items-start justify-between">
              <div>
                <h2 className="text-2xl font-bold mb-2">{vendorProfile?.business_name}</h2>
                <Badge variant="secondary">General</Badge>
                <p className="mt-4 text-muted-foreground">
                  {vendorProfile?.business_description || 'No description available'}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Contact & Location */}
          <div className="lg:col-span-2 space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <MapPin className="h-5 w-5" />
                  Our Locations
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="border rounded-lg p-4">
                  <div className="flex items-start justify-between mb-2">
                    <h3 className="font-semibold">{vendorProfile?.business_name} - Main</h3>
                    <Badge>Main</Badge>
                  </div>
                  <p className="text-sm text-muted-foreground">{vendorProfile?.business_address}</p>
                  <p className="text-sm text-muted-foreground flex items-center gap-2 mt-2">
                    <Phone className="h-4 w-4" />
                    {vendorProfile?.contact_phone}
                  </p>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Contact & Location</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <p className="text-sm text-muted-foreground mb-2">Main business contact info:</p>
                  <div className="space-y-2 text-sm">
                    <div className="flex items-start gap-2">
                      <MapPin className="h-4 w-4 mt-0.5 text-muted-foreground" />
                      <span>{vendorProfile?.business_address}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Phone className="h-4 w-4 text-muted-foreground" />
                      <span>{vendorProfile?.contact_phone}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Mail className="h-4 w-4 text-muted-foreground" />
                      <span>{vendorProfile?.contact_email}</span>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <span>🔧</span>
                  Store Settings
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <p className="text-sm font-medium mb-2">Coupon Redemption PIN</p>
                  <div className="flex items-center gap-2">
                    <div className="flex-1 px-3 py-2 bg-muted rounded-md font-mono">
                      {showPin ? '123456' : '••••••'}
                    </div>
                    <Button
                      variant="outline"
                      size="icon"
                      onClick={() => setShowPin(!showPin)}
                    >
                      {showPin ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </VendorLayout>
  );
};

export default VendorMyStore;
