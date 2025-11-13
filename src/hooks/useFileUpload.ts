import { useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';

export const useFileUpload = () => {
  const [uploading, setUploading] = useState(false);
  const { toast } = useToast();

  const uploadFile = async (
    file: File,
    folder: 'images' | 'documents' | 'brochures'
  ): Promise<string | null> => {
    try {
      setUploading(true);

      // Get current user
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        toast({
          title: 'Error',
          description: 'You must be logged in to upload files',
          variant: 'destructive'
        });
        return null;
      }

      // Create unique filename with user ID folder structure
      const fileExt = file.name.split('.').pop();
      const fileName = `${user.id}/${folder}/${Date.now()}-${Math.random().toString(36).substring(7)}.${fileExt}`;

      // Upload file to Supabase Storage
      const { data, error } = await supabase.storage
        .from('vendor-uploads')
        .upload(fileName, file, {
          cacheControl: '3600',
          upsert: false
        });

      if (error) {
        throw error;
      }

      // Get public URL
      const { data: { publicUrl } } = supabase.storage
        .from('vendor-uploads')
        .getPublicUrl(data.path);

      toast({
        title: 'Success',
        description: 'File uploaded successfully'
      });

      return publicUrl;
    } catch (error: any) {
      console.error('Error uploading file:', error);
      toast({
        title: 'Upload Error',
        description: error.message || 'Failed to upload file',
        variant: 'destructive'
      });
      return null;
    } finally {
      setUploading(false);
    }
  };

  const deleteFile = async (fileUrl: string): Promise<boolean> => {
    try {
      // Extract file path from URL
      const urlParts = fileUrl.split('/vendor-uploads/');
      if (urlParts.length < 2) {
        throw new Error('Invalid file URL');
      }
      
      const filePath = urlParts[1];

      const { error } = await supabase.storage
        .from('vendor-uploads')
        .remove([filePath]);

      if (error) {
        throw error;
      }

      toast({
        title: 'Success',
        description: 'File deleted successfully'
      });

      return true;
    } catch (error: any) {
      console.error('Error deleting file:', error);
      toast({
        title: 'Delete Error',
        description: error.message || 'Failed to delete file',
        variant: 'destructive'
      });
      return false;
    }
  };

  return { uploadFile, deleteFile, uploading };
};
