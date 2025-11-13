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
import { Upload, CalendarIcon, Calendar as CalendarIconLucide, MapPin } from 'lucide-react';
import VendorLayout from '@/components/vendor/VendorLayout';
import { useToast } from '@/hooks/use-toast';
import { format } from 'date-fns';
import { cn } from '@/lib/utils';
import { useFileUpload } from '@/hooks/useFileUpload';
import { FileUpload } from '@/components/ui/file-upload';

const VendorEditEvent = () => {
  const navigate = useNavigate();
  const { eventId } = useParams();
  const { toast } = useToast();
  const { uploadFile, uploading: fileUploading } = useFileUpload();
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [vendorId, setVendorId] = useState<string | null>(null);

  // Form state
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('');
  const [description, setDescription] = useState('');
  const [eventImage, setEventImage] = useState('');
  const [additionalImages, setAdditionalImages] = useState<string[]>([]);
  const [brochure, setBrochure] = useState('');
  const [eventDate, setEventDate] = useState<Date>();
  const [startTime, setStartTime] = useState('');
  const [endTime, setEndTime] = useState('');
  const [locationName, setLocationName] = useState('');
  const [locationNameArabic, setLocationNameArabic] = useState('');
  const [locationAddress, setLocationAddress] = useState('');
  const [price, setPrice] = useState('');
  const [maxAttendees, setMaxAttendees] = useState('');
  const [bookingUrl, setBookingUrl] = useState('');
  const [requirements, setRequirements] = useState('');
  const [isRecurring, setIsRecurring] = useState(false);

  useEffect(() => {
    loadVendorId();
  }, []);

  useEffect(() => {
    if (eventId && vendorId) {
      loadEvent();
    }
  }, [eventId, vendorId]);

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

  const loadEvent = async () => {
    setLoading(true);
    try {
      const { data: event, error } = await supabase
        .from('vendor_events')
        .select('*')
        .eq('id', eventId)
        .eq('vendor_id', vendorId)
        .single();

      if (error) throw error;

      if (event) {
        setTitle(event.title || '');
        setCategory(event.category || '');
        setDescription(event.description || '');
        setEventImage(event.image_url || '');
        setAdditionalImages(event.additional_images || []);
        setBrochure(event.brochure_url || '');
        setEventDate(event.event_date ? new Date(event.event_date) : undefined);
        setStartTime(event.start_time || '');
        setEndTime(event.end_time || '');
        setLocationName(event.location_name || '');
        setLocationNameArabic(event.location_arabic || '');
        setLocationAddress(event.location_address || '');
        setPrice(event.price?.toString() || '');
        setMaxAttendees(event.max_attendees?.toString() || '');
        setBookingUrl(event.booking_url || '');
        setRequirements(event.requirements || '');
        setIsRecurring(event.is_recurring || false);
      }
    } catch (error) {
      console.error('Error loading event:', error);
      toast({
        title: 'Error',
        description: 'Failed to load event',
        variant: 'destructive'
      });
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    // Validation
    if (!title.trim()) {
      toast({
        title: 'Validation Error',
        description: 'Event Title is required',
        variant: 'destructive'
      });
      return;
    }

    if (!category) {
      toast({
        title: 'Validation Error',
        description: 'Category is required',
        variant: 'destructive'
      });
      return;
    }

    if (!eventDate) {
      toast({
        title: 'Validation Error',
        description: 'Event Date is required',
        variant: 'destructive'
      });
      return;
    }

    if (!startTime) {
      toast({
        title: 'Validation Error',
        description: 'Start Time is required',
        variant: 'destructive'
      });
      return;
    }

    if (!locationName.trim()) {
      toast({
        title: 'Validation Error',
        description: 'Location is required',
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
      const eventData = {
        vendor_id: vendorId,
        title: title.trim(),
        category,
        description: description.trim() || null,
        image_url: eventImage || null,
        additional_images: additionalImages.length > 0 ? additionalImages : null,
        brochure_url: brochure || null,
        event_date: eventDate.toISOString().split('T')[0],
        start_time: startTime,
        end_time: endTime || null,
        location_name: locationName.trim(),
        location_arabic: locationNameArabic.trim() || null,
        location_address: locationAddress.trim() || null,
        price: price ? parseFloat(price) : null,
        max_attendees: maxAttendees ? parseInt(maxAttendees) : null,
        booking_url: bookingUrl || null,
        requirements: requirements.trim() || null,
        is_recurring: isRecurring,
        updated_at: new Date().toISOString()
      };

      let error;
      if (eventId) {
        const result = await supabase
          .from('vendor_events')
          .update(eventData)
          .eq('id', eventId)
          .eq('vendor_id', vendorId);
        error = result.error;
      } else {
        const result = await supabase
          .from('vendor_events')
          .insert([eventData]);
        error = result.error;
      }

      if (error) throw error;

      toast({
        title: 'Success',
        description: eventId ? 'Event updated successfully' : 'Event created successfully'
      });

      navigate('/vendor/events');
    } catch (error: any) {
      console.error('Error saving event:', error);
      toast({
        title: 'Error',
        description: error.message || 'Failed to save event',
        variant: 'destructive'
      });
    } finally {
      setSaving(false);
    }
  };

  const handleEventImageUpload = async (file: File) => {
    const url = await uploadFile(file, 'images');
    if (url) setEventImage(url);
  };

  const handleBrochureUpload = async (file: File) => {
    const url = await uploadFile(file, 'brochures');
    if (url) setBrochure(url);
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
            <h1 className="text-3xl font-bold flex items-center gap-2">
              <CalendarIconLucide className="h-8 w-8" />
              {eventId ? 'Edit Event' : 'Create New Event'}
            </h1>
            <p className="text-muted-foreground mt-1">
              Create and manage wellness events for your community
            </p>
          </div>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>{eventId ? 'Edit Event' : 'Create New Event'}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Event Title and Category */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="title">Event Title *</Label>
                <Input
                  id="title"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Enter event title"
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="category">Category *</Label>
                <Select value={category} onValueChange={setCategory}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select category" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Workshop">Workshop</SelectItem>
                    <SelectItem value="Yoga">Yoga</SelectItem>
                    <SelectItem value="Meditation">Meditation</SelectItem>
                    <SelectItem value="Fitness">Fitness</SelectItem>
                    <SelectItem value="Nutrition">Nutrition</SelectItem>
                    <SelectItem value="Wellness">Wellness</SelectItem>
                    <SelectItem value="Mental Health">Mental Health</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            {/* Event Description */}
            <div className="space-y-2">
              <Label htmlFor="description">Event Description</Label>
              <Textarea
                id="description"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Use the toolbar to format your event description with headings, bold, italic, lists, and links."
                rows={6}
              />
              <p className="text-xs text-muted-foreground">
                Use the toolbar to format your text with headings, bold, italic, lists, and more.
              </p>
            </div>

            {/* Event Image */}
            <div className="space-y-2">
              <Label>Event Image</Label>
              <FileUpload
                onFileSelect={handleEventImageUpload}
                accept="image/*"
                uploading={fileUploading}
                currentFile={eventImage}
                onRemove={() => setEventImage('')}
                label="Upload Event Image"
                description="Upload Event Image for your event"
              />
            </div>

            {/* Additional Images */}
            <div className="space-y-2">
              <Label>Additional Images</Label>
              <p className="text-xs text-muted-foreground">You can add multiple images for your event</p>
            </div>

            {/* Event Brochure (PDF) */}
            <div className="space-y-2">
              <Label>Event Brochure (PDF)</Label>
              <FileUpload
                onFileSelect={handleBrochureUpload}
                accept=".pdf"
                uploading={fileUploading}
                currentFile={brochure}
                onRemove={() => setBrochure('')}
                label="Upload PDF Brochure"
                description="Upload PDF brochure for your event"
              />
            </div>

            {/* Date and Time */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="space-y-2">
                <Label>Event Date *</Label>
                <Popover>
                  <PopoverTrigger asChild>
                    <Button
                      variant="outline"
                      className={cn(
                        'w-full justify-start text-left font-normal',
                        !eventDate && 'text-muted-foreground'
                      )}
                    >
                      <CalendarIcon className="mr-2 h-4 w-4" />
                      {eventDate ? format(eventDate, 'PPP') : 'Select date'}
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0" align="start">
                    <Calendar
                      mode="single"
                      selected={eventDate}
                      onSelect={setEventDate}
                      initialFocus
                      className="pointer-events-auto"
                    />
                  </PopoverContent>
                </Popover>
              </div>

              <div className="space-y-2">
                <Label htmlFor="startTime">Start Time *</Label>
                <Input
                  id="startTime"
                  type="time"
                  value={startTime}
                  onChange={(e) => setStartTime(e.target.value)}
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="endTime">End Time</Label>
                <Input
                  id="endTime"
                  type="time"
                  value={endTime}
                  onChange={(e) => setEndTime(e.target.value)}
                />
              </div>
            </div>

            {/* Location Details */}
            <div className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="locationName">Location (English) *</Label>
                  <Input
                    id="locationName"
                    value={locationName}
                    onChange={(e) => setLocationName(e.target.value)}
                    placeholder="Enter location address"
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="locationNameArabic">Location (Arabic)</Label>
                  <Input
                    id="locationNameArabic"
                    value={locationNameArabic}
                    onChange={(e) => setLocationNameArabic(e.target.value)}
                    placeholder="أدخل الموقع"
                    dir="rtl"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="locationAddress">Street Address</Label>
                <Textarea
                  id="locationAddress"
                  value={locationAddress}
                  onChange={(e) => setLocationAddress(e.target.value)}
                  placeholder="Enter complete street address"
                  rows={2}
                />
                <p className="text-xs text-muted-foreground">
                  Set the event location by clicking on the map (underneath coordinates)
                </p>
              </div>

              {/* Map placeholder */}
              <div className="border rounded-lg h-48 bg-muted flex items-center justify-center">
                <div className="text-center">
                  <MapPin className="h-8 w-8 mx-auto mb-2 text-muted-foreground" />
                  <p className="text-sm text-muted-foreground">Click to select location</p>
                </div>
              </div>
            </div>

            {/* Pricing and Capacity */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="space-y-2">
                <Label htmlFor="price">Price ($)</Label>
                <Input
                  id="price"
                  type="number"
                  value={price}
                  onChange={(e) => setPrice(e.target.value)}
                  placeholder="0.00"
                  min="0"
                  step="0.01"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="maxAttendees">Max Attendees</Label>
                <Input
                  id="maxAttendees"
                  type="number"
                  value={maxAttendees}
                  onChange={(e) => setMaxAttendees(e.target.value)}
                  placeholder="Unlimited"
                  min="1"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="bookingUrl">Booking URL</Label>
                <Input
                  id="bookingUrl"
                  value={bookingUrl}
                  onChange={(e) => setBookingUrl(e.target.value)}
                  placeholder="External booking link"
                />
              </div>
            </div>

            {/* Requirements */}
            <div className="space-y-2">
              <Label htmlFor="requirements">Requirements/Prerequisites</Label>
              <Textarea
                id="requirements"
                value={requirements}
                onChange={(e) => setRequirements(e.target.value)}
                placeholder="Any requirements or things attendees should know"
                rows={3}
              />
            </div>

            {/* Recurring Event Toggle */}
            <div className="flex items-center gap-2">
              <Switch
                id="isRecurring"
                checked={isRecurring}
                onCheckedChange={setIsRecurring}
              />
              <Label htmlFor="isRecurring" className="cursor-pointer">
                Recurring Event
              </Label>
            </div>

            {/* Action Buttons */}
            <div className="flex justify-end gap-2 pt-4">
              <Button
                variant="outline"
                onClick={() => navigate('/vendor/events')}
                disabled={saving}
              >
                Cancel
              </Button>
              <Button onClick={handleSave} disabled={saving}>
                {saving ? 'Saving...' : eventId ? 'Update Event' : 'Create Event'}
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </VendorLayout>
  );
};

export default VendorEditEvent;
