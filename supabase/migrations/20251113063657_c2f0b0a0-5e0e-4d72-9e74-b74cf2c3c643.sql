-- Create storage bucket for vendor uploads
INSERT INTO storage.buckets (id, name, public)
VALUES ('vendor-uploads', 'vendor-uploads', true);

-- RLS policies for vendor uploads bucket
CREATE POLICY "Vendors can upload their own files"
ON storage.objects
FOR INSERT
TO authenticated
WITH CHECK (
  bucket_id = 'vendor-uploads' AND
  (storage.foldername(name))[1] = auth.uid()::text
);

CREATE POLICY "Vendors can view their own files"
ON storage.objects
FOR SELECT
TO authenticated
USING (
  bucket_id = 'vendor-uploads' AND
  (storage.foldername(name))[1] = auth.uid()::text
);

CREATE POLICY "Vendors can update their own files"
ON storage.objects
FOR UPDATE
TO authenticated
USING (
  bucket_id = 'vendor-uploads' AND
  (storage.foldername(name))[1] = auth.uid()::text
);

CREATE POLICY "Vendors can delete their own files"
ON storage.objects
FOR DELETE
TO authenticated
USING (
  bucket_id = 'vendor-uploads' AND
  (storage.foldername(name))[1] = auth.uid()::text
);

-- Public read access for published content
CREATE POLICY "Public can view vendor uploads"
ON storage.objects
FOR SELECT
TO public
USING (bucket_id = 'vendor-uploads');