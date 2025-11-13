import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Upload, FileText, Plus, X } from 'lucide-react';
import VendorLayout from '@/components/vendor/VendorLayout';
import { useToast } from '@/hooks/use-toast';
import { useFileUpload } from '@/hooks/useFileUpload';
import { FileUpload } from '@/components/ui/file-upload';

const VendorEditBlogPost = () => {
  const navigate = useNavigate();
  const { postId } = useParams();
  const { toast } = useToast();
  const { uploadFile, uploading: fileUploading } = useFileUpload();
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [vendorId, setVendorId] = useState<string | null>(null);

  // Form state
  const [authorType, setAuthorType] = useState('vendor');
  const [title, setTitle] = useState('');
  const [slug, setSlug] = useState('');
  const [excerpt, setExcerpt] = useState('');
  const [content, setContent] = useState('');
  const [featuredImage, setFeaturedImage] = useState('');
  const [additionalImages, setAdditionalImages] = useState<string[]>([]);
  const [category, setCategory] = useState('');
  const [readingTime, setReadingTime] = useState('');
  const [tags, setTags] = useState<string[]>([]);
  const [newTag, setNewTag] = useState('');
  const [status, setStatus] = useState<'draft' | 'published'>('draft');

  useEffect(() => {
    loadVendorId();
  }, []);

  useEffect(() => {
    if (postId && vendorId) {
      loadPost();
    }
  }, [postId, vendorId]);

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

  const loadPost = async () => {
    setLoading(true);
    try {
      const { data: post, error } = await supabase
        .from('blog_posts')
        .select('*')
        .eq('id', postId)
        .eq('author_id', vendorId)
        .eq('author_type', 'vendor')
        .single();

      if (error) throw error;

      if (post) {
        setTitle(post.title || '');
        setSlug(post.slug || '');
        setExcerpt(post.excerpt || '');
        setContent(post.content || '');
        setFeaturedImage(post.featured_image_url || '');
        setCategory(post.category || '');
        setTags(post.tags || []);
        const postStatus = post.status === 'published' ? 'published' : 'draft';
        setStatus(postStatus);
      }
    } catch (error) {
      console.error('Error loading post:', error);
      toast({
        title: 'Error',
        description: 'Failed to load article',
        variant: 'destructive'
      });
    } finally {
      setLoading(false);
    }
  };

  const generateSlug = (text: string) => {
    return text
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '');
  };

  const handleTitleChange = (value: string) => {
    setTitle(value);
    if (!postId) {
      setSlug(generateSlug(value));
    }
  };

  const addTag = () => {
    if (newTag.trim() && !tags.includes(newTag.trim())) {
      setTags([...tags, newTag.trim()]);
      setNewTag('');
    }
  };

  const removeTag = (tagToRemove: string) => {
    setTags(tags.filter(tag => tag !== tagToRemove));
  };

  const handleFeaturedImageUpload = async (file: File) => {
    const url = await uploadFile(file, 'images');
    if (url) setFeaturedImage(url);
  };

  const handleSave = async () => {
    // Validation
    if (!title.trim()) {
      toast({
        title: 'Validation Error',
        description: 'Article Title is required',
        variant: 'destructive'
      });
      return;
    }

    if (!slug.trim()) {
      toast({
        title: 'Validation Error',
        description: 'URL Slug is required',
        variant: 'destructive'
      });
      return;
    }

    if (!content.trim()) {
      toast({
        title: 'Validation Error',
        description: 'Article Content is required',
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
      const postData = {
        author_id: vendorId,
        author_type: 'vendor',
        title: title.trim(),
        slug: slug.trim(),
        excerpt: excerpt.trim() || null,
        content: content.trim(),
        featured_image_url: featuredImage || null,
        category,
        tags: tags.length > 0 ? tags : null,
        status,
        updated_at: new Date().toISOString(),
        ...(status === 'published' && !postId ? { published_at: new Date().toISOString() } : {})
      };

      let error;
      if (postId) {
        const result = await supabase
          .from('blog_posts')
          .update(postData)
          .eq('id', postId)
          .eq('author_id', vendorId);
        error = result.error;
      } else {
        const result = await supabase
          .from('blog_posts')
          .insert([postData]);
        error = result.error;
      }

      if (error) throw error;

      toast({
        title: 'Success',
        description: postId ? 'Article updated successfully' : 'Article created successfully'
      });

      navigate('/vendor/blog');
    } catch (error: any) {
      console.error('Error saving post:', error);
      toast({
        title: 'Error',
        description: error.message || 'Failed to save article',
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
            <h1 className="text-3xl font-bold flex items-center gap-2">
              <FileText className="h-8 w-8" />
              {postId ? 'Edit Article' : 'Write New Article'}
            </h1>
            <p className="text-muted-foreground mt-1">
              Share your wellness expertise with the community
            </p>
          </div>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>{postId ? 'Edit Article' : 'Write New Article'}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Author Type */}
            <div className="space-y-2">
              <Label>Author Type *</Label>
              <Select value={authorType} onValueChange={setAuthorType} disabled>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="vendor">Vendor Name</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Article Title */}
            <div className="space-y-2">
              <Label htmlFor="title">Article Title *</Label>
              <Input
                id="title"
                value={title}
                onChange={(e) => handleTitleChange(e.target.value)}
                placeholder="Enter blog post title"
                required
              />
            </div>

            {/* URL Slug */}
            <div className="space-y-2">
              <Label htmlFor="slug">URL Slug</Label>
              <Input
                id="slug"
                value={slug}
                onChange={(e) => setSlug(generateSlug(e.target.value))}
                placeholder="auto-generated-from-title"
              />
            </div>

            {/* Excerpt/Summary */}
            <div className="space-y-2">
              <Label htmlFor="excerpt">Excerpt/Summary</Label>
              <Textarea
                id="excerpt"
                value={excerpt}
                onChange={(e) => setExcerpt(e.target.value)}
                placeholder="Write a compelling excerpt or summary"
                rows={3}
              />
              <p className="text-xs text-muted-foreground">
                Brief summary of the article that will appear in listings
              </p>
            </div>

            {/* Article Content */}
            <div className="space-y-2">
              <Label htmlFor="content">Article Content *</Label>
              <Textarea
                id="content"
                value={content}
                onChange={(e) => setContent(e.target.value)}
                placeholder="<img src='...' alt='...' /><p><a href='...'>...</a></p>"
                rows={10}
              />
              <p className="text-xs text-muted-foreground">
                Use the toolbar to format your text with headings, bold, italic, lists, and more.
              </p>
            </div>

            {/* Featured Image */}
            <div className="space-y-2">
              <Label>Featured Image</Label>
              <FileUpload
                onFileSelect={handleFeaturedImageUpload}
                accept="image/*"
                uploading={fileUploading}
                currentFile={featuredImage}
                onRemove={() => setFeaturedImage('')}
                label="Upload Featured Image"
                description="Upload a featured image for your article (Image is 1:1 Ratio)"
              />
              <p className="text-xs text-muted-foreground mt-2">
                Or create custom URL here (e.g., https://urlwebapp.com/image.png)
              </p>
            </div>

            {/* Additional Images */}
            <div className="space-y-2">
              <Label>Additional Images</Label>
              <Button variant="outline" size="sm">
                <Plus className="h-4 w-4 mr-2" />
                Add Images
              </Button>
            </div>

            {/* Category and Reading Time */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="category">Category *</Label>
                <Select value={category} onValueChange={setCategory}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select article categories" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Wellness">Wellness</SelectItem>
                    <SelectItem value="Nutrition">Nutrition</SelectItem>
                    <SelectItem value="Fitness">Fitness</SelectItem>
                    <SelectItem value="Mental Health">Mental Health</SelectItem>
                    <SelectItem value="Yoga">Yoga</SelectItem>
                    <SelectItem value="Meditation">Meditation</SelectItem>
                    <SelectItem value="Lifestyle">Lifestyle</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="readingTime">Reading Time (minutes)</Label>
                <Input
                  id="readingTime"
                  type="number"
                  value={readingTime}
                  onChange={(e) => setReadingTime(e.target.value)}
                  placeholder="Estimated reading time"
                  min="1"
                />
              </div>
            </div>

            {/* Tags */}
            <div className="space-y-2">
              <Label htmlFor="tags">Tags</Label>
              <div className="flex gap-2 mb-2">
                <Input
                  id="tags"
                  value={newTag}
                  onChange={(e) => setNewTag(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addTag())}
                  placeholder="Add a tag"
                />
                <Button type="button" onClick={addTag} variant="outline">
                  Add
                </Button>
              </div>
              <div className="flex flex-wrap gap-2">
                {tags.map((tag) => (
                  <Badge key={tag} variant="secondary" className="gap-1">
                    {tag}
                    <button
                      type="button"
                      onClick={() => removeTag(tag)}
                      className="ml-1 hover:text-destructive"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </Badge>
                ))}
              </div>
            </div>

            {/* Publish Status */}
            <div className="space-y-3">
              <Label>Publish Status</Label>
              <RadioGroup value={status} onValueChange={(value: any) => setStatus(value)}>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="published" id="published" />
                  <Label htmlFor="published" className="cursor-pointer">Publish Article</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="draft" id="draft" />
                  <Label htmlFor="draft" className="cursor-pointer">Featured Article</Label>
                </div>
              </RadioGroup>
            </div>

            {/* Action Buttons */}
            <div className="flex justify-end gap-2 pt-4">
              <Button
                variant="outline"
                onClick={() => navigate('/vendor/blog')}
                disabled={saving}
              >
                Cancel
              </Button>
              <Button onClick={handleSave} disabled={saving}>
                {saving ? 'Saving...' : postId ? 'Update Article' : 'Create Article'}
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </VendorLayout>
  );
};

export default VendorEditBlogPost;
