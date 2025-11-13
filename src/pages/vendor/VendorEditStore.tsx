import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Checkbox } from '@/components/ui/checkbox';
import { MapPin, Phone, Mail, Eye, EyeOff, Plus, X } from 'lucide-react';
import VendorLayout from '@/components/vendor/VendorLayout';
import { useToast } from '@/hooks/use-toast';
import { useFileUpload } from '@/hooks/useFileUpload';
import { FileUpload } from '@/components/ui/file-upload';

interface Location {
  id: string;
  name: string;
  name_arabic: string;
  phone: string;
  address: string;
}

const VendorEditStore = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const { uploadFile, uploading } = useFileUpload();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [showPin, setShowPin] = useState(false);
  
  // Form state
  const [businessName, setBusinessName] = useState('');
  const [businessNameArabic, setBusinessNameArabic] = useState('');
  const [description, setDescription] = useState('');
  const [descriptionArabic, setDescriptionArabic] = useState('');
  const [category, setCategory] = useState('');
  const [contactPhone, setContactPhone] = useState('');
  const [contactEmail, setContactEmail] = useState('');
  const [website, setWebsite] = useState('');
  const [logo, setLogo] = useState('');
  const [bannerImage, setBannerImage] = useState('');
  const [tradeLicense, setTradeLicense] = useState('');
  const [locations, setLocations] = useState<Location[]>([
    { id: '1', name: '', name_arabic: '', phone: '', address: '' }
  ]);
  const [redemptionPin, setRedemptionPin] = useState('123456');
  const [instagram, setInstagram] = useState('');
  const [facebook, setFacebook] = useState('');
  const [twitter, setTwitter] = useState('');
  const [isPublic, setIsPublic] = useState(true);

  useEffect(() => {
    loadVendorProfile();
  }, []);

  const loadVendorProfile = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const { data: profile, error } = await supabase
        .from('vendor_profiles')
        .select('*')
        .eq('user_id', user.id)
        .single();

      if (error) throw error;

      if (profile) {
        setBusinessName(profile.business_name || '');
        setDescription(profile.business_description || '');
        setCategory(profile.business_category || '');
        setContactPhone(profile.contact_phone || '');
        setContactEmail(profile.contact_email || '');
        setWebsite(profile.website || '');
        
        // Set first location from existing data
        if (profile.business_address) {
          setLocations([{
            id: '1',
            name: profile.business_name + ' - Main',
            name_arabic: '',
            phone: profile.contact_phone || '',
            address: profile.business_address || ''
          }]);
        }
      }
    } catch (error) {
      console.error('Error loading vendor profile:', error);
      toast({
        title: 'Error',
        description: 'Failed to load store profile',
        variant: 'destructive'
      });
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('Not authenticated');

      const { error } = await supabase
        .from('vendor_profiles')
        .update({
          business_name: businessName,
          business_description: description,
          business_category: category,
          contact_phone: contactPhone,
          contact_email: contactEmail,
          website: website,
          business_address: locations[0]?.address || '',
          updated_at: new Date().toISOString()
        })
        .eq('user_id', user.id);

      if (error) throw error;

      toast({
        title: 'Success',
        description: 'Store profile updated successfully'
      });
      
      navigate('/vendor/store');
    } catch (error) {
      console.error('Error saving profile:', error);
      toast({
        title: 'Error',
        description: 'Failed to save store profile',
        variant: 'destructive'
      });
    } finally {
      setSaving(false);
    }
  };

  const handleLogoUpload = async (file: File) => {
    const url = await uploadFile(file, 'images');
    if (url) setLogo(url);
  };

  const handleBannerUpload = async (file: File) => {
    const url = await uploadFile(file, 'images');
    if (url) setBannerImage(url);
  };

  const handleLicenseUpload = async (file: File) => {
    const url = await uploadFile(file, 'documents');
    if (url) setTradeLicense(url);
  };

  const addLocation = () => {
    setLocations([...locations, {
      id: Date.now().toString(),
      name: '',
      name_arabic: '',
      phone: '',
      address: ''
    }]);
  };

  const removeLocation = (id: string) => {
    setLocations(locations.filter(loc => loc.id !== id));
  };

  const updateLocation = (id: string, field: keyof Location, value: string) => {
    setLocations(locations.map(loc => 
      loc.id === id ? { ...loc, [field]: value } : loc
    ));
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
          <h1 className="text-3xl font-bold">Edit Store Profile</h1>
        </div>

        {/* Basic Information */}
        <Card>
          <CardHeader>
            <CardTitle>Basic Information</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="businessName">Business Name *</Label>
                <Input
                  id="businessName"
                  value={businessName}
                  onChange={(e) => setBusinessName(e.target.value)}
                  placeholder="Enter business name"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="businessNameArabic">Business Name (Arabic)</Label>
                <Input
                  id="businessNameArabic"
                  value={businessNameArabic}
                  onChange={(e) => setBusinessNameArabic(e.target.value)}
                  placeholder="أدخل اسم العمل"
                  dir="rtl"
                />
              </div>
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="description">Description</Label>
              <Textarea
                id="description"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Describe your business in detail, including the services offered, target clients, and unique selling proposition."
                rows={4}
              />
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="descriptionArabic">Description (Arabic)</Label>
              <Textarea
                id="descriptionArabic"
                value={descriptionArabic}
                onChange={(e) => setDescriptionArabic(e.target.value)}
                placeholder="وصف عملك"
                rows={4}
                dir="rtl"
              />
            </div>
          </CardContent>
        </Card>

        {/* Business Details */}
        <Card>
          <CardHeader>
            <CardTitle>Business Details</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="category">Business Category *</Label>
              <Select value={category} onValueChange={setCategory}>
                <SelectTrigger>
                  <SelectValue placeholder="Select category" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="General">General</SelectItem>
                  <SelectItem value="Fitness">Fitness</SelectItem>
                  <SelectItem value="Spa">Spa & Wellness</SelectItem>
                  <SelectItem value="Nutrition">Nutrition</SelectItem>
                  <SelectItem value="Beauty">Beauty</SelectItem>
                  <SelectItem value="Mental Health">Mental Health</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="contactPhone">Contact Phone *</Label>
                <Input
                  id="contactPhone"
                  value={contactPhone}
                  onChange={(e) => setContactPhone(e.target.value)}
                  placeholder="+971 XX XXX XXXX"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="contactEmail">Contact Email *</Label>
                <Input
                  id="contactEmail"
                  type="email"
                  value={contactEmail}
                  onChange={(e) => setContactEmail(e.target.value)}
                  placeholder="contact@business.com"
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="website">Website</Label>
              <Input
                id="website"
                value={website}
                onChange={(e) => setWebsite(e.target.value)}
                placeholder="https://www.yourbusiness.com"
              />
            </div>
          </CardContent>
        </Card>

        {/* Multiple Locations */}
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className="flex items-center gap-2">
                <MapPin className="h-5 w-5" />
                Multiple Locations
              </CardTitle>
              <Button variant="outline" size="sm" onClick={addLocation}>
                <Plus className="h-4 w-4 mr-2" />
                Add Location
              </Button>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            {locations.map((location, index) => (
              <Card key={location.id} className="relative">
                {locations.length > 1 && (
                  <Button
                    variant="ghost"
                    size="icon"
                    className="absolute top-2 right-2"
                    onClick={() => removeLocation(location.id)}
                  >
                    <X className="h-4 w-4" />
                  </Button>
                )}
                <CardContent className="pt-6 space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label>Location Name</Label>
                      <Input
                        value={location.name}
                        onChange={(e) => updateLocation(location.id, 'name', e.target.value)}
                        placeholder="Main Branch"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>Location Name (Arabic)</Label>
                      <Input
                        value={location.name_arabic}
                        onChange={(e) => updateLocation(location.id, 'name_arabic', e.target.value)}
                        placeholder="الفرع الرئيسي"
                        dir="rtl"
                      />
                    </div>
                  </div>
                  
                  <div className="space-y-2">
                    <Label>Phone Number</Label>
                    <Input
                      value={location.phone}
                      onChange={(e) => updateLocation(location.id, 'phone', e.target.value)}
                      placeholder="+971 XX XXX XXXX"
                    />
                  </div>
                  
                  <div className="space-y-2">
                    <Label>Street Address</Label>
                    <Textarea
                      value={location.address}
                      onChange={(e) => updateLocation(location.id, 'address', e.target.value)}
                      placeholder="Enter complete address"
                      rows={2}
                    />
                  </div>
                </CardContent>
              </Card>
            ))}
          </CardContent>
        </Card>

            {/* Manage Branding */}
            <Card>
              <CardHeader>
                <CardTitle>Manage Branding</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Logo & Branding</Label>
                    <FileUpload
                      onFileSelect={handleLogoUpload}
                      accept="image/*"
                      uploading={uploading}
                      currentFile={logo}
                      onRemove={() => setLogo('')}
                      label="Upload Company Logo"
                      description="Upload your company logo"
                    />
                  </div>
                  
                  <div className="space-y-2">
                    <Label>Banner Image</Label>
                    <FileUpload
                      onFileSelect={handleBannerUpload}
                      accept="image/*"
                      uploading={uploading}
                      currentFile={bannerImage}
                      onRemove={() => setBannerImage('')}
                      label="Upload Cover Image"
                      description="Upload a cover/banner image"
                    />
                  </div>
                </div>
              </CardContent>
            </Card>

        {/* Store Settings */}
        <Card>
          <CardHeader>
            <CardTitle>Store Settings</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label>Coupon Redemption PIN</Label>
              <p className="text-sm text-muted-foreground">
                6-digit PIN required when redeeming coupons at your location
              </p>
              <div className="flex items-center gap-2 max-w-xs">
                <Input
                  type={showPin ? 'text' : 'password'}
                  value={redemptionPin}
                  onChange={(e) => setRedemptionPin(e.target.value)}
                  maxLength={6}
                  className="font-mono"
                />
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

            {/* Trade License */}
            <Card>
              <CardHeader>
                <CardTitle>Trade License</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  <Label>Upload License</Label>
                  <FileUpload
                    onFileSelect={handleLicenseUpload}
                    accept=".pdf,.doc,.docx,image/*"
                    uploading={uploading}
                    currentFile={tradeLicense}
                    onRemove={() => setTradeLicense('')}
                    label="Upload License"
                    description="Upload your trade license document"
                  />
                </div>
              </CardContent>
            </Card>

        {/* Social Media */}
        <Card>
          <CardHeader>
            <CardTitle>Social Media</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="instagram">Instagram URL</Label>
              <Input
                id="instagram"
                value={instagram}
                onChange={(e) => setInstagram(e.target.value)}
                placeholder="https://instagram.com/yourbusiness"
              />
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="facebook">Facebook URL</Label>
              <Input
                id="facebook"
                value={facebook}
                onChange={(e) => setFacebook(e.target.value)}
                placeholder="https://facebook.com/yourbusiness"
              />
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="twitter">Twitter URL</Label>
              <Input
                id="twitter"
                value={twitter}
                onChange={(e) => setTwitter(e.target.value)}
                placeholder="https://twitter.com/yourbusiness"
              />
            </div>
          </CardContent>
        </Card>

        {/* Actions */}
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Checkbox
                  id="public"
                  checked={isPublic}
                  onCheckedChange={(checked) => setIsPublic(checked as boolean)}
                />
                <Label htmlFor="public" className="cursor-pointer">
                  Make store public and visible to customers
                </Label>
              </div>
              
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  onClick={() => navigate('/vendor/store')}
                  disabled={saving}
                >
                  Cancel
                </Button>
                <Button onClick={handleSave} disabled={saving}>
                  {saving ? 'Saving...' : 'Save Profile'}
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </VendorLayout>
  );
};

export default VendorEditStore;
