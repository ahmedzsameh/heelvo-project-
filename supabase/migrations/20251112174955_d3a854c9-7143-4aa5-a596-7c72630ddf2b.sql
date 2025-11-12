-- Add approval status to vendor_profiles
ALTER TABLE public.vendor_profiles 
ADD COLUMN approval_status text NOT NULL DEFAULT 'pending' CHECK (approval_status IN ('pending', 'approved', 'rejected'));

-- Add approval status to writer_profiles
ALTER TABLE public.writer_profiles 
ADD COLUMN approval_status text NOT NULL DEFAULT 'pending' CHECK (approval_status IN ('pending', 'approved', 'rejected'));

-- Add approval related fields
ALTER TABLE public.vendor_profiles 
ADD COLUMN approved_by uuid REFERENCES auth.users(id),
ADD COLUMN approved_at timestamp with time zone;

ALTER TABLE public.writer_profiles 
ADD COLUMN approved_by uuid REFERENCES auth.users(id),
ADD COLUMN approved_at timestamp with time zone;

-- Create index for faster queries on approval status
CREATE INDEX idx_vendor_profiles_approval_status ON public.vendor_profiles(approval_status);
CREATE INDEX idx_writer_profiles_approval_status ON public.writer_profiles(approval_status);

-- Update RLS policies for vendor_profiles to include approval check
DROP POLICY IF EXISTS "Users can view their own vendor profile" ON public.vendor_profiles;
CREATE POLICY "Users can view their own vendor profile" 
ON public.vendor_profiles 
FOR SELECT 
USING (auth.uid() = user_id);

-- Allow admins to view all vendor profiles
CREATE POLICY "Admins can view all vendor profiles" 
ON public.vendor_profiles 
FOR SELECT 
USING (public.has_role(auth.uid(), 'admin'));

-- Allow admins to update vendor profiles for approval
CREATE POLICY "Admins can update vendor profiles" 
ON public.vendor_profiles 
FOR UPDATE 
USING (public.has_role(auth.uid(), 'admin'));

-- Update RLS policies for writer_profiles to include approval check
DROP POLICY IF EXISTS "Users can view their own writer profile" ON public.writer_profiles;
CREATE POLICY "Users can view their own writer profile" 
ON public.writer_profiles 
FOR SELECT 
USING (auth.uid() = user_id);

-- Allow admins to view all writer profiles
CREATE POLICY "Admins can view all writer profiles" 
ON public.writer_profiles 
FOR SELECT 
USING (public.has_role(auth.uid(), 'admin'));

-- Allow admins to update writer profiles for approval
CREATE POLICY "Admins can update writer profiles" 
ON public.writer_profiles 
FOR UPDATE 
USING (public.has_role(auth.uid(), 'admin'));