-- Add is_active column to client_profiles
ALTER TABLE public.client_profiles
ADD COLUMN is_active boolean NOT NULL DEFAULT true;

-- Add is_active column to vendor_profiles
ALTER TABLE public.vendor_profiles
ADD COLUMN is_active boolean NOT NULL DEFAULT true;

-- Add is_active column to writer_profiles
ALTER TABLE public.writer_profiles
ADD COLUMN is_active boolean NOT NULL DEFAULT true;

-- Add index for better performance on active status queries
CREATE INDEX idx_client_profiles_active ON public.client_profiles(is_active);
CREATE INDEX idx_vendor_profiles_active ON public.vendor_profiles(is_active);
CREATE INDEX idx_writer_profiles_active ON public.writer_profiles(is_active);