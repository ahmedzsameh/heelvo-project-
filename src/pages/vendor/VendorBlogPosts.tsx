import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Plus, MoreVertical } from 'lucide-react';
import VendorLayout from '@/components/vendor/VendorLayout';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

const VendorBlogPosts = () => {
  const navigate = useNavigate();
  const [posts, setPosts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadPosts();
  }, []);

  const loadPosts = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const { data: profile } = await supabase
        .from('vendor_profiles')
        .select('id')
        .eq('user_id', user.id)
        .single();

      if (!profile) return;

      const { data } = await supabase
        .from('blog_posts')
        .select('*')
        .eq('author_id', profile.id)
        .eq('author_type', 'vendor')
        .order('created_at', { ascending: false });

      setPosts(data || []);
    } catch (error) {
      console.error('Error loading posts:', error);
    } finally {
      setLoading(false);
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'published':
        return <Badge className="bg-green-600">Published</Badge>;
      case 'draft':
        return <Badge variant="secondary">Draft</Badge>;
      case 'archived':
        return <Badge variant="outline">Archived</Badge>;
      default:
        return null;
    }
  };

  return (
    <VendorLayout>
      <div className="p-6 space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold flex items-center gap-2">
              <span>📝</span> Manage Articles
            </h1>
            <p className="text-muted-foreground">Share your wellness expertise with the community</p>
          </div>
          <Button 
            className="bg-green-600 hover:bg-green-700"
            onClick={() => navigate('/vendor/blog/new')}
          >
            <Plus className="h-4 w-4 mr-2" />
            Write Article
          </Button>
        </div>

        {/* Posts Grid */}
        {loading ? (
          <div>Loading...</div>
        ) : posts.length === 0 ? (
          <Card>
            <CardContent className="flex flex-col items-center justify-center py-12">
              <p className="text-muted-foreground mb-4">No articles yet</p>
              <Button 
                className="bg-green-600 hover:bg-green-700"
                onClick={() => navigate('/vendor/blog/new')}
              >
                <Plus className="h-4 w-4 mr-2" />
                Write Your First Article
              </Button>
            </CardContent>
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {posts.map((post) => (
              <Card key={post.id} className="overflow-hidden hover:shadow-lg transition-shadow">
                <div className="h-48 bg-gradient-to-br from-green-100 to-teal-100 flex items-center justify-center">
                  {post.featured_image_url ? (
                    <img 
                      src={post.featured_image_url} 
                      alt={post.title}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <span className="text-6xl">📄</span>
                  )}
                </div>
                <CardContent className="p-4">
                  <div className="flex items-start justify-between mb-2">
                    <div className="flex-1">
                      <h3 className="font-bold text-lg mb-2 line-clamp-2">{post.title}</h3>
                      <div className="flex items-center gap-2 mb-3">
                        {getStatusBadge(post.status)}
                        <Badge variant="outline">{post.category}</Badge>
                      </div>
                    </div>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon" className="h-8 w-8">
                          <MoreVertical className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem onClick={() => navigate(`/vendor/blog/edit/${post.id}`)}>
                          <span className="mr-2">✏️</span>
                          Edit
                        </DropdownMenuItem>
                        <DropdownMenuItem>
                          <span className="mr-2">👁️</span>
                          Preview
                        </DropdownMenuItem>
                        {post.status === 'published' && (
                          <DropdownMenuItem>
                            <span className="mr-2">📦</span>
                            Archive
                          </DropdownMenuItem>
                        )}
                        <DropdownMenuItem className="text-destructive">
                          <span className="mr-2">🗑️</span>
                          Delete
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>

                  <p className="text-sm text-muted-foreground line-clamp-3 mb-3">
                    {post.excerpt || post.content?.substring(0, 150) + '...'}
                  </p>

                  <div className="text-xs text-muted-foreground">
                    <span>{new Date(post.created_at).toLocaleDateString()}</span>
                    {post.view_count > 0 && (
                      <span className="ml-2">• {post.view_count} views</span>
                    )}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </VendorLayout>
  );
};

export default VendorBlogPosts;
