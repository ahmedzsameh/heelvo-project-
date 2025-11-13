import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { Calendar } from '@/components/ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Upload, CalendarIcon, Ticket } from 'lucide-react';
import VendorLayout from '@/components/vendor/VendorLayout';
import { useToast } from '@/hooks/use-toast';
import { format } from 'date-fns';
import { cn } from '@/lib/utils';
import { useFileUpload } from '@/hooks/useFileUpload';
import { FileUpload } from '@/components/ui/file-upload';

const VendorEditCoupon = () => {
  const navigate = useNavigate();
  const { couponId } = useParams();
  const { toast } = useToast();
  const { uploadFile, uploading: fileUploading } = useFileUpload();
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [vendorId, setVendorId] = useState<string | null>(null);

  // Form state
  const [title, setTitle] = useState('');
  const [titleArabic, setTitleArabic] = useState('');
  const [code, setCode] = useState('');
  const [coverImage, setCoverImage] = useState('');
  const [description, setDescription] = useState('');
  const [descriptionArabic, setDescriptionArabic] = useState('');
  const [discountType, setDiscountType] = useState('percentage');
  const [discountValue, setDiscountValue] = useState('');
  const [minimumPurchase, setMinimumPurchase] = useState('');
  const [validFrom, setValidFrom] = useState<Date>();
  const [validUntil, setValidUntil] = useState<Date>();
  const [quantity, setQuantity] = useState('');
  const [isActive, setIsActive] = useState(true);

  useEffect(() => {
    loadVendorId();
  }, []);

  useEffect(() => {
    if (couponId && vendorId) {
      loadCoupon();
    }
  }, [couponId, vendorId]);

  const loadVendorId = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const { data: profile } = await supabase
        .from('vendor_profiles')
        .select('id')
        .eq('user_id', user.id)
        .single();

      if (profile) {
        setVendorId(profile.id);
      }
    } catch (error) {
      console.error('Error loading vendor profile:', error);
    }
  };

  const loadCoupon = async () => {
    setLoading(true);
    try {
      const { data: coupon, error } = await supabase
        .from('coupons')
        .select('*')
        .eq('id', couponId)
        .eq('vendor_id', vendorId)
        .single();

      if (error) throw error;

      if (coupon) {
        setTitle(coupon.title || '');
        setTitleArabic(coupon.title_arabic || '');
        setCode(coupon.code || '');
        setCoverImage(coupon.cover_image_url || '');
        setDescription(coupon.description || '');
        setDescriptionArabic(coupon.description_arabic || '');
        setDiscountType(coupon.discount_type || 'percentage');
        setDiscountValue(coupon.discount_value?.toString() || '');
        setMinimumPurchase(coupon.minimum_purchase?.toString() || '');
        setValidFrom(coupon.valid_from ? new Date(coupon.valid_from) : undefined);
        setValidUntil(coupon.valid_until ? new Date(coupon.valid_until) : undefined);
        setQuantity(coupon.quantity?.toString() || '');
        setIsActive(coupon.is_active ?? true);
      }
    } catch (error) {
      console.error('Error loading coupon:', error);
      toast({
        title: 'Error',
        description: 'Failed to load coupon',
        variant: 'destructive'
      });
    } finally {
      setLoading(false);
    }
  };

  const generateCode = () => {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
    let code = '';
    for (let i = 0; i < 10; i++) {
      code += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    setCode(code);
  };

  const handleCoverImageUpload = async (file: File) => {
    const url = await uploadFile(file, 'images');
    if (url) setCoverImage(url);
  };

  const handleSave = async () => {
    // Validation
    if (!title.trim()) {
      toast({
        title: 'Validation Error',
        description: 'Title (English) is required',
        variant: 'destructive'
      });
      return;
    }

    if (!code.trim()) {
      toast({
        title: 'Validation Error',
        description: 'Voucher Code is required',
        variant: 'destructive'
      });
      return;
    }

    if (!discountValue || parseFloat(discountValue) <= 0) {
      toast({
        title: 'Validation Error',
        description: 'Discount Value must be greater than 0',
        variant: 'destructive'
      });
      return;
    }

    if (!validFrom) {
      toast({
        title: 'Validation Error',
        description: 'Valid From date is required',
        variant: 'destructive'
      });
      return;
    }

    if (!validUntil) {
      toast({
        title: 'Validation Error',
        description: 'Valid Until date is required',
        variant: 'destructive'
      });
      return;
    }

    if (!quantity || parseInt(quantity) <= 0) {
      toast({
        title: 'Validation Error',
        description: 'Coupon Quantity must be greater than 0',
        variant: 'destructive'
      });
      return;
    }

    if (!vendorId) {
      toast({
        title: 'Error',
        description: 'Vendor profile not found',
        variant: 'destructive'
      });
      return;
    }

    setSaving(true);
    try {
      const couponData = {
        vendor_id: vendorId,
        title: title.trim(),
        title_arabic: titleArabic.trim() || null,
        code: code.trim().toUpperCase(),
        cover_image_url: coverImage || null,
        description: description.trim() || null,
        description_arabic: descriptionArabic.trim() || null,
        discount_type: discountType,
        discount_value: parseFloat(discountValue),
        minimum_purchase: minimumPurchase ? parseFloat(minimumPurchase) : null,
        valid_from: validFrom.toISOString(),
        valid_until: validUntil.toISOString(),
        quantity: parseInt(quantity),
        is_active: isActive,
        updated_at: new Date().toISOString()
      };

      let error;
      if (couponId) {
        // Update existing coupon
        const result = await supabase
          .from('coupons')
          .update(couponData)
          .eq('id', couponId)
          .eq('vendor_id', vendorId);
        error = result.error;
      } else {
        // Create new coupon
        const result = await supabase
          .from('coupons')
          .insert([couponData]);
        error = result.error;
      }

      if (error) throw error;

      toast({
        title: 'Success',
        description: couponId ? 'Coupon updated successfully' : 'Coupon created successfully'
      });

      navigate('/vendor/coupons');
    } catch (error: any) {
      console.error('Error saving coupon:', error);
      toast({
        title: 'Error',
        description: error.message || 'Failed to save coupon',
        variant: 'destructive'
      });
    } finally {
      setSaving(false);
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
            <h1 className="text-3xl font-bold">
              {couponId ? 'Edit Voucher' : 'Create New Voucher'}
            </h1>
            <p className="text-muted-foreground mt-1">
              Create and manage discount coupons for your customers
            </p>
          </div>
        </div>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Ticket className="h-5 w-5" />
              {couponId ? 'Edit Voucher' : 'Create New Voucher'}
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Title Fields */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="title">Title (English) *</Label>
                <Input
                  id="title"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g., Summer Sale"
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="titleArabic">Title (Arabic)</Label>
                <Input
                  id="titleArabic"
                  value={titleArabic}
                  onChange={(e) => setTitleArabic(e.target.value)}
                  placeholder="مثال: تخفيضات الصيف"
                  dir="rtl"
                />
              </div>
            </div>

            {/* Voucher Code */}
            <div className="space-y-2">
              <Label htmlFor="code">Voucher Code *</Label>
              <div className="flex gap-2">
                <Input
                  id="code"
                  value={code}
                  onChange={(e) => setCode(e.target.value.toUpperCase())}
                  placeholder="SAVE10GSMU"
                  className="font-mono"
                  required
                />
                <Button type="button" variant="outline" onClick={generateCode}>
                  Generate
                </Button>
              </div>
            </div>

            {/* Cover Image */}
            <div className="space-y-2">
              <Label>Cover Image</Label>
              <FileUpload
                onFileSelect={handleCoverImageUpload}
                accept="image/*"
                uploading={fileUploading}
                currentFile={coverImage}
                onRemove={() => setCoverImage('')}
                label="Upload Image"
                description="Click to upload coupon cover image"
              />
            </div>

            {/* Description Fields */}
            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="description">Description (English)</Label>
                <Textarea
                  id="description"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Enter coupon description"
                  rows={4}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="descriptionArabic">Description (Arabic)</Label>
                <Textarea
                  id="descriptionArabic"
                  value={descriptionArabic}
                  onChange={(e) => setDescriptionArabic(e.target.value)}
                  placeholder="أدخل وصف القسيمة"
                  rows={4}
                  dir="rtl"
                />
              </div>
            </div>

            {/* Discount Details */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="space-y-2">
                <Label htmlFor="discountType">Discount Type *</Label>
                <Select value={discountType} onValueChange={setDiscountType}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="percentage">Percentage Off</SelectItem>
                    <SelectItem value="fixed">Fixed Amount</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="discountValue">
                  Discount Value * ({discountType === 'percentage' ? '%' : '$'})
                </Label>
                <Input
                  id="discountValue"
                  type="number"
                  value={discountValue}
                  onChange={(e) => setDiscountValue(e.target.value)}
                  placeholder="0"
                  min="0"
                  step="0.01"
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="minimumPurchase">Minimum Purchase ($)</Label>
                <Input
                  id="minimumPurchase"
                  type="number"
                  value={minimumPurchase}
                  onChange={(e) => setMinimumPurchase(e.target.value)}
                  placeholder="0"
                  min="0"
                  step="0.01"
                />
              </div>
            </div>

            {/* Validity Dates */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Valid From *</Label>
                <Popover>
                  <PopoverTrigger asChild>
                    <Button
                      variant="outline"
                      className={cn(
                        'w-full justify-start text-left font-normal',
                        !validFrom && 'text-muted-foreground'
                      )}
                    >
                      <CalendarIcon className="mr-2 h-4 w-4" />
                      {validFrom ? format(validFrom, 'PPP') : 'Select date'}
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0" align="start">
                    <Calendar
                      mode="single"
                      selected={validFrom}
                      onSelect={setValidFrom}
                      initialFocus
                      className="pointer-events-auto"
                    />
                  </PopoverContent>
                </Popover>
              </div>

              <div className="space-y-2">
                <Label>Valid Until *</Label>
                <Popover>
                  <PopoverTrigger asChild>
                    <Button
                      variant="outline"
                      className={cn(
                        'w-full justify-start text-left font-normal',
                        !validUntil && 'text-muted-foreground'
                      )}
                    >
                      <CalendarIcon className="mr-2 h-4 w-4" />
                      {validUntil ? format(validUntil, 'PPP') : 'Select date'}
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0" align="start">
                    <Calendar
                      mode="single"
                      selected={validUntil}
                      onSelect={setValidUntil}
                      initialFocus
                      className="pointer-events-auto"
                      disabled={(date) => validFrom ? date < validFrom : false}
                    />
                  </PopoverContent>
                </Popover>
              </div>
            </div>

            {/* Quantity */}
            <div className="space-y-2">
              <Label htmlFor="quantity">Coupon Quantity</Label>
              <Input
                id="quantity"
                type="number"
                value={quantity}
                onChange={(e) => setQuantity(e.target.value)}
                placeholder="Enter available quantity"
                min="1"
              />
            </div>

            {/* Active Toggle */}
            <div className="flex items-center gap-2">
              <Switch
                id="isActive"
                checked={isActive}
                onCheckedChange={setIsActive}
              />
              <Label htmlFor="isActive" className="cursor-pointer">
                Voucher is Active
              </Label>
            </div>

            {/* Action Buttons */}
            <div className="flex justify-end gap-2 pt-4">
              <Button
                variant="outline"
                onClick={() => navigate('/vendor/coupons')}
                disabled={saving}
              >
                Cancel
              </Button>
              <Button onClick={handleSave} disabled={saving}>
                {saving ? 'Saving...' : couponId ? 'Update Voucher' : 'Create Voucher'}
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </VendorLayout>
  );
};

export default VendorEditCoupon;
