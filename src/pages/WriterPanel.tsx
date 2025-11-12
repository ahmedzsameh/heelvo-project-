import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { PenTool, Globe, Twitter, Instagram, Linkedin } from 'lucide-react';
import { Separator } from '@/components/ui/separator';
import { Badge } from '@/components/ui/badge';

const WriterPanel = () => {
  const [writerProfile, setWriterProfile] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadWriterProfile();
  }, []);

  const loadWriterProfile = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      
      if (!user) return;

      const { data, error } = await supabase
        .from('writer_profiles')
        .select('*')
        .eq('user_id', user.id)
        .single();

      if (error) throw error;

      setWriterProfile(data);
    } catch (error) {
      console.error('Error loading writer profile:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col">
        <Header />
        <main className="flex-1 flex items-center justify-center">
          <p className="text-muted-foreground">Loading...</p>
        </main>
        <Footer />
      </div>
    );
  }

  if (!writerProfile) {
    return (
      <div className="min-h-screen flex flex-col">
        <Header />
        <main className="flex-1 flex items-center justify-center">
          <p className="text-muted-foreground">No writer profile found</p>
        </main>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <main className="flex-1 container mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-4xl font-bold mb-2">Writer Dashboard</h1>
          <p className="text-muted-foreground">Manage your content and profile</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Writer Information */}
          <Card className="lg:col-span-2">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <PenTool className="h-5 w-5" />
                Writer Profile
              </CardTitle>
              <CardDescription>Your public profile information</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div>
                <h3 className="font-semibold text-lg mb-1">{writerProfile.full_name}</h3>
                {writerProfile.full_name_arabic && (
                  <p className="text-muted-foreground mb-2">{writerProfile.full_name_arabic}</p>
                )}
              </div>

              <Separator />

              <div>
                <h4 className="font-medium mb-2">Bio</h4>
                <p className="text-sm text-muted-foreground">
                  {writerProfile.bio || 'No bio provided'}
                </p>
                {writerProfile.bio_arabic && (
                  <p className="text-sm text-muted-foreground mt-2">
                    {writerProfile.bio_arabic}
                  </p>
                )}
              </div>

              {writerProfile.specializations && writerProfile.specializations.length > 0 && (
                <div>
                  <h4 className="font-medium mb-2">Specializations</h4>
                  <div className="flex flex-wrap gap-2">
                    {writerProfile.specializations.map((spec: string, index: number) => (
                      <Badge key={index} variant="secondary">
                        {spec}
                      </Badge>
                    ))}
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Social Links */}
          <Card>
            <CardHeader>
              <CardTitle>Social Media</CardTitle>
              <CardDescription>Your online presence</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {writerProfile.blog_website && (
                <div className="flex items-center gap-3">
                  <Globe className="h-4 w-4 text-muted-foreground" />
                  <a 
                    href={writerProfile.blog_website}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-sm hover:text-primary"
                  >
                    Blog/Website
                  </a>
                </div>
              )}

              {writerProfile.twitter && (
                <div className="flex items-center gap-3">
                  <Twitter className="h-4 w-4 text-muted-foreground" />
                  <a 
                    href={`https://twitter.com/${writerProfile.twitter}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-sm hover:text-primary"
                  >
                    @{writerProfile.twitter}
                  </a>
                </div>
              )}

              {writerProfile.instagram && (
                <div className="flex items-center gap-3">
                  <Instagram className="h-4 w-4 text-muted-foreground" />
                  <a 
                    href={`https://instagram.com/${writerProfile.instagram}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-sm hover:text-primary"
                  >
                    @{writerProfile.instagram}
                  </a>
                </div>
              )}

              {writerProfile.linkedin && (
                <div className="flex items-center gap-3">
                  <Linkedin className="h-4 w-4 text-muted-foreground" />
                  <a 
                    href={writerProfile.linkedin}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-sm hover:text-primary"
                  >
                    LinkedIn Profile
                  </a>
                </div>
              )}

              {!writerProfile.blog_website && !writerProfile.twitter && !writerProfile.instagram && !writerProfile.linkedin && (
                <p className="text-sm text-muted-foreground">No social links added</p>
              )}
            </CardContent>
          </Card>

          {/* Content Stats */}
          <Card className="lg:col-span-3">
            <CardHeader>
              <CardTitle>Content Statistics</CardTitle>
              <CardDescription>Overview of your published content</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="p-4 bg-muted rounded-lg">
                  <p className="text-sm text-muted-foreground mb-1">Published Articles</p>
                  <p className="text-2xl font-bold">0</p>
                </div>
                <div className="p-4 bg-muted rounded-lg">
                  <p className="text-sm text-muted-foreground mb-1">Total Views</p>
                  <p className="text-2xl font-bold">0</p>
                </div>
                <div className="p-4 bg-muted rounded-lg">
                  <p className="text-sm text-muted-foreground mb-1">Total Favorites</p>
                  <p className="text-2xl font-bold">0</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default WriterPanel;
