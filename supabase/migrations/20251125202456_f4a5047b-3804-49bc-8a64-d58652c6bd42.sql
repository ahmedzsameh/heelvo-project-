-- Add location coordinates to vendor_profiles
ALTER TABLE public.vendor_profiles
ADD COLUMN IF NOT EXISTS latitude numeric(10, 8),
ADD COLUMN IF NOT EXISTS longitude numeric(11, 8);

-- Add slug field for URL routing
ALTER TABLE public.vendor_profiles
ADD COLUMN IF NOT EXISTS slug text UNIQUE;

-- Add is_premium field for featured vendors
ALTER TABLE public.vendor_profiles
ADD COLUMN IF NOT EXISTS is_premium boolean DEFAULT false;

-- Create index for location queries
CREATE INDEX IF NOT EXISTS idx_vendor_profiles_location ON public.vendor_profiles(latitude, longitude);

-- Allow public to view approved vendor profiles for map display
CREATE POLICY "Public can view approved vendor profiles"
ON public.vendor_profiles
FOR SELECT
USING (approval_status = 'approved' AND is_active = true);