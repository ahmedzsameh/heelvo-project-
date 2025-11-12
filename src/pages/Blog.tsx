import { useState } from "react";
import { useNavigate } from "react-router-dom";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { FileText, Clock, User, Search, Heart, MessageCircle } from "lucide-react";

const Blog = () => {
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("all");

  const storePosts = [
    {
      id: "massage-mental-health",
      title: "Benefits of Regular Massages for Mental Health",
      excerpt: "Learn how therapeutic massage can reduce stress, alleviate anxiety, and improve your overall mental well-being.",
      author: "unknown author",
      authorType: "store",
      store: "Serenity Spa",
      date: "Oct 14, 2025",
      readTime: "5 min read",
      image: "https://images.unsplash.com/photo-1544161515-4ab6ce6db874?w=800&auto=format&fit=crop",
      category: "Mental Health",
      likes: 2,
      comments: 0
    },
    {
      id: "weight-training-beginners",
      title: "The Ultimate Guide to Weight Training for Beginners",
      excerpt: "Everything you need to know about building strength, gaining muscle, and starting your weightlifting journey safely and effectively.",
      author: "unknown author",
      authorType: "store",
      store: "Zen Fitness Studio",
      date: "Oct 14, 2025",
      readTime: "7 min read",
      image: "https://images.unsplash.com/photo-1534438327276-14e5300c3a48?w=800&auto=format&fit=crop",
      category: "Fitness",
      likes: 0,
      comments: 0
    }
  ];

  const influencerPosts = [
    {
      id: "morning-habits-productive-day",
      title: "5 Morning Habits for a Productive Day",
      excerpt: "Discover simple morning routines that will transform your daily productivity and set a positive tone for your entire day.",
      author: "unknown author",
      authorType: "influencer",
      date: "Oct 14, 2025",
      readTime: "6 min read",
      image: "https://images.unsplash.com/photo-1464982326199-7ae3c60e6f20?w=800&auto=format&fit=crop",
      category: "Wellness",
      likes: 6,
      comments: 0
    },
    {
      id: "nutrition-guide-athletes",
      title: "Complete Nutrition Guide for Athletes",
      excerpt: "Learn what to eat before, during, and after workouts to maximize performance and recovery.",
      author: "unknown author",
      authorType: "influencer",
      date: "Oct 12, 2025",
      readTime: "8 min read",
      image: "https://images.unsplash.com/photo-1490818387583-1baba5e638af?w=800&auto=format&fit=crop",
      category: "Nutrition",
      likes: 12,
      comments: 3
    }
  ];

  const filterPosts = (posts: any[]) => {
    return posts.filter(post => {
      const matchesSearch = post.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                           post.excerpt.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesCategory = selectedCategory === "all" || post.category === selectedCategory;
      return matchesSearch && matchesCategory;
    });
  };

  const filteredStorePosts = filterPosts(storePosts);
  const filteredInfluencerPosts = filterPosts(influencerPosts);

  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <main className="flex-1">
        <div className="bg-gradient-to-b from-hero-from to-hero-to py-12">
          <div className="container mx-auto px-4 text-center">
            <FileText className="h-16 w-16 mx-auto mb-4 text-primary" />
            <h1 className="text-4xl font-bold mb-4">Wellness Insights</h1>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              Articles from trusted stores and wellness influencers to guide your journey.
            </p>
          </div>
        </div>
        
        <div className="container mx-auto px-4 py-8">
          {/* Filters */}
          <div className="bg-card rounded-lg shadow-sm p-6 mb-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input
                  placeholder="Search articles..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-9"
                />
              </div>

              <Select value={selectedCategory} onValueChange={setSelectedCategory}>
                <SelectTrigger>
                  <SelectValue placeholder="All" />
                </SelectTrigger>
                <SelectContent className="bg-popover z-50">
                  <SelectItem value="all">All</SelectItem>
                  <SelectItem value="Wellness">Wellness</SelectItem>
                  <SelectItem value="Fitness">Fitness</SelectItem>
                  <SelectItem value="Nutrition">Nutrition</SelectItem>
                  <SelectItem value="Mental Health">Mental Health</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Tabs */}
          <Tabs defaultValue="stores" className="mb-8">
            <TabsList className="grid w-full max-w-md mx-auto grid-cols-2 mb-8">
              <TabsTrigger value="stores">From our Stores</TabsTrigger>
              <TabsTrigger value="influencers">From Influencers</TabsTrigger>
            </TabsList>

            <TabsContent value="stores">
              {filteredStorePosts.length === 0 ? (
                <div className="text-center py-12">
                  <FileText className="h-16 w-16 mx-auto mb-4 text-muted-foreground" />
                  <p className="text-muted-foreground">No articles found</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {filteredStorePosts.map((post) => (
                    <Card 
                      key={post.id} 
                      className="overflow-hidden hover:shadow-lg transition-shadow cursor-pointer group"
                      onClick={() => navigate(`/blog/${post.id}`)}
                    >
                      <div className="h-48 overflow-hidden relative">
                        <img 
                          src={post.image} 
                          alt={post.title}
                          className="w-full h-full object-cover group-hover:scale-110 transition-transform"
                        />
                        <div className="absolute top-3 right-3">
                          <Heart className="w-5 h-5 text-background cursor-pointer" />
                        </div>
                      </div>
                      
                      <div className="p-6">
                        <Badge className="mb-3">{post.category}</Badge>
                        <h3 className="text-lg font-semibold mb-2 line-clamp-2 group-hover:text-primary transition-colors">
                          {post.title}
                        </h3>
                        <p className="text-sm text-muted-foreground mb-4 line-clamp-3">{post.excerpt}</p>
                        
                        <div className="flex items-center justify-between">
                          <div className="flex items-center text-xs text-muted-foreground">
                            <User className="h-3 w-3 mr-1" />
                            By {post.author}
                          </div>
                          <div className="flex items-center gap-3 text-xs text-muted-foreground">
                            <div className="flex items-center gap-1">
                              <MessageCircle className="h-3 w-3" />
                              {post.comments}
                            </div>
                          </div>
                        </div>
                        
                        <div className="mt-3 pt-3 border-t text-xs text-muted-foreground">
                          {post.date}
                        </div>
                      </div>
                    </Card>
                  ))}
                </div>
              )}
            </TabsContent>

            <TabsContent value="influencers">
              {filteredInfluencerPosts.length === 0 ? (
                <div className="text-center py-12">
                  <FileText className="h-16 w-16 mx-auto mb-4 text-muted-foreground" />
                  <p className="text-muted-foreground">No articles found</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {filteredInfluencerPosts.map((post) => (
                    <Card 
                      key={post.id} 
                      className="overflow-hidden hover:shadow-lg transition-shadow cursor-pointer group"
                      onClick={() => navigate(`/blog/${post.id}`)}
                    >
                      <div className="h-48 overflow-hidden relative">
                        <img 
                          src={post.image} 
                          alt={post.title}
                          className="w-full h-full object-cover group-hover:scale-110 transition-transform"
                        />
                        <div className="absolute top-3 right-3">
                          <Heart className="w-5 h-5 text-background cursor-pointer" />
                        </div>
                      </div>
                      
                      <div className="p-6">
                        <Badge className="mb-3">{post.category}</Badge>
                        <h3 className="text-lg font-semibold mb-2 line-clamp-2 group-hover:text-primary transition-colors">
                          {post.title}
                        </h3>
                        <p className="text-sm text-muted-foreground mb-4 line-clamp-3">{post.excerpt}</p>
                        
                        <div className="flex items-center justify-between">
                          <div className="flex items-center text-xs text-muted-foreground">
                            <User className="h-3 w-3 mr-1" />
                            By {post.author}
                          </div>
                          <div className="flex items-center gap-3 text-xs text-muted-foreground">
                            <div className="flex items-center gap-1">
                              <Heart className="h-3 w-3" />
                              {post.likes}
                            </div>
                          </div>
                        </div>
                        
                        <div className="mt-3 pt-3 border-t text-xs text-muted-foreground">
                          {post.date}
                        </div>
                      </div>
                    </Card>
                  ))}
                </div>
              )}
            </TabsContent>
          </Tabs>
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default Blog;
